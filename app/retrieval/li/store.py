"""PostgreSQL storage for the LlamaIndex knowledge index (pgvector).

``PGVectorStore`` keeps one row per node in ``data_<table>`` with the text, the
node JSON and filterable metadata (JSONB), and a pgvector embedding. Dense
search is an exact scan (no ANN index): at this corpus size it is fast, and
approximate indexes can return fewer rows than requested once a role filter is
applied after the index scan.

Rebuilds embed first (no database involved), load a staging table, then swap
table names in one transaction, so readers never see an empty or partial index.
"""

import re
import secrets
from collections.abc import Callable

from llama_index.core.base.embeddings.base import BaseEmbedding
from llama_index.core.schema import MetadataMode, TextNode
from llama_index.core.vector_stores.utils import metadata_dict_to_node
from llama_index.vector_stores.postgres import PGVectorStore
from sqlalchemy import create_engine, text
from sqlalchemy.engine import URL, make_url

_TABLE_NAME = re.compile(r"^[a-z][a-z0-9_]{0,40}$")
PREFIX = "data_"  # prepended to the table name by PGVectorStore


def validate_table(name: str) -> str:
    if not _TABLE_NAME.fullmatch(name):
        raise ValueError("LlamaIndex table must be a lowercase identifier of at most 41 characters")
    return name


def _urls(database_url: str) -> tuple[URL, URL]:
    url = make_url(database_url)
    return url.set(drivername="postgresql+psycopg2"), url.set(drivername="postgresql+asyncpg")


def create_vector_store(database_url: str, table: str, embed_dim: int) -> PGVectorStore:
    sync_url, async_url = _urls(database_url)
    return PGVectorStore(
        connection_string=sync_url,
        async_connection_string=async_url,
        table_name=validate_table(table),
        embed_dim=embed_dim,
        use_jsonb=True,
        perform_setup=True,
    )


def load_nodes(database_url: str, table: str) -> list[TextNode]:
    """All nodes (text and metadata, no vectors) for the in-memory BM25 index."""
    relation = f'"{PREFIX}{validate_table(table)}"'
    engine = create_engine(_urls(database_url)[0])
    try:
        with engine.connect() as connection:
            rows = connection.execute(
                text(f"SELECT node_id, text, metadata_ FROM {relation} ORDER BY node_id")
            ).fetchall()
    finally:
        engine.dispose()
    nodes: list[TextNode] = []
    for node_id, body, metadata in rows:
        try:
            node = metadata_dict_to_node(metadata)
            node.set_content(str(body))
        except Exception:  # row written outside LlamaIndex: fall back to flat metadata
            node = TextNode(id_=node_id, text=body, metadata=metadata)
        node.embedding = None
        nodes.append(node)
    return nodes


def replace_index(
    database_url: str,
    table: str,
    nodes: list[TextNode],
    embed_model: BaseEmbedding,
    *,
    embed_dim: int,
    progress: Callable[[int, int], None] | None = None,
    batch_size: int = 64,
) -> int:
    """Embed every node, load a staging table, then atomically swap it in."""
    table = validate_table(table)
    if not nodes:
        raise ValueError("refusing to replace the index with zero nodes")
    texts = [node.get_content(metadata_mode=MetadataMode.EMBED) for node in nodes]
    vectors: list[list[float]] = []
    for start in range(0, len(texts), batch_size):
        vectors.extend(embed_model.get_text_embedding_batch(texts[start:start + batch_size]))
        if progress:
            progress(len(vectors), len(texts))
    for node, vector in zip(nodes, vectors, strict=True):
        node.embedding = vector

    staging = validate_table(f"{table[:30]}_s{secrets.token_hex(4)}")
    store = create_vector_store(database_url, staging, embed_dim)
    live, previous, incoming = (f'"{PREFIX}{name}"' for name in (table, f"{table}_prev", staging))
    engine = create_engine(_urls(database_url)[0])
    try:
        store.add(nodes)
        with engine.begin() as connection:  # one transaction: readers see old or new, never neither
            connection.execute(text(f"DROP TABLE IF EXISTS {previous}"))
            connection.execute(text(f"ALTER TABLE IF EXISTS {live} RENAME TO \"{PREFIX}{table}_prev\""))
            connection.execute(text(f"ALTER TABLE {incoming} RENAME TO \"{PREFIX}{table}\""))
        with engine.begin() as connection:
            connection.execute(text(f"DROP TABLE IF EXISTS {previous}"))
    except Exception:
        with engine.begin() as connection:  # never leave a half-loaded staging table behind
            connection.execute(text(f"DROP TABLE IF EXISTS {incoming}"))
        raise
    finally:
        engine.dispose()
    return len(nodes)
