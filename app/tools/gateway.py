from collections.abc import Callable, Mapping
from dataclasses import dataclass
from inspect import signature
from typing import Any

from pydantic import BaseModel, ValidationError

from app.latency import latency_span
from app.schemas.security import AuthContext, ToolAccessScope

ToolHandler = Callable[..., Any]
ArgumentNormalizer = Callable[
    ["ToolExecutionContext", Mapping[str, Any]],
    Mapping[str, Any],
]


class ToolGatewayError(RuntimeError):
    """Base class for failures at the authorized execution boundary."""


class ToolNotRegistered(ToolGatewayError):
    pass


class ToolAccessDenied(ToolGatewayError):
    pass


class ToolArgumentsInvalid(ToolGatewayError):
    def __init__(self, message: str = "", hint: str | None = None) -> None:
        super().__init__(message)
        self.hint = hint  # safe, corrective text shown to the model


@dataclass(frozen=True)
class RegisteredTool:
    handler: ToolHandler
    description: str = ""
    args_schema: type[BaseModel] | None = None
    normalize_arguments: ArgumentNormalizer | None = None


@dataclass(frozen=True)
class ToolExecutionContext:
    """Trusted authorization injected into a registered tool handler."""

    auth_context: AuthContext
    access_scope: ToolAccessScope
    verified_user_id: str | None = None  # customer verified earlier in this conversation


class ToolExecutionGateway:
    """Validate, authorize, and execute explicitly registered tools."""

    def __init__(self, tools: Mapping[str, RegisteredTool]) -> None:
        self._tools = dict(tools)

    def prepare(
        self,
        auth_context: AuthContext,
        tool_name: str,
        arguments: Mapping[str, Any],
        verified_user_id: str | None = None,
    ) -> dict[str, Any]:
        """Authorize and normalize a call without executing its handler."""
        with latency_span("tool.gateway_validation", tool_name=tool_name):
            registration = self._tools.get(tool_name)
            if registration is None:
                raise ToolNotRegistered(f"Tool is not registered: {tool_name}")

            access_scope = auth_context.scope_for_tool(tool_name)
            if access_scope is None:
                raise ToolAccessDenied(f"Tool access denied: {tool_name}")

            execution_context = ToolExecutionContext(
                auth_context=auth_context,
                access_scope=access_scope,
                verified_user_id=verified_user_id,
            )
            if (
                execution_context.access_scope is ToolAccessScope.OWN
                and auth_context.banking_user_id is None
            ):
                raise ToolAccessDenied(
                    f"Tool requires a banking user link: {tool_name}"
                )
            if "execution_context" in arguments:
                raise ToolArgumentsInvalid(
                    "execution_context is reserved by the gateway"
                )

            candidate_arguments: Mapping[str, Any] = arguments
            if registration.normalize_arguments is not None:
                with latency_span("tool.ownership_validation", tool_name=tool_name):
                    candidate_arguments = registration.normalize_arguments(
                        execution_context,
                        arguments,
                    )

            normalized_arguments: dict[str, Any]
            if registration.args_schema is None:
                normalized_arguments = dict(candidate_arguments)
            else:
                try:
                    validated = registration.args_schema.model_validate(
                        candidate_arguments
                    )
                except ValidationError as exc:
                    raise ToolArgumentsInvalid(
                        f"Invalid arguments for {tool_name}"
                    ) from exc
                normalized_arguments = validated.model_dump(mode="python")

            try:
                signature(registration.handler).bind(
                    execution_context=execution_context,
                    **normalized_arguments,
                )
            except TypeError as exc:
                raise ToolArgumentsInvalid(
                    f"Invalid arguments for {tool_name}"
                ) from exc

        return normalized_arguments

    def execute(
        self,
        auth_context: AuthContext,
        tool_name: str,
        arguments: Mapping[str, Any],
        verified_user_id: str | None = None,
    ) -> Any:
        normalized_arguments = self.prepare(
            auth_context, tool_name, arguments, verified_user_id
        )
        return self._tools[tool_name].handler(
            execution_context=ToolExecutionContext(
                auth_context=auth_context,
                access_scope=auth_context.scope_for_tool(tool_name),
                verified_user_id=verified_user_id,
            ),
            **normalized_arguments,
        )

    def authorized_registrations(
        self, auth_context: AuthContext
    ) -> dict[str, RegisteredTool]:
        """Return registered tools granted in the trusted auth context."""
        return {
            name: registration
            for name, registration in self._tools.items()
            if name in auth_context.tool_scopes
        }

    def registration(self, tool_name: str) -> RegisteredTool | None:
        return self._tools.get(tool_name)
