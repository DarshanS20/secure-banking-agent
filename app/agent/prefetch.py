"""Deterministic knowledge lookup that runs before the first model decision."""

from langchain_core.messages import AIMessage, HumanMessage, ToolMessage

from app.latency import latency_span
from app.retrieval.budget import SearchBudget, current_search_budget
from app.tools.gateway import ToolGatewayError
from app.tools.results import ToolResult
from app.tools.names import SEARCH_KNOWLEDGE_TOOL

SEARCH_TOOL = SEARCH_KNOWLEDGE_TOOL
MAX_QUERY_CHARS = 2000
SHORT_REQUEST_CHARS = 40


def prefetch_query(messages) -> str | None:
    """The latest customer request; a short reply ("yes") borrows the one before it."""
    texts = [
        message.content.strip()
        for message in messages
        if isinstance(message, HumanMessage)
        and isinstance(message.content, str)
        and message.content.strip()
    ]
    if not texts:
        return None
    query = texts[-1]
    if len(query) < SHORT_REQUEST_CHARS and len(texts) > 1:
        query = f"{texts[-2]}\n{query}"
    return query[-MAX_QUERY_CHARS:]


def run_prefetch(gateway, context, state) -> tuple[dict, ToolResult, int] | None:
    """Search the knowledge base for the request; None means carry on without it.

    Returns the tool arguments, the result and the number of searches consumed.
    """
    if SEARCH_TOOL not in {name for name, _ in context.tool_catalog}:
        return None
    query = prefetch_query(state["messages"])
    if query is None:
        return None
    arguments = {"query": query, "top_k": context.top_k}
    budget = SearchBudget(
        max(0, context.retrieval_search_budget - state.get("retrieval_searches", 0))
    )
    token = current_search_budget.set(budget)
    try:
        with latency_span("agent.knowledge_prefetch"):
            result = gateway.execute(context.auth_context, SEARCH_TOOL, arguments)
    except (ToolGatewayError, PermissionError, ValueError):
        return None  # the agent can still search for itself
    finally:
        current_search_budget.reset(token)
    if not isinstance(result, ToolResult):
        result = ToolResult(content=str(result))
    return arguments, result, budget.used


class PrefetchKnowledgeNode:
    """Loop graph: put the search in the history as if the model had requested it."""

    def __init__(self, gateway) -> None:
        self._gateway = gateway

    def __call__(self, state, runtime):
        fetched = run_prefetch(self._gateway, runtime.context, state)
        if fetched is None:
            return {}
        arguments, result, searches = fetched
        call_id = "prefetch-knowledge"
        return {
            "messages": [
                AIMessage(
                    content="",
                    tool_calls=[{"name": SEARCH_TOOL, "args": arguments, "id": call_id}],
                ),
                ToolMessage(content=result.content, tool_call_id=call_id, name=SEARCH_TOOL),
            ],
            "sources": list(result.sources),
            "retrieval_searches": searches,
            "tool_calls": 1,
        }
