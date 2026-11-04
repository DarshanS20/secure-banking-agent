import logging
from typing import Callable, Protocol
from time import perf_counter

from langchain_core.documents import Document
from langchain_core.runnables import Runnable, RunnableLambda

from app.latency import latency_span
from app.retrieval.access import filter_authorized_documents
from app.retrieval.budget import current_search_budget
from app.schemas.retrieval import AuthorizedKnowledgeSearch
from app.schemas.security import AuthContext

logger = logging.getLogger(__name__)


class KnowledgeAccessDenied(PermissionError):
    """Raised when a principal cannot access the knowledge corpus."""


class KnowledgeSearchBackend(Protocol):
    """Storage contract for authorization-aware knowledge search."""

    def search(self, auth_context: AuthContext, query: str, top_k: int) -> list[Document]: ...


class KnowledgeRetrievalService:
    """Authorize knowledge access, search, rerank, and return the top documents.

    Tool execution remains outside this service; ownership and argument-sensitive
    authorization belong to the execution gateway.
    """

    def __init__(
        self,
        backend: KnowledgeSearchBackend,
        *,
        reranker=None,
        reranker_candidates: int = 40,
        search_observer: Callable[[dict], None] | None = None,
    ) -> None:
        """Create the retrieval service.

        Args:
            backend: Authorization-aware hybrid search.
            reranker: Optional reranker applied to the top ``reranker_candidates``.
        """
        self._backend = backend
        self._reranker = reranker
        self._reranker_candidates = reranker_candidates
        self._search_observer = search_observer

    def retrieve(self, request: AuthorizedKnowledgeSearch) -> list[Document]:
        """Return authorized knowledge documents for a user query.

        Raises:
            KnowledgeAccessDenied: The principal lacks ``knowledge.read``.
        """
        auth_context = request.auth_context
        if "knowledge.read" not in auth_context.permissions:
            raise KnowledgeAccessDenied(
                f"Principal {auth_context.principal_id} cannot read knowledge"
            )

        candidate_count = max(request.top_k, self._reranker_candidates if self._reranker else 0)
        turn_budget = current_search_budget.get()
        if turn_budget is not None:
            turn_budget.consume()
        retrieval_started = perf_counter()
        ranked_documents = self._backend.search(auth_context, request.query, candidate_count)
        retrieval_ms = (perf_counter() - retrieval_started) * 1000
        candidates = filter_authorized_documents(auth_context, ranked_documents)
        documents = candidates
        reranking_started = perf_counter()
        rerank_failed = False
        if self._reranker and documents:
            with latency_span(
                "rag.rerank",
                model_name=self._reranker.model_name,
                candidate_count=len(documents),
            ) as span:
                try:
                    documents = self._reranker.rerank(request.query, documents)
                except Exception as exc:
                    rerank_failed = True
                    # Keep the authorized hybrid order if optional reranking fails.
                    logger.warning(
                        "Reranking failed; using hybrid order (%s)", type(exc).__name__
                    )
                    if span is not None:
                        span.set_attribute("rerank_failed", True)
                        span.set_attribute("error_type", type(exc).__name__)
        final = filter_authorized_documents(auth_context, documents)[: request.top_k]
        if self._search_observer is not None:
            self._search_observer({
                "request": request,
                "candidates": candidates,
                "final": final,
                "retrieval_ms": retrieval_ms,
                "reranking_ms": (perf_counter() - reranking_started) * 1000 if self._reranker else 0,
                "rerank_failed": rerank_failed,
            })
        return final

    def as_runnable(self) -> Runnable[AuthorizedKnowledgeSearch, list[Document]]:
        """Expose authorized retrieval as an LCEL-compatible runnable."""
        return RunnableLambda(self.retrieve)
