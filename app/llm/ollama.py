"""Ollama chat adapter."""

from langchain_ollama import ChatOllama

from app.llm.langchain import LangChainChatAdapter


class OllamaChatAdapter(LangChainChatAdapter):
    def __init__(self, config):
        options = {
            "model": config.model,
            "base_url": config.base_url,
            "temperature": config.temperature,
            "num_ctx": config.context_window,
            "num_predict": config.max_output_tokens,
            "keep_alive": "10m",
            "sync_client_kwargs": {"timeout": config.timeout_seconds},
        }
        if config.seed is not None:
            options["seed"] = config.seed
        if config.callbacks:
            options["callbacks"] = config.callbacks
        if config.reasoning is not None:
            options["reasoning"] = config.reasoning
        super().__init__(
            ChatOllama(**options),
            provider="ollama",
            model_name=config.model,
        )

    def _response_metadata(self, message):
        return normalize_ollama_metadata(message.response_metadata)


def normalize_ollama_metadata(metadata):
    """Translate nanosecond timings into the provider-neutral telemetry shape."""
    metadata = metadata or {}

    def milliseconds(key):
        value = metadata.get(key)
        return value / 1_000_000 if isinstance(value, (int, float)) else None

    def integer(key):
        value = metadata.get(key)
        return int(value) if isinstance(value, (int, float)) else None

    def rate(tokens, duration_ms):
        return (
            None if tokens is None or not duration_ms else tokens * 1_000 / duration_ms
        )

    prompt_tokens = integer("prompt_eval_count")
    output_tokens = integer("eval_count")
    prompt_ms = milliseconds("prompt_eval_duration")
    output_ms = milliseconds("eval_duration")
    return {
        "finish_reason": metadata.get("done_reason"),
        "total_ms": milliseconds("total_duration"),
        "load_ms": milliseconds("load_duration"),
        "prompt_ms": prompt_ms,
        "generation_ms": output_ms,
        "prompt_tokens": prompt_tokens,
        "output_tokens": output_tokens,
        "prompt_tokens_per_second": rate(prompt_tokens, prompt_ms),
        "output_tokens_per_second": rate(output_tokens, output_ms),
    }
