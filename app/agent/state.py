import operator
from dataclasses import dataclass
from typing import Annotated, TypedDict

from langchain_core.messages import BaseMessage
from langgraph.graph.message import add_messages

from app.agent.selection import ToolSelectionEvent
from app.schemas.chat import ChatStatus
from app.schemas.retrieval import KnowledgeReference
from app.schemas.security import AuthContext


def _merge_sources(
    current: list[KnowledgeReference], new: list[KnowledgeReference]
) -> list[KnowledgeReference]:
    merged: list[KnowledgeReference] = []
    seen: set[str] = set()
    for source in [*current, *new]:
        identity = source.section_id or source.document_id
        if identity not in seen:
            merged.append(source)
            seen.add(identity)
    return merged


class AgentGraphState(TypedDict):
    """Values that change while one agent request is running."""

    messages: Annotated[list[BaseMessage], add_messages]
    sources: Annotated[list[KnowledgeReference], _merge_sources]
    retrieval_searches: Annotated[int, operator.add]
    status: ChatStatus
    model_calls: Annotated[int, operator.add]
    tool_calls: Annotated[int, operator.add]
    input_tokens: Annotated[int, operator.add]
    output_tokens: Annotated[int, operator.add]
    tool_errors: Annotated[int, operator.add]
    active_tool_names: tuple[str, ...]
    selection_history: Annotated[list[ToolSelectionEvent], operator.add]
    model_latency_seconds: Annotated[float, operator.add]
    payment_decisions: dict[str, bool]
    payment_arguments: dict[str, dict]
    last_model_latency_seconds: float
    model_route: dict | None
    routing_history: Annotated[list[dict], operator.add]
    model_retry: bool


@dataclass(frozen=True)
class AgentInvocationContext:
    """Trusted values that remain fixed for the complete request."""

    auth_context: AuthContext
    top_k: int
    request_id: str
    tool_catalog: tuple[tuple[str, str], ...]
    task_tool_limit: int
    retrieval_search_budget: int = 12
    payment_fingerprint: str | None = None
    tool_exposure: str = "select"  # select | all | retrieve
    tool_retrieval_limit: int = 12
    verified_customer: tuple[str, str] | None = None  # (user_id, name) verified earlier in this conversation
    # Evaluation only: a support agent may start a payment that the customer then confirms in chat.
    staff_initiated_payments: bool = False


def create_graph_input(messages: list[BaseMessage]) -> AgentGraphState:
    """Create the initial state passed to the first graph node."""
    return {
        "messages": messages,
        "payment_decisions": {},
        "payment_arguments": {},
        "sources": [],
        "retrieval_searches": 0,
        "status": ChatStatus.COMPLETED,
        "model_calls": 0,
        "tool_calls": 0,
        "input_tokens": 0,
        "output_tokens": 0,
        "tool_errors": 0,
        "active_tool_names": (),
        "selection_history": [],
        "model_latency_seconds": 0.0,
        "last_model_latency_seconds": 0.0,
        "model_route": None,
        "routing_history": [],
        "model_retry": False,
    }
