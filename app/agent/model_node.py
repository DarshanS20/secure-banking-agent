"""LangGraph node that makes one provider-neutral tool-calling decision."""

import json
from time import perf_counter
from typing import Any

from langchain_core.messages import AIMessage, SystemMessage

from langgraph.runtime import Runtime

from app.agent.model_routing import RoutingModels, escalate_route, selected_model
from app.agent.prompt_context import compact_knowledge_results, mentioned_tools, recent_text
from app.agent.selection import selection_schema
from app.agent.state import AgentGraphState, AgentInvocationContext
from app.agent.tool_schemas import model_tool_schema
from app.latency import latency_span, model_latency_attributes
from app.llm import ChatModelAdapter, ensure_chat_model
from app.schemas.chat import ChatStatus
from app.schemas.security import ToolAccessScope
from app.tools.gateway import ToolExecutionGateway
from app.tools.names import SEARCH_KNOWLEDGE_TOOL


DIRECT_TOOL_PROMPT = (
    "Tool use: every tool in this request's function schemas is callable now; "
    "call it by its exact name and never call a tool that is not listed. Before a "
    f"policy claim or an account action, call {SEARCH_KNOWLEDGE_TOOL} for the "
    "relevant procedure (one focused search per product or procedure) and follow "
    "what it says, including which tool it names. Reuse identifiers from earlier "
    "tool results. Call at most one state-changing tool at a time."
)

STEP_LIMIT_MESSAGE = (
    "I could not complete this request within the safe agent step limit. "
    "Please try a narrower request or ask for a human agent."
)
NO_USABLE_RESPONSE_MESSAGE = (
    "I could not finish generating a usable response within the model limit."
)


class AgentModelUnavailable(RuntimeError):
    pass


