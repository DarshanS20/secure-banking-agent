from collections.abc import Callable
from pathlib import Path
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.agent.service import AgentService
from app.authentication import (
    get_auth_context,
    get_authorization_repository,
    get_chat_auth_context,
    get_settings,
    login_with_password,
)
from app.bootstrap import create_lifespan
from app.config import AppSettings
from app.http_errors import register_chat_error_handlers
from app.latency import LatencyMiddleware, RequestTrace, log_latency_trace
from app.repositories.authorization import AuthorizationRepository
from app.schemas.authentication import LoginRequest, LoginResponse
from app.schemas.chat import ApprovalDecision, ChatRequest, ChatResponse
from app.schemas.security import AuthContext
from app.schemas.session import SessionResponse

_WEB_DIRECTORY = Path(__file__).resolve().parent / "web"


def create_app(
    settings: AppSettings | None = None,
    *,
    agent_service: AgentService | None = None,
    authorization_repository: AuthorizationRepository | None = None,
    latency_consumer: Callable[[RequestTrace], None] | None = None,
) -> FastAPI:
    """Create the API, optionally injecting a service for isolated tests."""
    resolved_settings = settings or AppSettings()
    resolved_consumer = latency_consumer
    if resolved_consumer is None and resolved_settings.latency_tracing_enabled:
        resolved_consumer = log_latency_trace

    app = FastAPI(
        title="Agentic RAG Banking API",
        version="0.2.0",
        lifespan=create_lifespan(
            resolved_settings,
            agent_service=agent_service,
            authorization_repository=authorization_repository,
        ),
    )
    register_chat_error_handlers(app)
    app.add_middleware(LatencyMiddleware, consumer=resolved_consumer)

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.get("/auth/session", response_model=SessionResponse)
    def session(
        auth_context: Annotated[AuthContext, Depends(get_auth_context)],
    ) -> SessionResponse:
        return SessionResponse(
            principal_id=auth_context.principal_id,
            roles=tuple(sorted(auth_context.roles)),
        )

    @app.post("/auth/login", response_model=LoginResponse)
    def login(
        request_body: LoginRequest,
        app_settings: Annotated[AppSettings, Depends(get_settings)],
        repository: Annotated[
            AuthorizationRepository,
            Depends(get_authorization_repository),
        ],
    ) -> LoginResponse:
        return login_with_password(request_body, app_settings, repository)

    @app.post("/chat", response_model=ChatResponse)
    def chat(
        request_body: ChatRequest,
        auth_context: Annotated[AuthContext, Depends(get_chat_auth_context)],
    ) -> ChatResponse:
        service: AgentService = app.state.agent_service
        return service.run(request_body, auth_context).response

    @app.get("/payments", response_model=list[ChatResponse])
    def customer_payments(
        auth_context: Annotated[AuthContext, Depends(get_auth_context)],
    ):
        return app.state.agent_service.payment_runs.list_requests(auth_context)

    @app.get("/payments/reviews", response_model=list[ChatResponse])
    def payment_reviews(
        auth_context: Annotated[AuthContext, Depends(get_auth_context)],
    ):
        return app.state.agent_service.payment_runs.list_requests(
            auth_context, review=True
        )

    @app.get("/payments/{run_id}", response_model=ChatResponse)
    def payment_status(
        run_id: str, auth_context: Annotated[AuthContext, Depends(get_auth_context)]
    ):
        return app.state.agent_service.payment_runs.status(run_id, auth_context)

    @app.post("/payments/{run_id}/decision", response_model=ChatResponse)
    def payment_decision(
        run_id: str,
        decision: ApprovalDecision,
        auth_context: Annotated[AuthContext, Depends(get_auth_context)],
        repository: Annotated[
            AuthorizationRepository, Depends(get_authorization_repository)
        ],
    ):
        return app.state.agent_service.payment_runs.decide(
            run_id, decision, auth_context, repository.resolve_principal
        )

    app.mount(
        "/assets",
        StaticFiles(directory=_WEB_DIRECTORY),
        name="web-assets",
    )

    @app.get("/", include_in_schema=False)
    def web_client() -> FileResponse:
        return FileResponse(_WEB_DIRECTORY / "index.html")

    @app.get("/architecture", include_in_schema=False)
    def architecture_explorer() -> FileResponse:
        return FileResponse(_WEB_DIRECTORY / "architecture.html")

    return app
