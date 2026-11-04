from dataclasses import dataclass
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.retrieval import MAX_SEARCH_RESULTS, KnowledgeReference


class SearchKnowledgeArguments(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    query: str = Field(min_length=1, max_length=10_000)
    top_k: int = Field(default=MAX_SEARCH_RESULTS, ge=1, le=MAX_SEARCH_RESULTS)


class ListAccountProductsArguments(BaseModel):
    model_config = ConfigDict(extra="forbid")

    account_type: Literal[
        "checking", "savings", "business_checking", "business_savings", "credit_card", "business_credit_card"
    ] | None = Field(
        default=None, description="Limit the list to one product family; omit to list all."
    )


@dataclass(frozen=True)
class ToolResult:
    content: str
    sources: tuple[KnowledgeReference, ...] = ()
