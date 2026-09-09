from typing import Protocol

from langchain_core.documents import Document
from langchain_core.runnables import Runnable, RunnableLambda

from app.latency import latency_span
from app.retrieval.access import filter_authorized_documents
from app.schemas.retrieval import AuthorizedKnowledgeSearch
from app.schemas.security import AuthContext


class KnowledgeAccessDenied(PermissionError):
    """Raised when a principal cannot access the knowledge corpus."""


class KnowledgeSearchBackend(Protocol):
    """Storage contract for authorization-aware knowledge search."""

    def search(
        self, auth_context: AuthContext, query: str, top_k: int
    ) -> list[Document]: ...


class KnowledgeRetrievalService:
    """Authorize knowledge access and invoke the persistent search backend.

    Tool execution remains outside this service. Tool RBAC is also used as an
    input to document classification, but ownership and argument-sensitive
    authorization still belong to the execution gateway.
    """

    def __init__(self, backend: KnowledgeSearchBackend) -> None:
        """Create the retrieval service.

        Args:
            backend: Authorization-aware knowledge search implementation.
        """
        self._backend = backend

    def retrieve(self, request: AuthorizedKnowledgeSearch) -> list[Document]:
        """Return authorized knowledge documents for a user query.

        Args:
            request: Validated query combined with trusted identity.

        Raises:
            KnowledgeAccessDenied: The principal lacks ``knowledge.read``.
        """
        auth_context = request.auth_context
        if "knowledge.read" not in auth_context.permissions:
            raise KnowledgeAccessDenied(
                f"Principal {auth_context.principal_id} cannot read knowledge"
            )

        ranked_documents = self._backend.search(
            auth_context,
            request.query,
            request.top_k,
        )
        with latency_span("rag.acl_and_format", phase="acl") as filter_span:
            authorized_documents = filter_authorized_documents(
                auth_context,
                ranked_documents,
            )
            if filter_span is not None:
                filter_span.set_attribute(
                    "retrieved_chunk_count", len(authorized_documents[: request.top_k])
                )
            return authorized_documents[: request.top_k]

    def as_runnable(self) -> Runnable[AuthorizedKnowledgeSearch, list[Document]]:
        """Expose authorized retrieval as an LCEL-compatible runnable.

        The runnable accepts the same server-assembled request as the regular
        service method. It can be composed with prompts, formatters, and LLMs
        using the LangChain Expression Language pipe operator.
        """
        return RunnableLambda(self.retrieve)
