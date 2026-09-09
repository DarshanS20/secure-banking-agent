from pydantic import BaseModel, ConfigDict

from app.schemas.knowledge import KnowledgeAudience
from app.schemas.security import PermissionCode, RoleCode


class AuthorizationPolicySnapshot(BaseModel):
    """Validated SQL policy used by offline document classification."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    role_permissions: dict[RoleCode, frozenset[PermissionCode]]
    tool_permissions: dict[str, frozenset[PermissionCode]]
    role_audiences: dict[RoleCode, frozenset[KnowledgeAudience]]
    knowledge_role_inheritance: dict[RoleCode, frozenset[RoleCode]]
