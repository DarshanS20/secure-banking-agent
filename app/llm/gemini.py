"""Gemini Developer API chat adapter."""

from app.llm.errors import ModelSafetyBlocked
from app.llm.langchain import LangChainChatAdapter


class GeminiChatAdapter(LangChainChatAdapter):
    def __init__(self, config):
        try:
            from langchain_google_genai import ChatGoogleGenerativeAI
        except ImportError as exc:  # pragma: no cover - installation diagnostic
            raise RuntimeError(
                "Gemini support requires langchain-google-genai; install requirements.txt"
            ) from exc

        options = {
            "model": config.model,
            "api_key": config.api_key,
            "request_timeout": config.timeout_seconds,
            "retries": config.max_retries,
        }
        if config.temperature is not None:
            options["temperature"] = config.temperature
        if config.max_output_tokens is not None:
            options["max_tokens"] = config.max_output_tokens
        if config.callbacks:
            options["callbacks"] = config.callbacks
        super().__init__(
            ChatGoogleGenerativeAI(**options),
            provider="gemini",
            model_name=config.model,
        )

    def invoke(self, messages, *, tools=None):
        result = super().invoke(messages, tools=tools)
        finish_reason = str(result.metadata.get("finish_reason", "")).upper()
        prompt_feedback = str(result.metadata.get("prompt_feedback", "")).upper()
        if "SAFETY" in finish_reason or "BLOCK" in prompt_feedback:
            raise ModelSafetyBlocked("Gemini blocked the response for safety")
        return result
