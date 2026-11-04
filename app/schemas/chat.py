from enum import StrEnum
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.schemas.retrieval import MAX_SEARCH_RESULTS, KnowledgeReference


class ConversationRole(StrEnum):
    USER = "user"
    ASSISTANT = "assistant"


class ChatMessage(BaseModel):
    """Untrusted conversation history supplied by the API client."""

    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True, frozen=True)

    role: ConversationRole
    content: str = Field(min_length=1, max_length=10_000)


class ChatRequest(BaseModel):
    """Untrusted chat input with an optional server-owned conversation handle."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    messages: tuple[ChatMessage, ...] = Field(min_length=1, max_length=50)
    top_k: int = Field(default=MAX_SEARCH_RESULTS, ge=1, le=MAX_SEARCH_RESULTS)
    conversation_id: UUID | None = None

    @model_validator(mode="after")
    def validate_history(self) -> "ChatRequest":
        if self.messages[-1].role is not ConversationRole.USER:
            raise ValueError("Conversation history must end with a user message")
        return self


class ChatStatus(StrEnum):
    COMPLETED = "completed"
    UNABLE = "unable"
    AWAITING_CONFIRMATION = "awaiting_confirmation"
    PENDING_REVIEW = "pending_review"
    REJECTED = "rejected"


class ChatUsage(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    model_calls: int = Field(default=0, ge=0)
    tool_calls: int = Field(default=0, ge=0)
    input_tokens: int = Field(default=0, ge=0)
    output_tokens: int = Field(default=0, ge=0)
    latency_seconds: float = Field(default=0, ge=0)


class ApprovalAction(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    title: str
    amount: str
    currency: str = "USD"
    source: str
    destination: str


class ApprovalRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    run_id: str
    approval_id: str
    stage: str
    actions: tuple[ApprovalAction, ...]


class ApprovalDecision(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    approval_id: str
    approve: bool


class ChatResponse(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    status: ChatStatus
    message: str = Field(min_length=1)
    sources: tuple[KnowledgeReference, ...] = ()
    usage: ChatUsage = Field(default_factory=ChatUsage)
    approval: ApprovalRequest | None = None
    payment_run_id: str | None = None
    conversation_id: UUID | None = None
