from pydantic import BaseModel, ConfigDict, Field

from app.schemas.security import RoleCode


class SessionResponse(BaseModel):
    """Safe authenticated identity details for the browser client."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    principal_id: str = Field(min_length=1)
    roles: tuple[RoleCode, ...]
