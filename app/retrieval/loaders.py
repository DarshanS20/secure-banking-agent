from pathlib import Path
from typing import TypeVar

from pydantic import BaseModel

from app.schemas.knowledge import KnowledgeDocument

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
