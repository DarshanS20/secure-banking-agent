from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.security import RoleCode


class KnowledgeAudience(StrEnum):
    """Coarse audience inferred for a knowledge document."""

    PUBLIC = "public"
    STAFF = "staff"
    SUPERVISOR = "supervisor"


class KnowledgeDocument(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
    )

    id: str = Field(min_length=1)
    title: str = Field(min_length=1)
    content: str = Field(min_length=1)

    # The vendored TAU documents do not contain security metadata. ``None``
    # tells the ingestion adapter to inspect the title and content for TAU's
    # internal-document conventions. New first-party documents should set this
    # field explicitly.
    audience: KnowledgeAudience | None = None
    related_tools: frozenset[str] = Field(default_factory=frozenset)
    # Optional application-owned override for exceptional documents. Tool
    # permissions are still applied, so this cannot grant access to knowledge
    # about a tool that RBAC considers more sensitive than the requested role.
    allowed_roles: frozenset[RoleCode] | None = None
