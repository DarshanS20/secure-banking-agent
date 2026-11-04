"""Provider-neutral embedding construction."""

from typing import Literal

from langchain_core.embeddings import Embeddings


def build_embeddings(
    *,
    provider: Literal["openai"],
    model_name: str,
    dimensions: int,
    openai_api_key: str | None = None,
    openai_base_url: str | None = None,
    embedding_batch_size: int = 8,
) -> Embeddings:
    if provider == "openai":
        if not openai_api_key:
            raise ValueError("OpenAI embeddings require OPENAI_API_KEY")
        from app.embeddings.openai import OpenAIEmbeddings

        return OpenAIEmbeddings(
            model_name,
            api_key=openai_api_key,
            base_url=openai_base_url,
            dimensions=dimensions,
            batch_size=embedding_batch_size,
        )
    raise ValueError(f"Unsupported embedding provider: {provider}")
