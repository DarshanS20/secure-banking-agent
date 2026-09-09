"""Gemini text embedding adapter."""

from __future__ import annotations

import math

from langchain_core.embeddings import Embeddings

from app.llm.errors import normalize_provider_error


class GeminiEmbeddings(Embeddings):
    def __init__(
        self,
        model_name: str,
        *,
        api_key: str,
        dimensions: int,
        max_retries: int = 5,
        batch_size: int = 8,
    ):
        if batch_size < 1:
            raise ValueError("Gemini embedding batch size must be at least 1")
        try:
            from google import genai
            from google.genai import types
        except ImportError as exc:  # pragma: no cover - installation diagnostic
            raise RuntimeError(
                "Gemini embeddings require google-genai; install requirements.txt"
            ) from exc
        self._client = genai.Client(
            api_key=api_key,
            http_options=types.HttpOptions(
                retry_options=types.HttpRetryOptions(
                    attempts=max_retries + 1,
                    initial_delay=1,
                    max_delay=30,
                    exp_base=2,
                    jitter=1,
                    http_status_codes=[429, 500, 502, 503, 504],
                )
            ),
        )
        self._types = types
        self._model_name = model_name
        self._dimensions = dimensions
        self._batch_size = batch_size

    def _embed(self, texts: list[str], *, task_type: str) -> list[list[float]]:
        if not texts:
            return []
        vectors: list[list[float]] = []
        for start in range(0, len(texts), self._batch_size):
            batch = texts[start : start + self._batch_size]
            try:
                response = self._client.models.embed_content(
                    model=self._model_name,
                    contents=batch,
                    config=self._types.EmbedContentConfig(
                        task_type=task_type,
                        output_dimensionality=self._dimensions,
                    ),
                )
            except Exception as exc:  # provider SDK is an optional dependency
                raise normalize_provider_error(exc) from exc
            batch_vectors = [list(item.values) for item in (response.embeddings or [])]
            if len(batch_vectors) != len(batch):
                raise ValueError("Gemini embedding response count mismatch")
            vectors.extend(batch_vectors)
        if len(vectors) != len(texts):
            raise ValueError("Gemini embedding response count mismatch")
        if any(
            len(vector) != self._dimensions
            or not all(math.isfinite(value) for value in vector)
            or not any(vector)
            for vector in vectors
        ):
            raise ValueError("Gemini returned an invalid embedding vector")
        return vectors

    def embed_documents(self, texts: list[str]) -> list[list[float]]:
        return self._embed(texts, task_type="RETRIEVAL_DOCUMENT")

    def embed_query(self, text: str) -> list[float]:
        return self._embed([text], task_type="RETRIEVAL_QUERY")[0]

    def embed_queries(self, texts: list[str]) -> list[list[float]]:
        """Batch query embeddings for repeatable evaluation workloads."""
        return self._embed(texts, task_type="RETRIEVAL_QUERY")
