import json
from pathlib import Path
from typing import TypeVar

from pydantic import BaseModel, TypeAdapter

from app.schemas.knowledge import KnowledgeDocument, KnowledgeMetadata

ModelT = TypeVar("ModelT", bound=BaseModel)


def _load_models(directory: Path, model_type: type[ModelT]) -> list[ModelT]:
    models: list[ModelT] = []
    seen_ids: set[str] = set()

    for path in sorted(directory.glob("*.json")):
        model = model_type.model_validate_json(path.read_text(encoding="utf-8"))
        if model.id in seen_ids:
            raise ValueError(f"Duplicate {model_type.__name__} id: {model.id}")
        seen_ids.add(model.id)
        models.append(model)

    if not models:
        raise ValueError(f"No JSON records found in {directory}")

    return models


def load_knowledge_documents(directory: Path) -> list[KnowledgeDocument]:
    """Load source documents for offline ingestion or benchmark evaluation.

    A persistent vector database does not call this function on user requests;
    it is only needed when building or rebuilding the index.
    """
    return _load_models(directory, KnowledgeDocument)


def load_knowledge_documents_from_blob(
    connection_string: str, container: str, prefix: str = ""
) -> list[KnowledgeDocument]:
    """Load the same JSON source documents from an Azure Blob Storage container.

    Ingestion-only, like ``load_knowledge_documents``: it reads every ``*.json`` blob
    under ``prefix`` in name order and rejects duplicate ids.
    """
    from azure.storage.blob import ContainerClient

    client = ContainerClient.from_connection_string(connection_string, container)
    documents: list[KnowledgeDocument] = []
    seen_ids: set[str] = set()
    for blob in sorted(client.list_blobs(name_starts_with=prefix or None), key=lambda b: b.name):
        if not blob.name.endswith(".json"):
            continue
        document = KnowledgeDocument.model_validate_json(
            client.download_blob(blob.name).readall()
        )
        if document.id in seen_ids:
            raise ValueError(f"Duplicate KnowledgeDocument id: {document.id}")
        seen_ids.add(document.id)
        documents.append(document)
    if not documents:
        raise ValueError(f"No JSON blobs found in container {container!r}")
    return documents


def load_knowledge_metadata_catalog(
    path: Path,
    documents: list[KnowledgeDocument],
) -> dict[str, KnowledgeMetadata]:
    """Load a complete sidecar and reject duplicate, missing, or unknown IDs."""

    def reject_duplicate_keys(pairs):
        result = {}
        for key, value in pairs:
            if key in result:
                raise ValueError(f"Duplicate knowledge metadata id: {key}")
            result[key] = value
        return result

    raw = json.loads(
        path.read_text(encoding="utf-8"), object_pairs_hook=reject_duplicate_keys
    )
    catalog = TypeAdapter(dict[str, KnowledgeMetadata]).validate_python(raw)
    document_ids = {document.id for document in documents}
    catalog_ids = set(catalog)
    missing = sorted(document_ids - catalog_ids)
    unknown = sorted(catalog_ids - document_ids)
    if missing or unknown:
        raise ValueError(
            "Knowledge metadata coverage mismatch: "
            f"missing={missing[:10]} unknown={unknown[:10]}"
        )
    return catalog
