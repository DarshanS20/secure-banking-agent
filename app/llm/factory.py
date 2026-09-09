"""Construction and compatibility helpers for chat adapters."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Literal

from app.llm.base import ChatModelAdapter
from app.llm.langchain import LangChainChatAdapter


@dataclass(frozen=True)
class ChatModelConfig:
    provider: Literal["ollama", "gemini"]
    model: str
    api_key: str | None = None
    base_url: str | None = None
    temperature: float | None = 0
    context_window: int | None = None
    max_output_tokens: int | None = None
    timeout_seconds: float = 120
    max_retries: int = 5
    seed: int | None = None
    reasoning: bool | None = None
    callbacks: list[Any] | None = None


def create_chat_model(config: ChatModelConfig) -> ChatModelAdapter:
    if config.provider == "ollama":
        if not config.base_url:
            raise ValueError("Ollama models require a base URL")
        from app.llm.ollama import OllamaChatAdapter

        return OllamaChatAdapter(config)
    if config.provider == "gemini":
        if not config.api_key:
            raise ValueError("Gemini models require GEMINI_API_KEY")
        from app.llm.gemini import GeminiChatAdapter

        return GeminiChatAdapter(config)
    raise ValueError(f"Unsupported chat model provider: {config.provider}")


def ensure_chat_model(model) -> ChatModelAdapter:
    """Accept an existing adapter or wrap a LangChain-compatible test/extension model."""
    if all(
        hasattr(model, name) for name in ("provider", "model_name", "invoke_structured")
    ):
        return model
    return LangChainChatAdapter(model)
