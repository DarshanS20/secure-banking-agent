from __future__ import annotations

from typing import Any

import pysbd


class SentenceChunker:
    """Combine complete English sentences up to a Nomic token limit."""

    def __init__(self, tokenizer: Any, *, chunk_size: int = 1_000) -> None:
        if chunk_size <= 0:
            raise ValueError("chunk_size must be greater than zero")
        self.tokenizer = tokenizer
        self.chunk_size = chunk_size
        self.segmenter = pysbd.Segmenter(language="en", clean=False)

    @classmethod
    def from_pretrained(
        cls,
        model_name: str = "nomic-ai/nomic-embed-text-v1.5",
        *,
        chunk_size: int = 1_000,
    ) -> SentenceChunker:
        from transformers import AutoTokenizer

        return cls(
            AutoTokenizer.from_pretrained(model_name, use_fast=True),
            chunk_size=chunk_size,
        )

    def count_tokens(self, text: str) -> int:
        return len(self.tokenizer.encode(text, add_special_tokens=False))

    def split_sentences(self, text: str) -> list[str]:
        return [
            sentence.strip()
            for sentence in self.segmenter.segment(text)
            if sentence.strip()
        ]

    def chunk(self, text: str, *, title: str) -> list[str]:
        """Return sentence chunks without overlap or application metadata."""
        sentences = self.split_sentences(text)
        if not sentences:
            return []

        chunks: list[str] = []
        current_chunk: list[str] = []

        for sentence in sentences:
            for sentence_part in self._fit_sentence(sentence, title):
                candidate = " ".join([*current_chunk, sentence_part])
                if current_chunk and self._embedding_tokens(title, candidate) > (
                    self.chunk_size
                ):
                    chunks.append(" ".join(current_chunk))
                    current_chunk = []
                current_chunk.append(sentence_part)

        if current_chunk:
            chunks.append(" ".join(current_chunk))

        return chunks

    def embedding_token_count(self, chunk: str, *, title: str) -> int:
        """Count the exact title-and-prefix input sent to Nomic."""
        return self._embedding_tokens(title, chunk)

    def _embedding_tokens(self, title: str, text: str) -> int:
        return self.count_tokens(f"search_document: {title}\n{text}")

    def _fit_sentence(self, sentence: str, title: str) -> list[str]:
        if self._embedding_tokens(title, sentence) <= self.chunk_size:
            return [sentence]

        token_ids = self.tokenizer.encode(sentence, add_special_tokens=False)
        parts: list[str] = []
        offset = 0
        while offset < len(token_ids):
            low = 1
            high = len(token_ids) - offset
            best = 0
            while low <= high:
                size = (low + high) // 2
                part = self.tokenizer.decode(
                    token_ids[offset : offset + size],
                    skip_special_tokens=True,
                    clean_up_tokenization_spaces=False,
                ).strip()
                if part and self._embedding_tokens(title, part) <= self.chunk_size:
                    best = size
                    low = size + 1
                else:
                    high = size - 1
            if best == 0:
                raise ValueError("Document title exceeds the chunk token limit")
            parts.append(
                self.tokenizer.decode(
                    token_ids[offset : offset + best],
                    skip_special_tokens=True,
                    clean_up_tokenization_spaces=False,
                ).strip()
            )
            offset += best
        return parts
