"""Hybrid retrieval backend built on LlamaIndex retrievers.

Dense search (``VectorIndexRetriever``) and BM25 (``BM25Retriever``) are LlamaIndex
components. Both are restricted by the same role filter (``ANY`` array overlap on
``allowed_roles``). The BM25 index is built once and masked per query with LlamaIndex's
own filter evaluator, so the two retrievers can never disagree about what is eligible.

The two rankings are fused with a small weighted reciprocal-rank-fusion function because
``QueryFusionRetriever`` hardcodes ``k=60`` in RRF mode and ignores ``retriever_weights``.
"""

import copy
from collections.abc import Collection
from datetime import date

from langchain_core.documents import Document
from llama_index.core import VectorStoreIndex
from llama_index.core.schema import MetadataMode, NodeWithScore, TextNode
from llama_index.core.vector_stores.types import MetadataFilters
from llama_index.core.vector_stores.utils import build_metadata_filter_fn
from llama_index.retrievers.bm25 import BM25Retriever

from app.retrieval.access import filter_authorized_documents
from app.retrieval.li.filters import role_filters
from app.retrieval.ranking import fuse_rankings
from app.schemas.security import AuthContext


class LlamaIndexKnowledgeBackend:
    def __init__(
        self,
        index: VectorStoreIndex,
        nodes: list[TextNode],
        *,
        candidate_pool_size: int = 100,
        rrf_k: int = 60,
        dense_weight: float = 0.95,
    ) -> None:
        if candidate_pool_size < 1 or rrf_k < 1:
            raise ValueError("candidate_pool_size and rrf_k must be positive")
        if not 0 < dense_weight < 1:
            raise ValueError("dense_weight must be between 0 and 1")
        self._index = index
        self._pool = candidate_pool_size
        self._rrf_k = rrf_k
        self._dense_weight = dense_weight
        self._node_ids = [node.node_id for node in nodes]
        self._metadata = {node.node_id: node.metadata for node in nodes}
        # One shared BM25 index over the embed text (title, heading, product, body).
        self._bm25 = BM25Retriever.from_defaults(nodes=nodes, similarity_top_k=candidate_pool_size)

    def search(self, auth_context: AuthContext, query: str, top_k: int) -> list[Document]:
        if top_k < 1:
            raise ValueError("top_k must be positive")
        if "knowledge.read" not in auth_context.permissions or not auth_context.roles:
            return []
        dense, lexical = self.candidates(auth_context.roles, query)
        fused = self.fuse(dense, lexical)[:top_k]
        # Defence in depth: the role filter above should already guarantee this.
        return filter_authorized_documents(auth_context, fused)

    def candidates(
        self, roles: Collection[str], query: str
    ) -> tuple[list[Document], list[Document]]:
        """Dense and BM25 rankings under the same role filter."""
        return self._run(role_filters(roles), query)

    def fuse(self, dense: list[Document], lexical: list[Document]) -> list[Document]:
        dense = [d for d in dense if _valid_now(d)]
        lexical = [d for d in lexical if _valid_now(d)]
        rankings = [(self._dense_weight, dense), (1 - self._dense_weight, lexical)]
        return fuse_rankings(tuple(rankings), rrf_k=self._rrf_k)

    def _run(self, filters: MetadataFilters, query: str) -> tuple[list[Document], list[Document]]:
        retriever = self._index.as_retriever(similarity_top_k=self._pool, filters=filters)
        dense = [_to_document(n) for n in retriever.retrieve(query)]
        return dense, [_to_document(n) for n in self._lexical(filters, query)]

    def _lexical(self, filters: MetadataFilters, query: str) -> list[NodeWithScore]:
        eligible = build_metadata_filter_fn(self._metadata.__getitem__, filters)
        mask = [int(eligible(node_id)) for node_id in self._node_ids]
        count = sum(mask)
        if count == 0:
            return []
        retriever = copy.copy(self._bm25)  # shares the index; own mask per request
        retriever.corpus_weight_mask = mask
        retriever.similarity_top_k = min(self._pool, count)
        # The mask zeroes excluded nodes but does not drop them; also discard
        # non-matches (score 0), which carry no lexical evidence.
        return [
            n for n in retriever.retrieve(query)
            if (n.score or 0.0) > 0 and eligible(n.node.node_id)
        ]


def _valid_now(document: Document) -> bool:
    """Expired or not-yet-effective knowledge is never returned."""
    metadata = document.metadata
    if metadata.get("knowledge_status") == "expired" or metadata.get("status") == "expired":
        return False
    today = date.today().isoformat()
    if metadata.get("effective_from") and str(metadata["effective_from"]) > today:
        return False
    if metadata.get("effective_to") and str(metadata["effective_to"]) < today:
        return False
    return True


def _to_document(scored: NodeWithScore) -> Document:
    node = scored.node
    # page_content mirrors what the agent saw before: title/heading prefix + section text.
    return Document(
        id=node.node_id,
        page_content=node.get_content(metadata_mode=MetadataMode.EMBED),
        metadata={**node.metadata, "retrieval_score": float(scored.score or 0.0)},
    )
