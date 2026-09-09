import argparse
import json
import os
import statistics
from math import ceil
from pathlib import Path

import psycopg
from pgvector.psycopg import register_vector
from psycopg_pool import ConnectionPool

from app.adapters.ingestion import to_langchain_chunks
from app.embeddings.factory import build_embeddings
from app.repositories.authorization import SqlAuthorizationRepository
from app.retrieval.chunking import SentenceChunker
from app.retrieval.loaders import load_knowledge_documents
from app.retrieval.pgvector_store import PgVectorKnowledgeStore

PROJECT_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_DOCUMENTS_DIRECTORY = (
    PROJECT_ROOT / "third_party" / "tau_banking" / "data" / "documents"
)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Classify and ingest banking knowledge into pgvector once."
    )
    parser.add_argument(
        "--database-url",
        default=os.environ.get(
            "DATABASE_URL",
            "postgresql://postgres:postgres@localhost:55432/agentic_rag",
        ),
    )
    parser.add_argument(
        "--table",
        default=os.environ.get("KNOWLEDGE_TABLE", "knowledge_documents_qwen3_06b"),
    )
    parser.add_argument(
        "--embedding-provider",
        choices=("ollama", "gemini"),
        default=os.environ.get("EMBEDDING_PROVIDER", "ollama"),
    )
    parser.add_argument(
        "--embedding-model",
        default=os.environ.get("EMBEDDING_MODEL", "qwen3-embedding:0.6b"),
    )
    parser.add_argument(
        "--ollama-base-url",
        default=os.environ.get("OLLAMA_BASE_URL", "http://127.0.0.1:11434"),
    )
    parser.add_argument(
        "--embedding-dimensions",
        type=int,
        default=int(os.environ.get("EMBEDDING_DIMENSIONS", "1024")),
    )
    parser.add_argument(
        "--documents-dir",
        type=Path,
        default=DEFAULT_DOCUMENTS_DIRECTORY,
    )
    parser.add_argument(
        "--batch-size",
        type=int,
        default=int(os.environ.get("EMBEDDING_BATCH_SIZE", "8")),
        help="Documents per embedding request/database batch (default: 8).",
    )
    parser.add_argument(
        "--chunk-token-limit",
        type=int,
        default=int(os.environ.get("CHUNK_TOKEN_LIMIT", "1000")),
    )
    parser.add_argument(
        "--chunk-tokenizer-model",
        default=os.environ.get(
            "CHUNK_TOKENIZER_MODEL",
            "nomic-ai/nomic-embed-text-v1.5",
        ),
    )
    parser.add_argument(
        "--recreate",
        action="store_true",
        help="Delete and rebuild only the knowledge table before ingestion.",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    print(
        "Embedding ingestion: "
        f"provider={args.embedding_provider} model={args.embedding_model} "
        f"batch_size={args.batch_size} table={args.table}",
        flush=True,
    )
    with psycopg.connect(args.database_url, autocommit=True) as connection:
        connection.execute("CREATE EXTENSION IF NOT EXISTS vector")

    embeddings = build_embeddings(
        provider=args.embedding_provider,
        model_name=args.embedding_model,
        ollama_base_url=args.ollama_base_url,
        gemini_api_key=os.environ.get("GEMINI_API_KEY"),
        gemini_max_retries=int(os.environ.get("GEMINI_MAX_RETRIES", "5")),
        embedding_batch_size=args.batch_size,
        dimensions=args.embedding_dimensions,
    )
    with ConnectionPool(
        conninfo=args.database_url,
        configure=register_vector,
        open=False,
    ) as pool:
        store = PgVectorKnowledgeStore(
            pool=pool,
            embeddings=embeddings,
            table_name=args.table,
        )
        policy = SqlAuthorizationRepository(pool).load_policy_snapshot()
        store.ensure_schema(recreate=args.recreate)
        source_documents = load_knowledge_documents(args.documents_dir)
        print(
            f"Loaded {len(source_documents)} source documents; loading chunk tokenizer...",
            flush=True,
        )
        chunker = SentenceChunker.from_pretrained(
            args.chunk_tokenizer_model,
            chunk_size=args.chunk_token_limit,
        )
        print("Tokenizer loaded; chunking documents...", flush=True)
        chunks = [
            chunk
            for document in source_documents
            for chunk in to_langchain_chunks(document, policy, chunker)
        ]
        print(
            f"Created {len(chunks)} chunks; requesting embeddings...",
            flush=True,
        )
        indexed_count = store.replace_index(
            chunks,
            batch_size=args.batch_size,
            progress_callback=lambda count: print(
                f"Embedded {count}/{len(chunks)} chunks",
                flush=True,
            ),
        )

    token_counts = sorted(int(chunk.metadata["token_count"]) for chunk in chunks)
    token_statistics = {
        "minimum": min(token_counts),
        "median": statistics.median(token_counts),
        "p95": token_counts[ceil(len(token_counts) * 0.95) - 1],
        "maximum": max(token_counts),
        "mean": statistics.fmean(token_counts),
    }

    print(
        json.dumps(
            {
                "table": args.table,
                "source_documents_indexed": len(source_documents),
                "chunks_indexed": indexed_count,
                "chunk_token_limit": args.chunk_token_limit,
                "chunk_tokenizer_model": args.chunk_tokenizer_model,
                "chunk_token_statistics": token_statistics,
                "embedding_dimensions": args.embedding_dimensions,
                "embedding_provider": args.embedding_provider,
                "embedding_model": args.embedding_model,
            },
            indent=2,
            sort_keys=True,
        )
    )


if __name__ == "__main__":
    main()
