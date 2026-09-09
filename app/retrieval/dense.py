"""Exact dense ranking; replace this boundary when experimenting with ANN."""

import numpy as np
from numpy.typing import ArrayLike


def cosine_scores(vectors: ArrayLike, query: ArrayLike) -> np.ndarray:
    """Compute cosine similarity with a matrix @ vector operation.

    Normalize explicitly so stored embedding magnitudes cannot affect ranking.
    Zero vectors contribute zero similarity.
    """
    matrix = np.asarray(vectors, dtype=np.float32)
    vector = np.asarray(query, dtype=np.float32)
    if matrix.ndim != 2 or vector.ndim != 1 or matrix.shape[1] != vector.size:
        raise ValueError("Document and query embedding dimensions must match")
    if not np.isfinite(matrix).all() or not np.isfinite(vector).all():
        raise ValueError("Embeddings must contain only finite values")
    norms = np.linalg.norm(matrix, axis=1, keepdims=True)
    matrix = matrix / np.where(norms > 0, norms, 1)
    query_norm = np.linalg.norm(vector)
    vector = vector / (query_norm if query_norm > 0 else 1)
    return matrix @ vector
