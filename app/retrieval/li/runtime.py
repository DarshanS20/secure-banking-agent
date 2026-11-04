"""Build the LlamaIndex-backed knowledge service from application settings."""

from llama_index.core import VectorStoreIndex
from llama_index.embeddings.openai import OpenAIEmbedding

from app.config import AppSettings
from app.retrieval.li.backend import LlamaIndexKnowledgeBackend
from app.retrieval.li.store import create_vector_store, load_nodes


def resolve_table(settings: AppSettings) -> str:
    """Table for the LlamaIndex index; separate from the legacy chunk table."""
    return settings.llamaindex_table or f"{settings.knowledge_table[:30]}_li"


def build_llamaindex_backend(settings: AppSettings) -> LlamaIndexKnowledgeBackend:
    table = resolve_table(settings)
    embed_model = OpenAIEmbedding(
        model=settings.embedding_model,
        dimensions=settings.embedding_dimensions,
        api_key=settings.openai_api_key.get_secret_value() if settings.openai_api_key else None,
        api_base=settings.openai_base_url or None,
    )
    store = create_vector_store(settings.database_url, table, settings.embedding_dimensions)
    index = VectorStoreIndex.from_vector_store(store, embed_model=embed_model)
    nodes = load_nodes(settings.database_url, table)
    if not nodes:
        raise RuntimeError(
            f"LlamaIndex table data_{table} is empty; run `python -m app.retrieval.li.ingest`"
        )
    return LlamaIndexKnowledgeBackend(
        index, nodes,
        candidate_pool_size=settings.hybrid_candidate_pool_size,
        rrf_k=settings.hybrid_rrf_k,
        dense_weight=settings.hybrid_dense_weight,
    )
