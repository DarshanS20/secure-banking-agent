"""Execute selected task tools and the internal selection control."""

import json
import logging
from time import perf_counter
from typing import Any

from langchain_core.messages import AIMessage, ToolMessage
from langgraph.runtime import Runtime
from pydantic import ValidationError

from app.agent.identity import VERIFICATION_TOOL, verified_customer_from
from app.agent.selection import SELECT_TOOLS, ToolSelectionArguments, ToolSelectionEvent
from app.agent.state import AgentGraphState, AgentInvocationContext
from app.latency import latency_span
from app.schemas.chat import ChatStatus
from app.schemas.retrieval import KnowledgeReference
from app.tools.gateway import ToolArgumentsInvalid, ToolExecutionGateway, ToolGatewayError
from app.tools.results import ToolResult
from app.retrieval.budget import SearchBudget, current_search_budget
from app.tools.names import SEARCH_KNOWLEDGE_TOOL

logger = logging.getLogger(__name__)


def argument_feedback(tool_name: str, error: ToolArgumentsInvalid) -> str:
    """Tell the model which arguments were rejected so it can correct the call.

    Only field paths and the schema's own messages are returned (never the values the
    model sent), so this cannot leak customer data. Authorization failures keep the
    generic message.
    """
    if error.hint:
        return f"Invalid arguments for {tool_name}: {error.hint}"
    cause = error.__cause__
    problems = []
    if isinstance(cause, ValidationError):
        for item in cause.errors(include_input=False, include_url=False, include_context=False)[:6]:
            field = ".".join(str(part) for part in item["loc"]) or "arguments"
            problems.append(f"{field}: {item['msg']}")
    detail = "; ".join(problems) if problems else "the arguments do not match the tool schema"
    return (
        f"Invalid arguments for {tool_name}: {detail}. "
        "Correct the call and try again using only the documented fields."
    )


class SelectionError(ValueError):
    """Safe corrective feedback for the model's selection protocol."""


def requested_calls(response: AIMessage) -> list[dict[str, Any]]:
    """Include malformed calls so they receive feedback and consume budget."""
    return [
        *response.tool_calls,
        *(
            {
                "name": call.get("name") or "invalid_tool",
                "id": call.get("id") or f"invalid-{index}",
                "args": call.get("args"),
                "invalid": True,
            }
            for index, call in enumerate(response.invalid_tool_calls)
        ),
    ]


def selection_event(call, state, active_names, error, latency) -> ToolSelectionEvent:
    response = state["messages"][-1]
    usage = response.usage_metadata or {}
    return ToolSelectionEvent(
        tool_call_id=call["id"],
        requested_arguments=call["args"],
        active_tool_names=list(active_names),
        error=error,
        latency_seconds=latency,
        model_call=state["model_calls"],
        model_latency_seconds=state["last_model_latency_seconds"],
        input_tokens=int(usage.get("input_tokens", 0)),
        output_tokens=int(usage.get("output_tokens", 0)),
    )


