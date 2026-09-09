"""Application-facing model contract and normalized results."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Generic, Protocol, TypeVar

from langchain_core.messages import AIMessage, BaseMessage
from pydantic import BaseModel

T = TypeVar("T", bound=BaseModel)


@dataclass(frozen=True)
class ModelUsage:
    input_tokens: int = 0
    output_tokens: int = 0


@dataclass(frozen=True)
class ModelResult:
    message: AIMessage
    usage: ModelUsage
    provider: str
    model_name: str
    metadata: dict[str, Any] = field(default_factory=dict)


@dataclass(frozen=True)
class StructuredModelResult(Generic[T]):
    value: T
    usage: ModelUsage
    provider: str
    model_name: str
    raw_message: AIMessage | None = None
    metadata: dict[str, Any] = field(default_factory=dict)


class ChatModelAdapter(Protocol):
    @property
    def provider(self) -> str: ...

    @property
    def model_name(self) -> str: ...

    def invoke(
        self,
        messages: list[BaseMessage],
        *,
        tools: list[dict[str, Any]] | None = None,
    ) -> ModelResult: ...

    def invoke_structured(
        self,
        messages: list[BaseMessage],
        *,
        schema: type[T],
    ) -> StructuredModelResult[T]: ...