class CallModelNode:
    """Send conversation state to the configured model and append its response."""

    def __init__(
        self,
        *,
        model: ChatModelAdapter,
        gateway: ToolExecutionGateway,
        max_calls: int,
        system_prompt: str,
        tool_index=None,
        compact_context: bool = False,
    ) -> None:
        self._tool_index = tool_index
        self._compact_context = compact_context
        self._model = ensure_chat_model(model)
        self._gateway = gateway
        self._max_calls = max_calls
        self._system_prompt = system_prompt

    def __call__(
        self, state: AgentGraphState, runtime: Runtime[AgentInvocationContext]
    ) -> dict[str, Any]:
        """Return one model response, or an `unable` response at the call limit."""
        if state["model_calls"] >= self._max_calls:
            return {
                "messages": [AIMessage(content=STEP_LIMIT_MESSAGE)],
                "status": ChatStatus.UNABLE,
            }

        schemas, tool_prompt, visible = self._prepare_tools(runtime.context, state)
        prompt = self._build_prompt(state, runtime.context, tool_prompt)

        started_at = perf_counter()
        escalation = (
            escalate_route(self._model, state, "Tool execution or activation failed.")
            if state.get("tool_errors")
            else {}
        )
        result, model_span = self._invoke_model(state, escalation, prompt, schemas)
        response = result.message
        if not isinstance(response, AIMessage):
            response = AIMessage(content=str(response))
        _record_model_span(model_span, result, response)
        latency = (
            model_span.duration_ms / 1000
            if model_span is not None and model_span.duration_ms is not None
            else perf_counter() - started_at
        )

        retry = False
        if not response.content and not response.tool_calls:
            escalation = escalation or escalate_route(
                self._model, state, "Generation produced no usable answer or tool call."
            )
            retry = bool(escalation) and state["model_calls"] + 1 < self._max_calls
            if isinstance(self._model, RoutingModels) and not retry:
                return {
                    **escalation,
                    "model_retry": False,
                    "status": ChatStatus.UNABLE,
                    "messages": [AIMessage(content=NO_USABLE_RESPONSE_MESSAGE)],
                    **_usage_update(result.usage, latency),
                }
        return {
            **escalation,
            **({"active_tool_names": visible} if visible is not None else {}),
            "model_retry": retry,
            "messages": [response],
            **_usage_update(result.usage, latency),
        }

    def _prepare_tools(self, context: AgentInvocationContext, state: AgentGraphState):
        """Function schemas and the tool-use prompt for this call; `visible` is None when selecting."""
        with latency_span(
            "agent.model_prepare",
            model_call=state["model_calls"] + 1,
            active_tool_count=len(state["active_tool_names"]),
            authorized_catalog_count=len(context.tool_catalog),
        ):
            if context.tool_exposure == "select":
                schemas, tool_prompt = self._select_inputs(context, state)
                return schemas, tool_prompt, None
            visible = self._visible_tools(context, state)
            schemas = self._authorized_tool_schemas(context, {**state, "active_tool_names": visible})
            return schemas, DIRECT_TOOL_PROMPT, visible

    def _build_prompt(
        self, state: AgentGraphState, context: AgentInvocationContext, tool_prompt: str
    ) -> list:
        """System message (instructions, tool rules, who is verified) plus the history."""
        history = (
            compact_knowledge_results(state["messages"])
            if self._compact_context
            else state["messages"]
        )
        system = f"{self._system_prompt}\n\n{tool_prompt}" + _verified_customer_note(context)
        return [SystemMessage(content=system), *history]

    def _invoke_model(self, state, escalation, prompt, schemas):
        try:
            with latency_span(
                "agent.model_invoke",
                model_role="agent",
                model_name=str(getattr(self._model, "model", "unknown")),
                model_call=state["model_calls"] + 1,
            ) as model_span:
                result = selected_model(self._model, {**state, **escalation}).invoke(
                    prompt, tools=schemas
                )
        except Exception as exc:
            raise AgentModelUnavailable("The chat model is unavailable") from exc
        return result, model_span

    def _select_inputs(self, context: AgentInvocationContext, state: AgentGraphState):
        """Original protocol: bind select_tools and activate a small task set."""
        catalog_names = [name for name, _ in context.tool_catalog]
        schemas = [selection_schema(context.task_tool_limit, catalog_names)]
        schemas.extend(self._authorized_tool_schemas(context, state))
        selection_prompt = (
            "Tool activation protocol (mandatory): "
            f"select_tools accepts AT MOST {context.task_tool_limit} task "
            "names per call. Never exceed this limit, even for prerequisites. "
            "If the workflow needs more tools than fit, select the prerequisite "
            "reads first, execute them, then REPLACE the set with the next tools. "
            "Reuse identifiers from earlier tool results after reselection. "
            "Initially no task tools are active. "
            "If the active set is empty, your first tool call MUST be select_tools. "
            "A name in the catalog is NOT yet callable. In particular, do NOT "
            f"call {SEARCH_KNOWLEDGE_TOOL} until a successful select_tools "
            "result has activated it. Selection itself does not execute a task. "
            "Use select_tools alone to replace the active set with only the tools "
            "needed, including prerequisite reads for identifiers or state. "
            "Do not mix selection and execution in one batch. You may select "
            "again after tool results reveal another needed capability. "
            "Knowledge search is optional, but select and execute "
            f"{SEARCH_KNOWLEDGE_TOOL} before making policy claims when it is "
            "available. Never call an inactive tool. Catalog entries describe "
            "capabilities; only bound tools have executable schemas.\n"
            f"Task tool limit: {context.task_tool_limit}\n"
            "Authorized catalog (names and descriptions only):\n"
            + json.dumps(dict(context.tool_catalog), ensure_ascii=False)
            + "\nCurrently active task tools: "
            + json.dumps(state["active_tool_names"])
        )
        return schemas, selection_prompt

    def _visible_tools(
        self, context: AgentInvocationContext, state: AgentGraphState
    ) -> tuple[str, ...]:
        """Tools bound for this call when select_tools is not used."""
        names = tuple(name for name, _ in context.tool_catalog)
        if context.tool_exposure == "all" or self._tool_index is None:
            return names
        ranked = self._tool_index.rank(context.tool_catalog, recent_text(state["messages"]))
        keep = {*ranked[: context.tool_retrieval_limit], *state["active_tool_names"]}
        keep |= mentioned_tools(state["messages"], names)  # tools the retrieved procedure names
        keep.add(SEARCH_KNOWLEDGE_TOOL)  # always available to look up procedures
        return tuple(name for name in names if name in keep)

    def _authorized_tool_schemas(
        self, context: AgentInvocationContext, state: AgentGraphState
    ) -> list[dict[str, Any]]:
        schemas = []
        authorized_names = {name for name, _ in context.tool_catalog}
        for name in state["active_tool_names"]:
            if name not in authorized_names:
                continue
            registration = self._gateway.registration(name)
            if registration is None:
                continue
            schemas.append(
                model_tool_schema(
                    name,
                    registration,
                    hide_user_id=(
                        context.auth_context.scope_for_tool(name) is ToolAccessScope.OWN
                    ),
                )
            )
        return schemas


def _verified_customer_note(context) -> str:
    if not context.verified_customer:
        return ""
    user_id, name = context.verified_customer
    return (
        f"\n\nIdentity already verified in this conversation: {name} (user_id {user_id}). "
        "Use exactly this user_id for account tools; do not ask again or invent one."
    )


def _usage_update(usage, latency: float) -> dict[str, Any]:
    return {
        "model_calls": 1,
        "input_tokens": usage.input_tokens,
        "output_tokens": usage.output_tokens,
        "model_latency_seconds": latency,
        "last_model_latency_seconds": latency,
    }


def _record_model_span(model_span, result, response: AIMessage) -> None:
    if model_span is None:
        return
    usage = result.usage
    model_span.attributes.update(model_latency_attributes(result.provider, result.metadata))
    model_span.set_attribute("model.provider", result.provider)
    model_span.set_attribute("model.name", result.model_name)
    model_span.set_attribute("model.input_tokens", usage.input_tokens)
    model_span.set_attribute("model.output_tokens", usage.output_tokens)
    model_span.set_attribute(
        "model.output_kind",
        "selection"
        if any(call["name"] == "select_tools" for call in response.tool_calls)
        else "task"
        if response.tool_calls
        else "answer",
    )
