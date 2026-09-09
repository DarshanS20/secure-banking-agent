from typing import Literal

from pydantic import Field, SecretStr, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class AppSettings(BaseSettings):
    """Runtime configuration loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    database_url: str = Field(min_length=1)
    knowledge_table: str = Field(default="knowledge_documents_qwen3_06b", min_length=1)
    embedding_provider: Literal["ollama", "gemini"] = "ollama"
    embedding_model: str = "qwen3-embedding:0.6b"
    embedding_dimensions: int = Field(default=1024, ge=64, le=2000)
    embedding_batch_size: int = Field(default=8, ge=1, le=128)

    hybrid_candidate_pool_size: int = Field(default=100, ge=5, le=500)
    hybrid_rrf_k: int = Field(default=60, ge=1, le=1000)
    hybrid_dense_weight: float = Field(default=0.95, gt=0, lt=1)

    bm25_k1: float = Field(default=2.0, gt=0, allow_inf_nan=False)
    bm25_b: float = Field(default=1.0, ge=0, le=1, allow_inf_nan=False)
    bm25_epsilon: float = Field(default=0.0, ge=0, allow_inf_nan=False)

    generation_provider: Literal["ollama", "gemini"] = "ollama"
    generation_model: str = "qwen3.5:4b"
    ollama_base_url: str = "http://127.0.0.1:11435"
    generation_context_window: int = Field(default=8192, ge=512, le=262_144)
    generation_max_output_tokens: int = Field(default=512, ge=1, le=4096)
    guardrail_provider: Literal["ollama", "gemini"] = "ollama"
    guardrail_model: str = "qwen3.5:0.8b"
    guardrail_context_window: int = Field(default=2048, ge=512, le=8192)
    guardrail_max_output_tokens: int = Field(default=96, ge=32, le=256)
    guardrail_timeout_seconds: float = Field(default=10, ge=0.1, le=60)
    agent_max_model_calls: int = Field(default=8, ge=1, le=32)
    agent_max_tool_calls: int = Field(default=12, ge=1, le=64)
    agent_bound_tool_limit: int = Field(default=8, ge=1, le=8)
    payment_review_threshold_usd: float = Field(default=1000, ge=0, allow_inf_nan=False)
    latency_tracing_enabled: bool = True
    jwt_secret: SecretStr = Field(min_length=32)
    jwt_access_token_minutes: int = Field(default=60, ge=1, le=1440)
    gemini_api_key: SecretStr | None = None
    gemini_timeout_seconds: float = Field(default=120, ge=1, le=600)
    gemini_max_retries: int = Field(default=5, ge=0, le=10)

    @model_validator(mode="after")
    def validate_model_providers(self):
        providers = {
            self.generation_provider,
            self.guardrail_provider,
            self.embedding_provider,
        }
        if "gemini" in providers and (
            self.gemini_api_key is None
            or not self.gemini_api_key.get_secret_value().strip()
        ):
            raise ValueError(
                "GEMINI_API_KEY is required when a Gemini provider is selected"
            )
        return self
