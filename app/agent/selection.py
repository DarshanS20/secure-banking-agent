"""Internal control schema and trace records for model-driven tool activation."""

from collections.abc import Sequence
from typing import Any

from pydantic import BaseModel, ConfigDict, Field

SELECT_TOOLS = "select_tools"
MAX_VISIBLE_TOOLS = 8


class ToolSelectionArguments(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    tool_names: list[str] = Field(max_length=MAX_VISIBLE_TOOLS - 1)


class ToolSelectionEvent(BaseModel):
    tool_call_id: str
    requested_arguments: Any
    active_tool_names: list[str]
    error: str | None = None
    latency_seconds: float
    model_call: int
    model_latency_seconds: float
    input_tokens: int
    output_tokens: int


def selection_schema(task_limit: int, catalog_names: Sequence[str] | None = None) -> dict[str, Any]:
    parameters = ToolSelectionArguments.model_json_schema()
    parameters.pop("title", None)
    parameters["properties"]["tool_names"].update(maxItems=task_limit, uniqueItems=True)
    if catalog_names:  # closed list: the model is shown only names that really exist
        parameters["properties"]["tool_names"]["items"] = {
            "type": "string", "enum": sorted(set(catalog_names)),
        }
    return {
        "type": "function",
        "function": {
            "name": SELECT_TOOLS,
            "description": (
                "Replace the active task tools with zero through "
                f"{task_limit} distinct names from the authorized catalog. "
                "Call this tool alone, then use the activated tools on a later turn."
            ),
            "parameters": parameters,
        },
    }
