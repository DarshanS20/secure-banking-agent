"""OpenAI embedding adapter used by the versioned knowledge index."""

from __future__ import annotations

from itertools import islice

from langchain_core.embeddings import Embeddings
from openai import OpenAI


class OpenAIEmbeddings(Embeddings):
    def __init__(
        self,
        model: str,
        *,
        api_key: str,
        base_url: str | None = None,
        dimensions: int,
        batch_size: int = 64,
    ) -> None:
        if not api_key.strip():
            raise ValueError("OpenAI embeddings require OPENAI_API_KEY")
        if dimensions < 1 or batch_size < 1:
            raise ValueError("dimensions and batch_size must be positive")
        self.model = model
        self.dimensions = dimensions
        self.batch_size = batch_size
        self._client = OpenAI(api_key=api_key, base_url=base_url or None)
        self.input_tokens = 0
        self.requests = 0

    def _request(self, inputs: list[str]) -> list[list[float]]:
        response = self._client.embeddings.create(
            model=self.model,
            input=inputs,
            dimensions=self.dimensions,
            encoding_format="float",
        )
        ordered = sorted(response.data, key=lambda item: item.index)
        self.input_tokens += response.usage.total_tokens
        self.requests += 1
        return [list(item.embedding) for item in ordered]

    def embed_documents(self, texts: list[str]) -> list[list[float]]:
        iterator = iter(texts)
        vectors: list[list[float]] = []
        while batch := list(islice(iterator, self.batch_size)):
            vectors.extend(self._request(batch))
        return vectors

    def embed_query(self, text: str) -> list[float]:
        return self._request([text])[0]
