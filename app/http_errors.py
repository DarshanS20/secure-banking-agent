from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse

from app.agent.service import AgentDependencyUnavailable


def register_chat_error_handlers(app: FastAPI) -> None:
    """Translate chat runtime outages into a stable API response."""
    app.add_exception_handler(
        AgentDependencyUnavailable,
        _handler(status.HTTP_503_SERVICE_UNAVAILABLE),
    )


def _handler(status_code: int):
    async def handle(_request: Request, exception: Exception) -> JSONResponse:
        return JSONResponse(
            status_code=status_code,
            content={"detail": "A required chat backend is unavailable"},
        )

    return handle
