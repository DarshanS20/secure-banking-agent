from dataclasses import dataclass

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.retrieval import KnowledgeReference


class SearchKnowledgeArguments(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    query: str = Field(min_length=1, max_length=10_000)
    top_k: int = Field(default=5, ge=1, le=5)


@dataclass(frozen=True)
class ToolResult:
    content: str
    sources: tuple[KnowledgeReference, ...] = ()
