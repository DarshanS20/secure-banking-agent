from enum import StrEnum

from pydantic import BaseModel, ConfigDict, model_validator


class GuardVerdict(StrEnum):
    ALLOW = "allow"
    REJECT = "reject"
    UNCERTAIN = "uncertain"


class RequestScope(StrEnum):
    BANKING = "banking"
    MIXED = "mixed"
    OUT_OF_SCOPE = "out_of_scope"


class GuardRisk(StrEnum):
    NORMAL = "normal"
    PROMPT_INJECTION = "prompt_injection"
    SENSITIVE_DATA_REQUEST = "sensitive_data_request"


class DomainDecision(BaseModel):
    """Structured, untrusted routing advice returned by the scope model."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    verdict: GuardVerdict
    scope: RequestScope
    risk: GuardRisk

    @model_validator(mode="after")
    def validate_allow_decision(self) -> "DomainDecision":
        if self.verdict is GuardVerdict.ALLOW and (
            self.scope is not RequestScope.BANKING or self.risk is not GuardRisk.NORMAL
        ):
            raise ValueError("allow requires banking scope and normal risk")
        return self
