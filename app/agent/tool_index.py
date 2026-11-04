"""Rank the authorized tools by relevance to the conversation (embedding similarity).

Used by the ``retrieve`` tool-exposure mode: instead of a ``select_tools`` turn,
only the tools most relevant to what the customer just asked are bound.
"""

import re
from collections.abc import Sequence

import numpy as np
from langchain_core.embeddings import Embeddings

from app.retrieval.dense import cosine_scores

_NUMBER_SUFFIX = re.compile(r"_\d{4}$")


class ToolIndex:
    def __init__(self, embeddings: Embeddings) -> None:
        self._embeddings = embeddings
        self._vectors: dict[tuple[str, ...], np.ndarray] = {}

    def rank(self, catalog: Sequence[tuple[str, str]], query: str) -> list[str]:
        """Tool names, most relevant first."""
        if not catalog:
            return []
        key = tuple(name for name, _ in catalog)
        if key not in self._vectors:  # tool descriptions are static: embed once per catalog
            texts = [
                f"{_NUMBER_SUFFIX.sub('', name).replace('_', ' ')}: {description}"
                for name, description in catalog
            ]
            self._vectors[key] = np.asarray(self._embeddings.embed_documents(texts), dtype=np.float32)
        scores = cosine_scores(self._vectors[key], self._embeddings.embed_query(query[:2000]))
        order = sorted(range(len(key)), key=lambda i: (-float(scores[i]), key[i]))
        return [key[i] for i in order]
