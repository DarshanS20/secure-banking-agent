"""LlamaIndex embedding model served by a local Ollama instance (no API cost)."""

from __future__ import annotations

import ollama
from llama_index.core.base.embeddings.base import BaseEmbedding
from pydantic import PrivateAttr


class OllamaEmbedding(BaseEmbedding):
    base_url: str = "http://localhost:11434"
    dimensions: int | None = None
    _client: ollama.Client = PrivateAttr()

    def __init__(self, model_name: str, base_url: str = "http://localhost:11434", **kwargs):
        super().__init__(model_name=model_name, base_url=base_url, **kwargs)
        self._client = ollama.Client(host=base_url)

    @classmethod
    def class_name(cls) -> str:
        return "OllamaEmbedding"

    def _embed(self, texts: list[str]) -> list[list[float]]:
        vectors = self._client.embed(model=self.model_name, input=texts).embeddings
        if self.dimensions:
            vectors = [v[: self.dimensions] for v in vectors]
        return [list(v) for v in vectors]

    def _get_query_embedding(self, query: str) -> list[float]:
        return self._embed([query])[0]

    def _get_text_embedding(self, text: str) -> list[float]:
        return self._embed([text])[0]

    def _get_text_embeddings(self, texts: list[str]) -> list[list[float]]:
        return self._embed(texts)

    async def _aget_query_embedding(self, query: str) -> list[float]:
        return self._get_query_embedding(query)

    async def _aget_text_embedding(self, text: str) -> list[float]:
        return self._get_text_embedding(text)
