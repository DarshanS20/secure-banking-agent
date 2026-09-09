"""Runtime retrieval, independent of local benchmark code."""

from psycopg_pool import ConnectionPool

from app.config import AppSettings
from app.embeddings.factory import build_embeddings
from app.retrieval.hybrid import HybridKnowledgeStore
from app.retrieval.pgvector_store import PgVectorKnowledgeStore
from app.retrieval.service import KnowledgeRetrievalService


def build_knowledge_service(
    pool: ConnectionPool, settings: AppSettings
) -> KnowledgeRetrievalService:
    store = PgVectorKnowledgeStore(
        pool,
        build_embeddings(
            provider=settings.embedding_provider,
            model_name=settings.embedding_model,
            ollama_base_url=settings.ollama_base_url,
            gemini_api_key=(
                settings.gemini_api_key.get_secret_value()
                if settings.gemini_api_key is not None
                else None
            ),
            gemini_max_retries=settings.gemini_max_retries,
            embedding_batch_size=settings.embedding_batch_size,
            dimensions=settings.embedding_dimensions,
        ),
        table_name=settings.knowledge_table,
    )
    return KnowledgeRetrievalService(
        HybridKnowledgeStore(
            store,
            candidate_pool_size=settings.hybrid_candidate_pool_size,
            rrf_k=settings.hybrid_rrf_k,
            dense_weight=settings.hybrid_dense_weight,
            bm25_k1=settings.bm25_k1,
            bm25_b=settings.bm25_b,
            bm25_epsilon=settings.bm25_epsilon,
        )
    )
