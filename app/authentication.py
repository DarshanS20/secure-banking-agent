from datetime import UTC, datetime, timedelta
from typing import Annotated, Any

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError
from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import ValidationError

from app.config import AppSettings
from app.latency import latency_span
from app.repositories.authorization import AuthorizationRepository
from app.schemas.authentication import LoginRequest, LoginResponse
from app.schemas.security import AuthContext

_bearer = HTTPBearer(auto_error=False)
_password_hasher = PasswordHasher()
_dummy_password_hash = _password_hasher.hash("not-a-real-account-password")
_guest_subject = "anonymous-guest"


def get_settings(request: Request) -> AppSettings:
    return request.app.state.settings


def get_authorization_repository(request: Request) -> AuthorizationRepository:
    return request.app.state.authorization_repository


def get_auth_context(
    credentials: Annotated[
        HTTPAuthorizationCredentials | None,
        Depends(_bearer),
    ],
    settings: Annotated[AppSettings, Depends(get_settings)],
    authorization_repository: Annotated[
        AuthorizationRepository,
        Depends(get_authorization_repository),
    ],
) -> AuthContext:
    """Verify bearer identity, then resolve authorization exclusively from SQL."""
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise _unauthorized("Missing bearer token")

    return _resolve_bearer_context(credentials, settings, authorization_repository)


def get_chat_auth_context(
    credentials: Annotated[
        HTTPAuthorizationCredentials | None,
        Depends(_bearer),
    ],
    settings: Annotated[AppSettings, Depends(get_settings)],
    authorization_repository: Annotated[
        AuthorizationRepository,
        Depends(get_authorization_repository),
    ],
) -> AuthContext:
    """Resolve an authenticated caller or the least-privileged guest principal."""
    if credentials is not None:
        if credentials.scheme.lower() != "bearer":
            raise _unauthorized("Invalid bearer token")
        return _resolve_bearer_context(credentials, settings, authorization_repository)

    guest = authorization_repository.resolve_principal(_guest_subject)
    if guest is None or guest.roles != frozenset({"guest"}):
        raise _unauthorized("Guest access is unavailable")
    return guest


def login_with_password(
    request: LoginRequest,
    settings: AppSettings,
    authorization_repository: AuthorizationRepository,
) -> LoginResponse:
    """Authenticate one local-demo credential and issue a short-lived JWT."""
    credential = authorization_repository.resolve_login(request.username)
    candidate_hash = (
        credential.password_hash if credential is not None else _dummy_password_hash
    )
    try:
        password_matches = _password_hasher.verify(candidate_hash, request.password)
    except (VerificationError, InvalidHashError):
        password_matches = False
    if credential is None or not password_matches:
        raise _unauthorized("Invalid username or password")

    now = datetime.now(UTC)
    lifetime = timedelta(minutes=settings.jwt_access_token_minutes)
    token = jwt.encode(
        {
            "sub": credential.external_subject,
            "iat": now,
            "exp": now + lifetime,
        },
        settings.jwt_secret.get_secret_value(),
        algorithm="HS256",
    )
    return LoginResponse(
        access_token=token,
        expires_in=int(lifetime.total_seconds()),
    )


def _resolve_bearer_context(
    credentials: HTTPAuthorizationCredentials,
    settings: AppSettings,
    authorization_repository: AuthorizationRepository,
) -> AuthContext:

    try:
        with latency_span("auth.jwt"):
            claims: dict[str, Any] = jwt.decode(
                credentials.credentials,
                settings.jwt_secret.get_secret_value(),
                algorithms=["HS256"],
                options={"require": ["sub", "iat", "exp"]},
            )
        subject = claims["sub"]
        if not isinstance(subject, str) or not subject:
            raise ValueError("sub must be a non-empty string")
        auth_context = authorization_repository.resolve_principal(subject)
        if auth_context is None:
            raise ValueError("principal is not active or provisioned")
        if "customer" in auth_context.roles and auth_context.banking_user_id is None:
            raise ValueError("customer principal requires a banking user link")
        return auth_context
    except (jwt.PyJWTError, KeyError, TypeError, ValueError, ValidationError) as exc:
        raise _unauthorized("Invalid bearer token") from exc


def _unauthorized(detail: str) -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=detail,
        headers={"WWW-Authenticate": "Bearer"},
    )
