"""Normalization shared by LangChain-backed provider adapters."""

from __future__ import annotations

from typing import TypeVar

from langchain_core.messages import AIMessage, BaseMessage
from pydantic import BaseModel

from app.llm.base import ModelResult, ModelUsage, StructuredModelResult
from app.llm.tool_schema import tool_schema_policy_for
from app.llm.errors import (
    ModelBackendError,
    ModelResponseInvalid,
    normalize_provider_error,
)

T = TypeVar("T", bound=BaseModel)


def _usage(message: AIMessage | None) -> ModelUsage:
    usage = message.usage_metadata if message is not None else None
    usage = usage or {}
    return ModelUsage(
        input_tokens=int(usage.get("input_tokens", 0)),
        output_tokens=int(usage.get("output_tokens", 0)),
    )


class LangChainChatAdapter:
    """Wrap any LangChain chat model behind the application contract."""

    def __init__(
        self, model, *, provider: str | None = None, model_name: str | None = None
    ):
        self._model = model
        self._provider = provider or str(getattr(model, "_llm_type", "langchain"))
        self._tool_schema_policy = tool_schema_policy_for(self._provider)
        self._model_name = model_name or str(
            getattr(model, "model", getattr(model, "model_name", type(model).__name__))
        )

    @property
    def provider(self) -> str:
        return self._provider

    @property
    def model_name(self) -> str:
        return self._model_name

    def invoke(self, messages: list[BaseMessage], *, tools=None) -> ModelResult:
        try:
            if tools:
                tools = self._tool_schema_policy.prepare_tools(tools)
            model = self._model.bind_tools(tools) if tools else self._model
            raw = model.invoke(messages)
        except Exception as exc:  # provider SDK exceptions are optional dependencies
            raise normalize_provider_error(exc) from exc
        if not isinstance(raw, AIMessage):
            raw = AIMessage(content=str(raw))
        raw = self._tool_schema_policy.normalize_response(raw)
        raw = self._clean_message(raw)
        return ModelResult(
            message=raw,
            usage=_usage(raw),
            provider=self.provider,
            model_name=self.model_name,
            metadata=self._response_metadata(raw),
        )

    def invoke_structured(
        self, messages, *, schema: type[T]
    ) -> StructuredModelResult[T]:
        try:
            runnable = self._model.with_structured_output(
                schema,
                method="json_schema",
                include_raw=True,
            )
            result = runnable.invoke(messages)
        except ModelBackendError:
            raise
        except Exception as exc:
            raise normalize_provider_error(exc) from exc
        raw = result.get("raw") if isinstance(result, dict) else None
        parsed = result.get("parsed") if isinstance(result, dict) else result
        parsing_error = (
            result.get("parsing_error") if isinstance(result, dict) else None
        )
        raw_message = raw if isinstance(raw, AIMessage) else None
        if parsing_error is not None or not isinstance(parsed, schema):
            raise ModelResponseInvalid(
                "model returned invalid structured output",
                response=ModelResult(
                    message=raw_message,
                    usage=_usage(raw_message),
                    provider=self.provider,
                    model_name=self.model_name,
                    metadata=self._response_metadata(raw_message),
                )
                if raw_message is not None
                else None,
            ) from parsing_error
        return StructuredModelResult(
            value=parsed,
            usage=_usage(raw_message),
            provider=self.provider,
            model_name=self.model_name,
            raw_message=raw_message,
            metadata=self._response_metadata(raw_message) if raw_message else {},
        )

    def _clean_message(self, message: AIMessage) -> AIMessage:
        """Hook for providers whose replies need reshaping; the default keeps the message."""
        return message

    def _response_metadata(self, message: AIMessage) -> dict:
        return dict(message.response_metadata or {})
