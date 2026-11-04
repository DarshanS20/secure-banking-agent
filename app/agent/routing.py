"""Small routing decision made after every model response."""

from typing import Literal

from langchain_core.messages import AIMessage
from langgraph.graph import END

from app.agent.state import AgentGraphState
from app.agent.tool_node import requested_calls
from app.schemas.chat import ChatStatus


class ModelResponseRouter:
    """Choose `END`, tool execution, or the tool-limit response."""

    def __init__(self, max_tool_calls: int) -> None:
        self._max_tool_calls = max_tool_calls

    def __call__(
        self, state: AgentGraphState
    ) -> Literal["execute_tools", "tool_limit", "call_model", "__end__"]:
        """Inspect only the latest model response; this function executes nothing."""
        if state["status"] is ChatStatus.UNABLE:
            return END
        if state.get("model_retry"):
            return "call_model"

        response = state["messages"][-1]
        if not isinstance(response, AIMessage) or not requested_calls(response):
            return END

        requested_total = state["tool_calls"] + len(requested_calls(response))
        if requested_total > self._max_tool_calls:
            return "tool_limit"
        return "execute_tools"
