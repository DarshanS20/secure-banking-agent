"""Stable model errors shared by every provider adapter."""

from __future__ import annotations

from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from app.llm.base import ModelResult


class ModelBackendError(RuntimeError):
    pass


class ModelUnavailable(ModelBackendError):
    pass


class ModelRateLimited(ModelBackendError):
    pass


class ModelAuthenticationFailed(ModelBackendError):
    pass


class ModelInvalidRequest(ModelBackendError):
    pass


class ModelResponseInvalid(ModelBackendError):
    def __init__(self, message: str, *, response: ModelResult | None = None):
        super().__init__(message)
        self.response = response


class ModelSafetyBlocked(ModelBackendError):
    pass


def normalize_provider_error(exc: Exception) -> ModelBackendError:
    """Translate optional provider SDK errors without importing those SDKs."""
    if isinstance(exc, ModelBackendError):
        return exc
    code = getattr(exc, "code", None) or getattr(exc, "status_code", None)
    name = type(exc).__name__.lower()
    message = str(exc).lower()
    if code == 429 or "resource_exhausted" in message or "rate limit" in message:
        return ModelRateLimited("model provider rate limit exceeded")
    if code in {401, 403} or "api key" in message or "unauthenticated" in message:
        return ModelAuthenticationFailed("model provider authentication failed")
    if code == 400 or "invalidargument" in name or "invalid_argument" in message:
        return ModelInvalidRequest("model provider rejected the request")
    return ModelUnavailable(f"model provider unavailable: {type(exc).__name__}")
