from collections.abc import AsyncIterator, Callable
from contextlib import AbstractAsyncContextManager, asynccontextmanager

from fastapi import FastAPI
from pgvector.psycopg import register_vector
from psycopg_pool import ConnectionPool

from app.agent.service import AgentService
from app.agent.guardrail import ModelScopeGuard
from app.agent.service import AgentService
from app.agent.tool_index import ToolIndex
from app.config import AppSettings
from app.embeddings.factory import build_embeddings
from app.llm import ChatModelConfig, create_chat_model
from app.llm.routing import build_routing_models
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
                api_key = settings.openai_api_key.get_secret_value()
                model = create_chat_model(
                    ChatModelConfig(
                        provider=settings.generation_provider,
                        model=settings.generation_model,
                        api_key=api_key,
                        base_url=settings.openai_base_url,
                        temperature=0,
                        max_output_tokens=settings.generation_max_output_tokens,
                    )
                )
                if settings.model_routing_enabled:
                    model = build_routing_models(settings)
                guard_model = create_chat_model(
                    ChatModelConfig(
                        provider=settings.guardrail_provider,
                        model=settings.guardrail_model,
                        api_key=api_key,
                        base_url=settings.openai_base_url,
                        temperature=0,
                        max_output_tokens=settings.guardrail_max_output_tokens,
                        timeout_seconds=settings.guardrail_timeout_seconds,
                    )
                )
                exposure_options = {
                    "tool_exposure": settings.agent_tool_exposure,
                    "tool_retrieval_limit": settings.agent_tool_retrieval_limit,
                    "compact_context": settings.agent_compact_context,
                }
                if settings.agent_tool_exposure == "retrieve":
                    exposure_options["tool_index"] = ToolIndex(
                        build_embeddings(
                            provider=settings.embedding_provider,
                            model_name=settings.embedding_model,
                            dimensions=settings.embedding_dimensions,
                            openai_api_key=api_key,
                            openai_base_url=settings.openai_base_url,
                            embedding_batch_size=settings.embedding_batch_size,
                        )
                    )
                app.state.agent_service = AgentService(
                    model=model,
                    gateway=gateway,
                    scope_guard=ModelScopeGuard(guard_model),
                    max_model_calls=settings.agent_max_model_calls,
                    max_tool_calls=settings.agent_max_tool_calls,
                    max_bound_tools=settings.agent_bound_tool_limit,
                    retrieval_search_budget=settings.retrieval_search_budget,
                    payment_review_threshold=str(settings.payment_review_threshold_usd),
                    retrieve_first=settings.agent_retrieve_first,
                    **exposure_options,
                )
            else:
                app.state.agent_service = agent_service
            yield
        finally:
            service = getattr(app.state, "agent_service", None)
            if (
                agent_service is None
                and service is not None
                and hasattr(service, "store")
            ):
                service.store.close()
            pool.close()

    return lifespan
