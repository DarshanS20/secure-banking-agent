from pydantic import BaseModel, ConfigDict, Field

from app.schemas.security import AuthContext


MAX_SEARCH_RESULTS = 20


class KnowledgeReference(BaseModel):
    """Non-sensitive source metadata returned with a chat answer."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    document_id: str = Field(min_length=1)
    title: str = Field(min_length=1)
    section_id: str | None = None
    heading_path: tuple[str, ...] = ()


class AuthorizedKnowledgeSearch(BaseModel):
    """Internal retrieval input combining a query with trusted authorization."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    query: str = Field(min_length=1, max_length=10_000)
    top_k: int = Field(default=MAX_SEARCH_RESULTS, ge=1, le=MAX_SEARCH_RESULTS)
    auth_context: AuthContext


class RetrievedKnowledge(BaseModel):
    """Authorized context and safe citations returned by the LCEL chain."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    content: str
    sources: tuple[KnowledgeReference, ...] = ()
