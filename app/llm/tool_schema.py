"""Provider-specific handling of tool schemas and tool-call arguments.

Each provider gets its own policy so OpenAI strict function calling and providers
without it (Ollama) can coexist. Adapters pick a policy by provider name; the
agent keeps building one provider-neutral schema.
"""

from __future__ import annotations

import copy
from typing import Any, Iterable

from langchain_core.messages import AIMessage


class ToolSchemaPolicy:
    """Default policy: send schemas and arguments through unchanged."""

    def prepare_tools(self, tools: list[dict[str, Any]]) -> list[dict[str, Any]]:
        return tools

    def normalize_response(self, message: AIMessage) -> AIMessage:
        return message


class OpenAIStrictToolSchema(ToolSchemaPolicy):
    """Constrain chosen tools' arguments with OpenAI ``strict`` function calling.

    Strict mode needs every property listed in ``required`` with optional ones
    nullable, and ``additionalProperties: false`` on each object. The model then
    sends ``null`` for what it leaves out, so those nulls are dropped again before
    the gateway validates the call (letting Pydantic defaults apply).
    """

    def __init__(self, strict_tools: Iterable[str] | None = None):
        """``strict_tools`` limits strict mode to those tools; ``None`` means every tool."""
        self._strict_tools = None if strict_tools is None else frozenset(strict_tools)

    def _is_strict(self, name: Any) -> bool:
        return self._strict_tools is None or name in self._strict_tools

    def prepare_tools(self, tools: list[dict[str, Any]]) -> list[dict[str, Any]]:
        prepared = []
        for tool in tools:
            function = tool.get("function") or {}
            if not self._is_strict(function.get("name")):
                prepared.append(tool)
                continue
            function = {
                **function,
                "parameters": _strictify(function.get("parameters") or {}),
                "strict": True,
            }
            prepared.append({**tool, "function": function})
        return prepared

    def normalize_response(self, message: AIMessage) -> AIMessage:
        calls = getattr(message, "tool_calls", None)
        if not calls:
            return message
        cleaned = [
            {**call, "args": _drop_nulls(call["args"])}
            if self._is_strict(call.get("name"))
            else call
            for call in calls
        ]
        return message.model_copy(update={"tool_calls": cleaned})


# Providers without strict function calling use the default policy.
_POLICIES: dict[str, ToolSchemaPolicy] = {
    "openai": OpenAIStrictToolSchema(),
    "ollama": ToolSchemaPolicy(),
}


def tool_schema_policy_for(provider: str) -> ToolSchemaPolicy:
    return _POLICIES.get(provider, ToolSchemaPolicy())


def _drop_nulls(value: Any) -> Any:
    if isinstance(value, dict):
        return {k: _drop_nulls(v) for k, v in value.items() if v is not None}
    if isinstance(value, list):
        return [_drop_nulls(v) for v in value]
    return value


def _strictify(schema: dict[str, Any]) -> dict[str, Any]:
    """Return a copy of ``schema`` in OpenAI strict form."""
    result = copy.deepcopy(schema)
    _strictify_node(result)
    return result


def _strictify_node(node: Any) -> None:
    if isinstance(node, list):
        for item in node:
            _strictify_node(item)
        return
    if not isinstance(node, dict):
        return
    for key in ("$defs", "definitions"):
        for sub in (node.get(key) or {}).values():
            _strictify_node(sub)
    for sub in (node.get("properties") or {}).values():
        _strictify_node(sub)
    _strictify_node(node.get("items"))
    _strictify_node(node.get("anyOf"))
    properties = node.get("properties")
    if node.get("type") == "object" and isinstance(properties, dict):
        required = set(node.get("required") or ())
        for name, sub in properties.items():
            if name not in required:
                properties[name] = _nullable(sub)
        node["required"] = list(properties)
        node["additionalProperties"] = False
    node.pop("default", None)


def _nullable(sub: dict[str, Any]) -> dict[str, Any]:
    if sub.get("type") == "null":
        return sub
    options = sub.get("anyOf")
    if isinstance(options, list):
        if any(option.get("type") == "null" for option in options):
            return sub
        return {**sub, "anyOf": [*options, {"type": "null"}]}
    description = sub.get("description")
    inner = {k: v for k, v in sub.items() if k != "description"}
    wrapped: dict[str, Any] = {"anyOf": [inner, {"type": "null"}]}
    if description:
        wrapped["description"] = description
    return wrapped
