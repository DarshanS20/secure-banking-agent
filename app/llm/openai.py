"""OpenAI chat adapter."""

from langchain_core.messages import AIMessage
from langchain_openai import ChatOpenAI

from app.llm.langchain import LangChainChatAdapter


def _reasoning_requested(effort) -> bool:
    return effort is not None and str(effort).lower() != "none"


class OpenAIChatAdapter(LangChainChatAdapter):
    def __init__(self, config):
        # Chat Completions rejects function tools together with a reasoning effort, so a
        # requested effort moves the model to the Responses API, which allows both.
        self._responses = _reasoning_requested(config.reasoning_effort)
        options = {
            "model": config.model,
            "api_key": config.api_key,
            "base_url": config.base_url or None,
            "temperature": config.temperature,
            "timeout": config.timeout_seconds,
            "max_retries": config.max_retries,
        }
        if config.max_output_tokens is not None:
            options["max_completion_tokens"] = config.max_output_tokens
        if config.seed is not None:
            options["seed"] = config.seed
        if self._responses:
            options["use_responses_api"] = True
            options["reasoning"] = {"effort": config.reasoning_effort}
            options.pop("temperature")  # reasoning models take no temperature
            options.pop("seed", None)
        elif config.reasoning_effort is not None:
            options["reasoning_effort"] = config.reasoning_effort
        if config.callbacks:
            options["callbacks"] = config.callbacks
        super().__init__(
            ChatOpenAI(**options),
            provider="openai",
            model_name=config.model,
        )

    def _clean_message(self, message: AIMessage) -> AIMessage:
        """Responses replies hold content blocks and provider item ids; keep plain text.

        Dropping the item ids lets the history be sent again without the hidden reasoning
        items they refer to, and keeps ``content`` a string like the Chat Completions path.
        """
        if not self._responses:
            return message
        content = message.content
        if not isinstance(content, str):
            content = "".join(
                block.get("text", "")
                for block in content
                if isinstance(block, dict) and block.get("type") in ("text", "output_text")
            )
        return AIMessage(
            content=content,
            tool_calls=message.tool_calls,
            invalid_tool_calls=message.invalid_tool_calls,
            usage_metadata=message.usage_metadata,
            response_metadata=message.response_metadata,
            id=message.id,
        )

    def _response_metadata(self, message):
        metadata = dict(message.response_metadata or {}) if message else {}
        return {
            "finish_reason": metadata.get("finish_reason") or metadata.get("status"),
            "system_fingerprint": metadata.get("system_fingerprint"),
        }
