"""Runtime retrieval, independent of local benchmark code."""

from psycopg_pool import ConnectionPool

from app.config import AppSettings
from app.retrieval.li.runtime import build_llamaindex_backend
from app.retrieval.multiquery import MultiQueryBackend
from app.retrieval.planner import OpenAIQueryPlanner
from app.retrieval.rerank_openai import OpenAIListwiseReranker
from app.retrieval.service import KnowledgeRetrievalService


def build_knowledge_service(
    pool: ConnectionPool, settings: AppSettings, *, search_observer=None
) -> KnowledgeRetrievalService:
    reranker = None
    if settings.reranker_enabled:
        if settings.openai_api_key is None:
            raise ValueError("The OpenAI reranker requires OPENAI_API_KEY")
        reranker = OpenAIListwiseReranker(
            api_key=settings.openai_api_key.get_secret_value(),
            base_url=settings.openai_base_url,
            model_name=settings.reranker_openai_model,
            max_candidates=settings.reranker_candidate_count,
        )
    backend = build_llamaindex_backend(settings)
    if settings.query_planner_enabled:
        if settings.openai_api_key is None:
            raise ValueError("The query planner requires OPENAI_API_KEY")
        backend = MultiQueryBackend(
            backend,
            OpenAIQueryPlanner(
                api_key=settings.openai_api_key.get_secret_value(),
                base_url=settings.openai_base_url,
                model_name=settings.query_planner_model,
                max_queries=settings.query_planner_max_queries,
            ),
            rrf_k=settings.hybrid_rrf_k,
        )
    return KnowledgeRetrievalService(
        backend,
        reranker=reranker,
        reranker_candidates=settings.reranker_candidate_count,
        search_observer=search_observer,
    )
