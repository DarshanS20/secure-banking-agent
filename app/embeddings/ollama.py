from langchain_core.embeddings import Embeddings
from ollama import Client

QWEN_RETRIEVAL_INSTRUCTION = (
    "Given a web search query, retrieve relevant passages that answer the query"
)


class QwenOllamaEmbeddings(Embeddings):
    """Use Qwen3's instructed queries and unprefixed retrieval documents."""

    def __init__(self, model_name: str, *, base_url: str, dimensions: int) -> None:
        self._client = Client(host=base_url, timeout=600)
        self._model_name = model_name
        self._dimensions = dimensions

    def _embed(self, texts: list[str]) -> list[list[float]]:
        vectors: list[list[float]] = []
        for offset in range(0, len(texts), 8):
            batch = texts[offset : offset + 8]
            response = self._client.embed(
                model=self._model_name,
                input=batch,
                dimensions=self._dimensions,
                truncate=False,
                options={"num_ctx": 8192},
                keep_alive="10m",
            )
            if len(response.embeddings) != len(batch) or any(
                len(vector) != self._dimensions for vector in response.embeddings
            ):
                raise ValueError("Qwen returned an unexpected embedding shape")
            vectors.extend(response.embeddings)
        return vectors

    def embed_documents(self, texts: list[str]) -> list[list[float]]:
        return self._embed(texts)

    def embed_query(self, text: str) -> list[float]:
        return self._embed([f"Instruct: {QWEN_RETRIEVAL_INSTRUCTION}\nQuery:{text}"])[0]


def build_ollama_embeddings(
    model_name: str, *, base_url: str, dimensions: int
) -> Embeddings:
    """Select the model's required retrieval format for ingestion and queries."""
    family = model_name.rsplit("/", 1)[-1].split(":", 1)[0]
    if family == "qwen3-embedding":
        adapter = QwenOllamaEmbeddings
    else:
        raise ValueError(f"Unsupported embedding model retrieval format: {model_name}")
    return adapter(model_name, base_url=base_url, dimensions=dimensions)
