"""Permission-filtered BM25 and exact matrix dense retrieval for the local corpus."""

from langchain_core.documents import Document

from app.latency import latency_span
from app.retrieval.access import filter_authorized_documents
from app.retrieval.pgvector_store import PgVectorKnowledgeStore
from app.retrieval.ranking import build_bm25_retriever, fuse_rankings
from app.schemas.security import AuthContext


class HybridKnowledgeStore:
    def __init__(
        self,
        store: PgVectorKnowledgeStore,
        *,
        candidate_pool_size: int = 100,
        rrf_k: int = 60,
        dense_weight: float = 0.95,
        bm25_k1: float = 2.0,
        bm25_b: float = 1.0,
        bm25_epsilon: float = 0.0,
    ) -> None:
        if candidate_pool_size < 1 or rrf_k < 1:
            raise ValueError("candidate_pool_size and rrf_k must be positive")
        if not 0 < dense_weight < 1:
            raise ValueError("dense_weight must be between zero and one")
        self._bm25_parameters = {"k1": bm25_k1, "b": bm25_b, "epsilon": bm25_epsilon}
        build_bm25_retriever([], candidate_k=1, **self._bm25_parameters)
        self._dense_weight = dense_weight
        self._store = store
        self._candidate_pool_size = candidate_pool_size
        self._rrf_k = rrf_k

    def search(
        self, auth_context: AuthContext, query: str, top_k: int
    ) -> list[Document]:
        if top_k < 1:
            raise ValueError("top_k must be positive")
        if "knowledge.read" not in auth_context.permissions or not auth_context.roles:
            return []

        # SQL filters roles before returning rows. Recheck metadata before it
        # contributes to either ranking or BM25 corpus statistics.
        documents = filter_authorized_documents(
            auth_context, self._store.search_corpus(auth_context, query)
        )
        if not documents:
            return []
        candidate_k = max(top_k, self._candidate_pool_size)
        dense = documents[:candidate_k]
        with latency_span("rag.bm25") as span:
            # Stable lexical tie ordering is independent of the dense ranking.
            corpus = sorted(documents, key=lambda doc: doc.metadata["chunk_id"])
            lexical = build_bm25_retriever(
                corpus,
                candidate_k=candidate_k,
                matches_only=True,
                **self._bm25_parameters,
            ).invoke(query)
            if span is not None:
                span.set_attribute("authorized_chunk_count", len(corpus))
                span.set_attribute("candidate_count", len(lexical))
        with latency_span("rag.rrf"):
            return fuse_rankings(
                ((1 - self._dense_weight, lexical), (self._dense_weight, dense)),
                rrf_k=self._rrf_k,
            )[:top_k]