class ExecuteToolsNode:
    def __init__(self, gateway: ToolExecutionGateway) -> None:
        self._gateway = gateway

    def __call__(
        self, state: AgentGraphState, runtime: Runtime[AgentInvocationContext]
    ) -> dict[str, Any]:
        model_response = state["messages"][-1]
        assert isinstance(model_response, AIMessage)
        tool_messages: list[ToolMessage] = []
        citations: list[KnowledgeReference] = []
        retrieval_budget = SearchBudget(max(
            0, runtime.context.retrieval_search_budget - state.get("retrieval_searches", 0)
        ))
        error_count = 0
        active_names = state["active_tool_names"]
        verified = verified_customer_from(state["messages"])
        verified_user_id = (
            verified.user_id
            if verified
            else runtime.context.verified_customer[0]
            if runtime.context.verified_customer
            else None
        )
        selection_history = []
        earlier_searches = _earlier_search_queries(state["messages"], model_response)
        calls = requested_calls(model_response)
        mixed_selection = len(calls) != 1 and any(
            call["name"] == SELECT_TOOLS for call in calls
        )

        for call in calls:
            with latency_span(
                "agent.select_tools" if call["name"] == SELECT_TOOLS else "agent.tool",
                tool_name=call["name"],
                model_call=state["model_calls"],
            ) as call_span:
                started_at = perf_counter()
                error = None
                try:
                    if mixed_selection:
                        raise SelectionError(
                            "select_tools must be called alone. The entire batch was "
                            "rejected without execution or selection changes. Retry "
                            "with one select_tools call, then execute on a later turn."
                        )
                    if call.get("invalid"):
                        raise SelectionError(
                            "Invalid tool arguments. Retry with a valid JSON object "
                            "matching the bound tool schema."
                        )
                    if call["name"] == SELECT_TOOLS:
                        active_names = self._select(call, runtime.context)
                        content = json.dumps({"active_tool_names": active_names})
                    else:
                        if call["name"] not in active_names:
                            raise SelectionError(
                                "This task tool is not active. Call select_tools alone "
                                "with needed names from the authorized catalog first."
                                if runtime.context.tool_exposure == "select"
                                else "This tool is not available. Call only tools listed "
                                "in the function schemas of this request."
                            )
                        from app.agent.approval import PAYMENT_TOOLS

                        if call["name"] in PAYMENT_TOOLS and not state.get(
                            "payment_decisions", {}
                        ).get(call["id"], False):
                            raise SelectionError(
                                "Payment rejected. Do not retry it without a new customer request."
                            )
                        if call["name"] in PAYMENT_TOOLS:
                            prepared = self._gateway.prepare(
                                runtime.context.auth_context, call["name"], call["args"],
                                verified_user_id,
                            )
                            if prepared != state["payment_arguments"].get(call["id"]):
                                raise SelectionError(
                                    "Payment details changed. Request confirmation again."
                                )
                        if call["name"] == SEARCH_KNOWLEDGE_TOOL:
                            query_key = _query_key(call["args"].get("query"))
                            if query_key in earlier_searches:
                                raise SelectionError(
                                    "This exact search was already run; its results are earlier in the "
                                    "conversation. Use them, or search for something different."
                                )
                            earlier_searches.add(query_key)
                        budget_token = current_search_budget.set(retrieval_budget)
                        try:
                            result = self._run_one(call, runtime.context, verified_user_id)
                        finally:
                            current_search_budget.reset(budget_token)
                        if call_span is not None:
                            call_span.set_attribute("tool.executed", True)
                            call_span.set_attribute(
                                "tool.result_error",
                                result.content.lstrip().startswith("Error:"),
                            )
                        citations.extend(result.sources)
                        content = result.content
                        self._log_success(call["name"], result, runtime.context)
                        if call["name"] == VERIFICATION_TOOL and not result.content.lstrip().lower().startswith("error"):
                            verified_user_id = call["args"].get("user_id") or verified_user_id
                except (ToolGatewayError, ValueError) as exc:
                    error_count += 1
                    content = (
                        str(exc)
                        if isinstance(exc, SelectionError)
                        else argument_feedback(call["name"], exc)
                        if isinstance(exc, ToolArgumentsInvalid)
                        else self._safe_error(call["name"], exc, runtime.context)
                    )
                    error = content
                    if call_span is not None:
                        call_span.status = "error"
                        call_span.error_type = type(exc).__name__

                if call_span is not None:
                    call_span.set_attribute("active_tool_count", len(active_names))
                    if call["name"] == SELECT_TOOLS:
                        call_span.set_attribute("active_tool_names", list(active_names))
                if call["name"] == SELECT_TOOLS:
                    event = selection_event(
                        call, state, active_names, error, perf_counter() - started_at
                    )
                    selection_history.append(event)
                    logger.info(
                        "agent_tool_selection request_id=%s event=%s",
                        runtime.context.request_id,
                        event.model_dump_json(exclude={"requested_arguments"}),
                    )
                tool_messages.append(
                    ToolMessage(
                        content=content,
                        tool_call_id=call["id"],
                        name=call["name"],
                        status="error" if error else "success",
                    )
                )

        return {
            "messages": tool_messages,
            "sources": citations,
            "retrieval_searches": retrieval_budget.used,
            "tool_calls": len(calls),
            "tool_errors": error_count,
            "active_tool_names": active_names,
            "selection_history": selection_history,
        }

    def _select(
        self, call: dict[str, Any], context: AgentInvocationContext
    ) -> tuple[str, ...]:
        try:
            selection = ToolSelectionArguments.model_validate(call["args"])
        except ValidationError as exc:
            raise SelectionError(
                "select_tools requires only tool_names: a JSON list of distinct "
                f"authorized task names, with at most {context.task_tool_limit} items."
            ) from exc
        names = selection.tool_names
        if len(names) > context.task_tool_limit or len(set(names)) != len(names):
            raise SelectionError(
                f"Select zero through {context.task_tool_limit} distinct task names; "
                "duplicates and oversized selections are rejected."
            )
        catalog_names = {name for name, _ in context.tool_catalog}
        if any(
            name not in catalog_names
            or self._gateway.registration(name) is None
            or context.auth_context.scope_for_tool(name) is None
            for name in names
        ):
            raise SelectionError(
                "Selection rejected: use only task names in the authorized catalog. "
                "Unknown or unauthorized names cannot be activated."
            )
        return tuple(names)

    def _run_one(
        self,
        call: dict[str, Any],
        context: AgentInvocationContext,
        verified_user_id: str | None = None,
    ) -> ToolResult:
        arguments = dict(call["args"])
        if call["name"] == SEARCH_KNOWLEDGE_TOOL:
            # The server decides how many results a search returns; the model asked for 3-5,
            # which cut off most of the relevant documents.
            arguments["top_k"] = context.top_k
        result = self._gateway.execute(
            context.auth_context,
            call["name"],
            arguments,
            verified_user_id,
        )
        return (
            result
            if isinstance(result, ToolResult)
            else ToolResult(content=str(result))
        )

    @staticmethod
    def _safe_error(
        tool_name: str, error: Exception, context: AgentInvocationContext
    ) -> str:
        logger.warning(
            "agent_tool_failed request_id=%s tool=%s error=%s",
            context.request_id,
            tool_name,
            type(error).__name__,
        )
        return (
            "The requested banking information is unavailable or not authorized. "
            "Do not infer or invent the missing data."
        )

    @staticmethod
    def _log_success(
        tool_name: str, result: ToolResult, context: AgentInvocationContext
    ) -> None:
        logger.info(
            "agent_tool_executed request_id=%s principal=%s tool=%s sources=%s",
            context.request_id,
            context.auth_context.principal_id,
            tool_name,
            [source.document_id for source in result.sources],
        )


