from collections.abc import AsyncIterator, Callable
from contextlib import AbstractAsyncContextManager, asynccontextmanager

from fastapi import FastAPI
from pgvector.psycopg import register_vector
from psycopg_pool import ConnectionPool

from app.agent.guardrail import ModelScopeGuard
from app.agent.service import AgentService
from app.config import AppSettings
from app.llm import ChatModelConfig, create_chat_model
from app.repositories.authorization import (
    AuthorizationRepository,
    SqlAuthorizationRepository,
)
from app.retrieval.chain import build_authorized_retrieval_chain
from app.retrieval.runtime import build_knowledge_service
from app.tools.tau import build_tau_tool_gateway, load_tau_banking_runtime


def create_lifespan(
    settings: AppSettings,
    *,
    agent_service: AgentService | None = None,
    authorization_repository: AuthorizationRepository | None = None,
) -> Callable[[FastAPI], AbstractAsyncContextManager[None]]:
    """Build the FastAPI lifespan and application dependencies."""

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncIterator[None]:
        app.state.settings = settings
        if authorization_repository is not None and agent_service is not None:
            app.state.agent_service = agent_service
            app.state.authorization_repository = authorization_repository
            yield
            return

        pool = ConnectionPool(
            conninfo=settings.database_url,
            configure=register_vector,
            open=False,
        )
        pool.open()
        pool.wait()
        try:
            app.state.authorization_repository = (
                authorization_repository or SqlAuthorizationRepository(pool)
            )
            if agent_service is None:
                knowledge_service = build_knowledge_service(pool, settings)
                retrieval_chain = build_authorized_retrieval_chain(knowledge_service)
                tau_runtime = load_tau_banking_runtime()
                gateway = build_tau_tool_gateway(
                    tau_runtime,
                    retrieval_chain,
                )
                gemini_key = (
                    settings.gemini_api_key.get_secret_value()
                    if settings.gemini_api_key is not None
                    else None
                )
                model = create_chat_model(
                    ChatModelConfig(
                        provider=settings.generation_provider,
                        model=settings.generation_model,
                        api_key=gemini_key,
                        base_url=settings.ollama_base_url,
                        temperature=0,
                        context_window=settings.generation_context_window,
                        max_output_tokens=settings.generation_max_output_tokens,
                        timeout_seconds=(
                            settings.gemini_timeout_seconds
                            if settings.generation_provider == "gemini"
                            else 600
                        ),
                        max_retries=settings.gemini_max_retries,
                    )
                )
                guard_model = create_chat_model(
                    ChatModelConfig(
                        provider=settings.guardrail_provider,
                        model=settings.guardrail_model,
                        api_key=gemini_key,
                        base_url=settings.ollama_base_url,
                        temperature=0,
                        context_window=settings.guardrail_context_window,
                        max_output_tokens=settings.guardrail_max_output_tokens,
                        timeout_seconds=(
                            settings.gemini_timeout_seconds
                            if settings.guardrail_provider == "gemini"
                            else settings.guardrail_timeout_seconds
                        ),
                        max_retries=settings.gemini_max_retries,
                        reasoning=False,
                    )
                )
                app.state.agent_service = AgentService(
                    model=model,
                    gateway=gateway,
                    scope_guard=ModelScopeGuard(guard_model),
                    max_model_calls=settings.agent_max_model_calls,
                    max_tool_calls=settings.agent_max_tool_calls,
                    max_bound_tools=settings.agent_bound_tool_limit,
                    payment_review_threshold=str(settings.payment_review_threshold_usd),
                )
            else:
                app.state.agent_service = agent_service
            yield
        finally:
            pool.close()

    return lifespan
