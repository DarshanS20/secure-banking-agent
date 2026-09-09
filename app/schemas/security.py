from enum import StrEnum
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field

RoleCode = Annotated[str, Field(min_length=1)]
PermissionCode = Annotated[str, Field(min_length=1)]


class ToolAccessScope(StrEnum):
    """How broadly an authorized tool may access banking resources."""

    OWN = "own"
    ANY = "any"
    UNSCOPED = "unscoped"


def tool_scopes_for_permissions(
    granted_permissions: frozenset[str], tool_permissions: dict[str, frozenset[str]]
) -> dict[str, ToolAccessScope]:
    """Resolve enabled tools and ownership scopes for one principal."""
    scopes: dict[str, ToolAccessScope] = {}
    for tool_name, required_permissions in tool_permissions.items():
        granted = granted_permissions.intersection(required_permissions)
        if not granted:
            continue
        if any(permission.endswith(".any") for permission in granted):
            scopes[tool_name] = ToolAccessScope.ANY
        elif any(permission.endswith(".own") for permission in granted):
            scopes[tool_name] = ToolAccessScope.OWN
        else:
            scopes[tool_name] = ToolAccessScope.UNSCOPED
    return scopes


class AuthContext(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
        frozen=True,
    )

    principal_id: str = Field(min_length=1)
    banking_user_id: str | None = None

    roles: frozenset[RoleCode]
    permissions: frozenset[PermissionCode]
    tool_scopes: dict[str, ToolAccessScope] = Field(default_factory=dict)

    def scope_for_tool(self, tool_name: str) -> ToolAccessScope | None:
        return self.tool_scopes.get(tool_name)
