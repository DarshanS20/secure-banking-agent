from collections.abc import Callable, Iterable
from itertools import islice
from typing import Any

from langchain_core.documents import Document
from langchain_core.embeddings import Embeddings
from pgvector import Vector
from psycopg import sql
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb
from psycopg_pool import ConnectionPool

from app.latency import latency_span
from app.retrieval.access import can_access_knowledge_document
from app.retrieval.dense import cosine_scores
from app.schemas.security import AuthContext


class PgVectorKnowledgeStore:
    """Persist classified knowledge and supply the hybrid retriever’s dense ranking."""

    def __init__(
        self,
        pool: ConnectionPool,
        embeddings: Embeddings,
        *,
        table_name: str = "knowledge_documents",
    ) -> None:
        self._pool = pool
        self._embeddings = embeddings
        self._table_name = table_name
        self._table = sql.Identifier(table_name)

    def ensure_schema(self, *, recreate: bool = False) -> None:
        """Create or validate the table used by the offline ingestion job.

        The database must already have the ``vector`` extension enabled. The
        FastAPI runtime never calls this method.
        """
        vector_size = len(self._embeddings.embed_query("vector dimension probe"))
        if vector_size == 0:
            raise ValueError("The embedding model returned an empty vector")

        with self._pool.connection() as connection:
            if recreate:
                connection.execute(
                    sql.SQL("DROP TABLE IF EXISTS {}").format(self._table)
                )

            connection.execute(
                sql.SQL(
                    """
                    CREATE TABLE IF NOT EXISTS {} (
                        chunk_id TEXT PRIMARY KEY,
                        source_document_id TEXT NOT NULL,
                        page_content TEXT NOT NULL,
                        metadata JSONB NOT NULL,
                        allowed_roles TEXT[] NOT NULL,
                        embedding vector({}) NOT NULL,
                        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
                    )
                    """
                ).format(self._table, sql.SQL(str(vector_size)))
            )
            columns = connection.execute(
                """
                SELECT attname
                FROM pg_attribute
                WHERE attrelid = to_regclass(%s)
                  AND attnum > 0
                  AND NOT attisdropped
                """,
                (self._table_name,),
            ).fetchall()
            column_names = {row[0] for row in columns}
            expected_columns = {
                "chunk_id",
                "source_document_id",
                "page_content",
                "metadata",
                "allowed_roles",
                "embedding",
                "updated_at",
            }
            if column_names != expected_columns:
                raise ValueError(
                    "Existing knowledge table uses an outdated schema; "
                    "rebuild it with `python scripts/ingest_pgvector.py --recreate`"
                )
            vector_type = connection.execute(
                """
                SELECT format_type(atttypid, atttypmod)
                FROM pg_attribute
                WHERE attrelid = to_regclass(%s)
                  AND attname = 'embedding'
                  AND NOT attisdropped
                """,
                (self._table_name,),
            ).fetchone()
            if vector_type is None or vector_type[0] != f"vector({vector_size})":
                raise ValueError(
                    "Existing pgvector table does not match the embedding dimension"
                )

            roles_index = sql.Identifier(f"{self._table_name}_allowed_roles_idx")
            source_index = sql.Identifier(f"{self._table_name}_source_document_id_idx")
            connection.execute(
                sql.SQL(
                    "CREATE INDEX IF NOT EXISTS {} ON {} USING GIN (allowed_roles)"
                ).format(roles_index, self._table)
            )
            connection.execute(
                sql.SQL(
                    "CREATE INDEX IF NOT EXISTS {} ON {} (source_document_id)"
                ).format(
                    source_index,
                    self._table,
                )
            )

    def replace_index(
        self,
        documents: Iterable[Document],
        *,
        batch_size: int = 64,
        progress_callback: Callable[[int], None] | None = None,
    ) -> int:
        """Embed all chunks, then atomically replace the complete chunk index."""
        if batch_size <= 0:
            raise ValueError("batch_size must be greater than zero")

        document_iterator = iter(documents)
        all_rows: list[tuple[str, str, str, Jsonb, list[str], Vector]] = []
        while batch := list(islice(document_iterator, batch_size)):
            vectors = self._embeddings.embed_documents(
                [document.page_content for document in batch]
            )
            if len(vectors) != len(batch):
                raise ValueError("Embedding model returned an unexpected vector count")

            rows = [
                self._to_row(document, vector)
                for document, vector in zip(batch, vectors, strict=True)
            ]
            all_rows.extend(rows)
            if progress_callback is not None:
                progress_callback(len(all_rows))

        with self._pool.connection() as connection:
            connection.execute(sql.SQL("TRUNCATE TABLE {}").format(self._table))
            with connection.cursor() as cursor:
                cursor.executemany(
                    sql.SQL(
                        """
                        INSERT INTO {} (
                            chunk_id,
                            source_document_id,
                            page_content,
                            metadata,
                            allowed_roles,
                            embedding
                        )
                        VALUES (%s, %s, %s, %s, %s, %s)
                        """
                    ).format(self._table),
                    all_rows,
                )

        return len(all_rows)

    def search_corpus(self, auth_context: AuthContext, query: str) -> list[Document]:
        """Rank an authorized SQL snapshot using exact NumPy matrix multiplication.

        Reuse persisted embeddings without re-embedding documents. Fetch on each
        request so corpus and access changes are immediately visible to BM25.
        """
        if "knowledge.read" not in auth_context.permissions or not auth_context.roles:
            return []
        with (
            self._pool.connection() as connection,
            connection.cursor(row_factory=dict_row) as cursor,
        ):
            cursor.execute(
                sql.SQL(
                    "SELECT chunk_id, source_document_id, page_content, metadata, "
                    "embedding FROM {} WHERE allowed_roles && %s::TEXT[] "
                    "ORDER BY chunk_id"
                ).format(self._table),
                (sorted(auth_context.roles),),
            )
            rows = cursor.fetchall()
        documents = []
        vectors = []
        for row in rows:
            if not isinstance(row["metadata"], dict):
                continue
            document = Document(
                id=row["chunk_id"],
                page_content=row["page_content"],
                metadata={
                    **row["metadata"],
                    "chunk_id": row["chunk_id"],
                    "source_document_id": row["source_document_id"],
                },
            )
            if can_access_knowledge_document(auth_context, document):
                documents.append(document)
                vector = row["embedding"]
                vectors.append(
                    vector.to_numpy() if isinstance(vector, Vector) else vector
                )
        if not documents:
            return []
        with latency_span("rag.embed_query"):
            query_vector = self._embeddings.embed_query(query)
        with latency_span("rag.dense_matrix"):
            scores = cosine_scores(vectors, query_vector)
            order = sorted(range(len(documents)), key=lambda i: (-float(scores[i]), i))
        for i, document in enumerate(documents):
            document.metadata["retrieval_score"] = float(scores[i])
        return [documents[i] for i in order]

    @staticmethod
    def _to_row(
        document: Document, vector: list[float]
    ) -> tuple[str, str, str, Jsonb, list[str], Vector]:
        chunk_id = document.metadata.get("chunk_id")
        if not isinstance(chunk_id, str) or not chunk_id:
            raise ValueError("Every indexed chunk requires a chunk_id")

        source_document_id = document.metadata.get("source_document_id")
        if not isinstance(source_document_id, str) or not source_document_id:
            raise ValueError("Every indexed chunk requires a source_document_id")

        allowed_roles = document.metadata.get("allowed_roles")
        if not isinstance(allowed_roles, list) or not all(
            isinstance(role, str) for role in allowed_roles
        ):
            raise ValueError("Every indexed document requires string allowed_roles")

        metadata: dict[str, Any] = dict(document.metadata)
        return (
            chunk_id,
            source_document_id,
            document.page_content,
            Jsonb(metadata),
            allowed_roles,
            Vector(vector),
        )
