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
    knowledge_table: str = Field(
        default="knowledge_documents", min_length=1
    )
    llamaindex_table: str = ""
    retrieval_search_budget: int = Field(default=12, ge=1, le=64)
    embedding_provider: Literal["openai"] = "openai"
    embedding_model: str = "text-embedding-3-small"
    embedding_dimensions: int = Field(default=1024, ge=64, le=4096)
    embedding_batch_size: int = Field(default=8, ge=1, le=128)

    hybrid_candidate_pool_size: int = Field(default=100, ge=5, le=500)
    hybrid_rrf_k: int = Field(default=60, ge=1, le=1000)
    hybrid_dense_weight: float = Field(default=0.95, gt=0, lt=1)

    generation_provider: Literal["openai"] = "openai"
    generation_model: str = "gpt-5.4-nano"
    generation_max_output_tokens: int = Field(default=4096, ge=1, le=4096)
    model_routing_enabled: bool = False
    routing_cheap_model: str = "gpt-5.4-nano"
    routing_pro_model: str = "gpt-4.1"
    routing_classifier_model: str = "gpt-4.1-nano"
    reranker_enabled: bool = True
    reranker_openai_model: str = "gpt-5.4-nano"
    reranker_candidate_count: int = Field(default=40, ge=5, le=100)
    query_planner_enabled: bool = True
    query_planner_model: str = "gpt-5.4-nano"
    query_planner_max_queries: int = Field(default=4, ge=1, le=8)
    guardrail_provider: Literal["openai"] = "openai"
    guardrail_model: str = "gpt-4.1-nano"
    guardrail_max_output_tokens: int = Field(default=96, ge=32, le=256)
    guardrail_timeout_seconds: float = Field(default=10, ge=0.1, le=60)
    agent_max_model_calls: int = Field(default=8, ge=1, le=32)
    agent_max_tool_calls: int = Field(default=12, ge=1, le=64)
    agent_bound_tool_limit: int = Field(default=8, ge=1, le=8)
    # select: original select_tools protocol; all: bind every authorized tool (no select turn);
    # retrieve: bind the tools most relevant to the conversation (no select turn)
    agent_tool_exposure: Literal["select", "all", "retrieve"] = "select"
    agent_tool_retrieval_limit: int = Field(default=12, ge=3, le=52)
    # search the knowledge base for the request before the first model decision
    agent_retrieve_first: bool = False
    # loop only: stub out all but the latest knowledge-search results in the prompt
    agent_compact_context: bool = False
    payment_review_threshold_usd: float = Field(default=1000, ge=0, allow_inf_nan=False)
    latency_tracing_enabled: bool = True
    jwt_secret: SecretStr = Field(min_length=32)
    jwt_access_token_minutes: int = Field(default=60, ge=1, le=1440)
    openai_api_key: SecretStr | None = None
    # OpenAI-compatible endpoint, e.g. Microsoft Foundry: https://<resource>.openai.azure.com/openai/v1/
    # Model names then mean Foundry deployment names. Unset uses api.openai.com.
    openai_base_url: str | None = None
    # Optional Azure Blob Storage source for ingestion; unset reads the local documents directory.
    azure_storage_connection_string: SecretStr | None = None
    knowledge_blob_container: str = "knowledge-documents"
    knowledge_blob_prefix: str = ""

    @model_validator(mode="after")
    def validate_model_providers(self):
        if (
            self.openai_api_key is None
            or not self.openai_api_key.get_secret_value().strip()
        ):
            raise ValueError("OPENAI_API_KEY is required")
        return self
