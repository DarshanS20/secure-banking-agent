"""Rebuild the LlamaIndex knowledge index in PostgreSQL.

    python -m app.retrieval.li.ingest            # embed, stage, swap
    python -m app.retrieval.li.ingest --dry-run  # build nodes only; no API or database writes

Roles come from the SQL authorization policy, exactly as the previous ingestion
resolved them. Documents the policy leaves with no readable role are reported:
they are stored but unreachable by any caller.
"""

import argparse
from collections import Counter

from llama_index.embeddings.openai import OpenAIEmbedding
from psycopg_pool import ConnectionPool

from app.config import AppSettings
from app.repositories.authorization import SqlAuthorizationRepository
from app.retrieval.li.ingestion import build_nodes
from app.retrieval.li.runtime import resolve_table
from app.retrieval.li.store import replace_index
from app.retrieval.loaders import (
    load_knowledge_documents,
    load_knowledge_documents_from_blob,
    load_knowledge_metadata_catalog,
)
from app.retrieval.labeling import LABELS_PATH
from third_party.tau_banking.utils import KNOWLEDGE_DOCUMENTS_DIR


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--chunk-size", type=int, default=512)
    parser.add_argument("--table", default=None, help="override LLAMAINDEX_TABLE")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    settings = AppSettings()
    table = args.table or resolve_table(settings)
    if settings.azure_storage_connection_string is not None:
        documents = load_knowledge_documents_from_blob(
            settings.azure_storage_connection_string.get_secret_value(),
            settings.knowledge_blob_container,
            settings.knowledge_blob_prefix,
        )
    else:
        documents = load_knowledge_documents(KNOWLEDGE_DOCUMENTS_DIR)
    catalog = load_knowledge_metadata_catalog(
        LABELS_PATH.with_name("document_metadata.json"), documents
    )
    with ConnectionPool(conninfo=settings.database_url, open=True) as pool:
        policy = SqlAuthorizationRepository(pool).load_policy_snapshot()
    nodes = build_nodes(documents, catalog, policy, chunk_size=args.chunk_size)

    by_role = Counter(role for node in nodes for role in node.metadata["allowed_roles"])
    unreachable = [n.metadata["source_document_id"] for n in nodes if not n.metadata["allowed_roles"]]
    print(f"{len(nodes)} nodes from {len(documents)} documents -> table data_{table}")
    print("nodes readable per role:", dict(by_role))
    if unreachable:
        print(f"WARNING: {len(set(unreachable))} documents have no readable role (stored, unreachable)")
    if args.dry_run:
        return

    embed_model = OpenAIEmbedding(
        model=settings.embedding_model,
        dimensions=settings.embedding_dimensions,
        api_key=settings.openai_api_key.get_secret_value(),
        api_base=settings.openai_base_url or None,
        embed_batch_size=64,
    )
    count = replace_index(
        settings.database_url, table, nodes, embed_model,
        embed_dim=settings.embedding_dimensions,
        progress=lambda done, total: print(f"embedded {done}/{total}", flush=True),
    )
    print(f"index replaced: {count} nodes in data_{table}")


if __name__ == "__main__":
    main()
