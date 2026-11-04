"""Search with the caller's query plus a few planned sub-queries, then merge the rankings."""

from langchain_core.documents import Document

from app.retrieval.ranking import fuse_rankings
from app.schemas.security import AuthContext


class MultiQueryBackend:
    """Wraps a search backend. The original query is always searched first."""

    def __init__(self, backend, planner, *, rrf_k: int = 60) -> None:
        self._backend = backend
        self._planner = planner
        self._rrf_k = rrf_k

    def search(self, auth_context: AuthContext, query: str, top_k: int) -> list[Document]:
        queries = [query]
        for planned in self._planner.plan(query):
            if planned.lower() != query.strip().lower() and planned not in queries:
                queries.append(planned)
        if len(queries) == 1:
            return self._backend.search(auth_context, query, top_k)
        rankings = tuple(
            (1.0, self._backend.search(auth_context, q, top_k)) for q in queries
        )
        return fuse_rankings(rankings, rrf_k=self._rrf_k)[:top_k]