def tool_limit_response(state: AgentGraphState) -> dict[str, Any]:
    """Skip an over-limit batch without executing it or changing selection."""
    model_response = state["messages"][-1]
    assert isinstance(model_response, AIMessage)
    calls = requested_calls(model_response)
    error = "Tool call skipped because the safe tool limit was reached."
    skipped_calls = [
        ToolMessage(
            content=error,
            tool_call_id=call["id"],
            name=call["name"],
            status="error",
        )
        for call in calls
    ]
    return {
        "messages": [
            *skipped_calls,
            AIMessage(
                content=(
                    "I could not complete this request within the safe tool limit. "
                    "Please try a narrower request or ask for a human agent."
                )
            ),
        ],
        "status": ChatStatus.UNABLE,
        "selection_history": [
            selection_event(call, state, state["active_tool_names"], error, 0.0)
            for call in calls
            if call["name"] == SELECT_TOOLS
        ],
    }


def _query_key(query) -> str:
    return " ".join(str(query or "").lower().split())


def _earlier_search_queries(messages, current: AIMessage) -> set[str]:
    """Normalized queries of knowledge searches made before the current model reply."""
    keys: set[str] = set()
    for message in messages:
        if message is current or not isinstance(message, AIMessage):
            continue
        for call in message.tool_calls:
            if call["name"] == SEARCH_KNOWLEDGE_TOOL:
                keys.add(_query_key(call["args"].get("query")))
    return keys
