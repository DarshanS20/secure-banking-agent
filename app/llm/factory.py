"""Construction and compatibility helpers for chat adapters."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Literal

from app.llm.base import ChatModelAdapter
from app.llm.langchain import LangChainChatAdapter


@dataclass(frozen=True)
class ChatModelConfig:
    provider: Literal["openai", "ollama"]
    model: str
    api_key: str | None = None
    base_url: str | None = None
    context_window: int | None = None
    reasoning: bool | None = None
    temperature: float | None = 0
    max_output_tokens: int | None = None
    timeout_seconds: float = 120
    max_retries: int = 5
    seed: int | None = None
    callbacks: list[Any] | None = None
    reasoning_effort: str | None = None  # GPT-5 / o-series only


def create_chat_model(config: ChatModelConfig) -> ChatModelAdapter:
    if config.provider == "openai":
        if not config.api_key:
            raise ValueError("OpenAI models require OPENAI_API_KEY")
        from app.llm.openai import OpenAIChatAdapter

        return OpenAIChatAdapter(config)
    if config.provider == "ollama":
        from app.llm.ollama import OllamaChatAdapter

        return OllamaChatAdapter(config)
    raise ValueError(f"Unsupported chat model provider: {config.provider}")


def ensure_chat_model(model) -> ChatModelAdapter:
    """Accept an existing adapter or wrap a LangChain-compatible test/extension model."""
    if all(
        hasattr(model, name) for name in ("provider", "model_name", "invoke_structured")
    ):
        return model
    return LangChainChatAdapter(model)
