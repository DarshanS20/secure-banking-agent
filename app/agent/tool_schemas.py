"""Turn registered Python tools into the function schemas the model sees."""

from typing import Any

from app.tools.gateway import RegisteredTool
from app.tools.names import SEARCH_KNOWLEDGE_TOOL

# Arguments the server fills in; showing them only spends tokens and invites misuse.
_SERVER_CONTROLLED_ARGUMENTS = {SEARCH_KNOWLEDGE_TOOL: ("top_k",)}


def model_tool_schema(
    name: str, registration: RegisteredTool, *, hide_user_id: bool
) -> dict[str, Any]:
    """Convert one registered Python tool into a portable function schema."""
    parameters = (
        registration.args_schema.model_json_schema()
        if registration.args_schema is not None
        else {"type": "object", "properties": {}}
    )
    parameters.pop("title", None)
    if hide_user_id:
        _hide_argument(parameters, "user_id")
    for hidden in _SERVER_CONTROLLED_ARGUMENTS.get(name, ()):
        _hide_argument(parameters, hidden)
    if not parameters.get("required"):
        parameters.pop("required", None)
    return {
        "type": "function",
        "function": {
            "name": name,
            "description": registration.description or f"Run {name}.",
            "parameters": slim_schema(parameters),
        },
    }


def _hide_argument(parameters: dict[str, Any], argument: str) -> None:
    parameters.get("properties", {}).pop(argument, None)
    parameters["required"] = [
        field for field in parameters.get("required", []) if field != argument
    ]


def slim_schema(node):
    """Drop schema noise that costs tokens but tells the model nothing.

    Removes generated ``title`` text, ``default: null`` and the ``null`` branch of
    Optional unions. The gateway still validates calls against the full model.
    """
    if isinstance(node, list):
        return [slim_schema(item) for item in node]
    if not isinstance(node, dict):
        return node
    slim = {}
    for key, value in node.items():
        if key == "title" and isinstance(value, str):
            continue
        if key == "default" and value is None:
            continue
        if key in ("properties", "$defs") and isinstance(value, dict):
            slim[key] = {field: slim_schema(sub) for field, sub in value.items()}
        else:
            slim[key] = slim_schema(value)
    options = slim.get("anyOf")
    if isinstance(options, list):
        rest = [option for option in options if option != {"type": "null"}]
        if len(rest) == 1 and len(options) == 2:
            del slim["anyOf"]
            slim = {**rest[0], **slim}
    return slim
