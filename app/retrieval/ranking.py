"""Lexical retrieval and reciprocal-rank fusion used by hybrid search."""

import math
import re

from langchain_core.documents import Document
from langchain_core.runnables import Runnable, RunnableLambda
from rank_bm25 import BM25Okapi

LangChainRetriever = Runnable[str, list[Document]]
_TOKEN_PATTERN = re.compile(r"[a-z0-9]+")


def lexical_tokenize(text: str) -> list[str]:
    """Normalize text into lowercase alphanumeric BM25 terms."""
    return _TOKEN_PATTERN.findall(text.lower())


def build_bm25_retriever(
    documents: list[Document],
    *,
    candidate_k: int,
    matches_only: bool = False,
    k1: float = 1.5,
    b: float = 0.75,
    epsilon: float = 0.25,
) -> LangChainRetriever:
    """Build an LCEL-compatible BM25 retriever without legacy wrappers."""
    if not math.isfinite(k1) or k1 <= 0:
        raise ValueError("k1 must be finite and positive")
    if not math.isfinite(b) or not 0 <= b <= 1:
        raise ValueError("b must be between zero and one")
    if not math.isfinite(epsilon) or epsilon < 0:
        raise ValueError("epsilon must be finite and nonnegative")
    if candidate_k < 1:
        raise ValueError("candidate_k must be positive")
    if not documents:
        return RunnableLambda(lambda _query: []).with_config(run_name="bm25")

    tokens = [lexical_tokenize(document.page_content) for document in documents]
    if not any(tokens):
        return RunnableLambda(lambda _query: []).with_config(run_name="bm25")
    index = BM25Okapi(tokens, k1=k1, b=b, epsilon=epsilon)

    def retrieve(query: str) -> list[Document]:
        query_tokens = lexical_tokenize(query)
        query_terms = set(query_tokens)
        scores = index.get_scores(query_tokens)
        matching_indices = (
            [i for i, terms in enumerate(tokens) if query_terms.intersection(terms)]
            if matches_only
            else range(len(documents))
        )
        ranked_indices = sorted(
            matching_indices,
            key=lambda index: (-float(scores[index]), index),
        )
        return [documents[index] for index in ranked_indices[:candidate_k]]

    return RunnableLambda(retrieve).with_config(run_name="bm25")


def fuse_rankings(
    rankings: tuple[tuple[float, list[Document]], ...], *, rrf_k: int = 60
) -> list[Document]:
    """Merge chunk rankings, counting each chunk once per ranking."""
    if rrf_k < 1:
        raise ValueError("rrf_k must be positive")
    scores: dict[str, float] = {}
    documents_by_id: dict[str, Document] = {}
    for weight, ranked_documents in rankings:
        seen: set[str] = set()
        for document in ranked_documents:
            document_id = str(
                document.metadata.get(
                    "chunk_id",
                    document.metadata.get("document_id", document.page_content),
                )
            )
            if document_id in seen:
                continue
            seen.add(document_id)
            documents_by_id.setdefault(document_id, document)
            scores[document_id] = scores.get(document_id, 0.0) + weight / (
                rrf_k + len(seen)
            )
    ordered_ids = sorted(scores, key=lambda key: (-scores[key], key))
    return [
        Document(
            id=documents_by_id[key].id,
            page_content=documents_by_id[key].page_content,
            metadata={**documents_by_id[key].metadata, "rrf_score": scores[key]},
        )
        for key in ordered_ids
    ]
