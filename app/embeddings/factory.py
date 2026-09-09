"""Provider-neutral embedding construction."""

from typing import Literal

from langchain_core.embeddings import Embeddings


def build_embeddings(
    *,
    provider: Literal["ollama", "gemini"],
    model_name: str,
    dimensions: int,
    ollama_base_url: str | None = None,
    gemini_api_key: str | None = None,
    gemini_max_retries: int = 5,
    embedding_batch_size: int = 8,
) -> Embeddings:
    if provider == "ollama":
        if not ollama_base_url:
            raise ValueError("Ollama embeddings require a base URL")
        from app.embeddings.ollama import build_ollama_embeddings

        return build_ollama_embeddings(
            model_name,
            base_url=ollama_base_url,
            dimensions=dimensions,
        )
    if provider == "gemini":
        if not gemini_api_key:
            raise ValueError("Gemini embeddings require GEMINI_API_KEY")
        from app.embeddings.gemini import GeminiEmbeddings

        return GeminiEmbeddings(
            model_name,
            api_key=gemini_api_key,
            dimensions=dimensions,
            max_retries=gemini_max_retries,
            batch_size=embedding_batch_size,
        )
    raise ValueError(f"Unsupported embedding provider: {provider}")
