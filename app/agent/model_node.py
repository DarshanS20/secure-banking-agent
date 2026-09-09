"""LangGraph node that makes one provider-neutral tool-calling decision."""

import json
from time import perf_counter
from typing import Any

from langchain_core.messages import AIMessage, SystemMessage
from langgraph.runtime import Runtime

from app.agent.selection import selection_schema
from app.agent.state import AgentGraphState, AgentInvocationContext
from app.latency import latency_span, model_latency_attributes
from app.llm import ChatModelAdapter, ensure_chat_model
from app.schemas.chat import ChatStatus
from app.schemas.security import ToolAccessScope
from app.tools.gateway import RegisteredTool, ToolExecutionGateway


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
    ) -> None:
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
                "messages": [
                    AIMessage(
                        content=(
                            "I could not complete this request within the safe "
                            "agent step limit. Please try a narrower request or "
                            "ask for a human agent."
                        )
                    )
                ],
                "status": ChatStatus.UNABLE,
            }

        with latency_span(
            "agent.model_prepare",
            model_call=state["model_calls"] + 1,
            active_tool_count=len(state["active_tool_names"]),
            authorized_catalog_count=len(runtime.context.tool_catalog),
        ):
            schemas = [selection_schema(runtime.context.task_tool_limit)]
            schemas.extend(self._authorized_tool_schemas(runtime.context, state))
            selection_prompt = (
                "Tool activation protocol (mandatory): "
                f"select_tools accepts AT MOST {runtime.context.task_tool_limit} task "
                "names per call. Never exceed this limit, even for prerequisites. "
                "If the workflow needs more tools than fit, select the prerequisite "
                "reads first, execute them, then REPLACE the set with the next tools. "
                "Reuse identifiers from earlier tool results after reselection. "
                "Initially no task tools are active. "
                "If the active set is empty, your first tool call MUST be select_tools. "
                "A name in the catalog is NOT yet callable. In particular, do NOT "
                "call search_authorized_knowledge until a successful select_tools "
                "result has activated it. Selection itself does not execute a task. "
                "Use select_tools alone to replace the active set with only the tools "
                "needed, including prerequisite reads for identifiers or state. "
                "Do not mix selection and execution in one batch. You may select "
                "again after tool results reveal another needed capability. "
                "Knowledge search is optional, but select and execute "
                "search_authorized_knowledge before making policy claims when it is "
                "available. Never call an inactive tool. Catalog entries describe "
                "capabilities; only bound tools have executable schemas.\n"
                f"Task tool limit: {runtime.context.task_tool_limit}\n"
                "Authorized catalog (names and descriptions only):\n"
                + json.dumps(dict(runtime.context.tool_catalog), ensure_ascii=False)
                + "\nCurrently active task tools: "
                + json.dumps(state["active_tool_names"])
            )
        started_at = perf_counter()
        try:
            with latency_span(
                "agent.model_invoke",
                model_role="agent",
                model_name=str(getattr(self._model, "model", "unknown")),
                model_call=state["model_calls"] + 1,
            ) as model_span:
                result = self._model.invoke(
                    [
                        SystemMessage(
                            content=f"{self._system_prompt}\n\n{selection_prompt}"
                        ),
                        *state["messages"],
                    ],
                    tools=schemas,
                )
                response = result.message
        except Exception as exc:
            raise AgentModelUnavailable("The chat model is unavailable") from exc

        if not isinstance(response, AIMessage):
            response = AIMessage(content=str(response))
        usage = result.usage
        if model_span is not None:
            model_span.attributes.update(
                model_latency_attributes(result.provider, result.metadata)
            )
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
        latency = (
            model_span.duration_ms / 1000
            if model_span is not None and model_span.duration_ms is not None
            else perf_counter() - started_at
        )
        return {
            "messages": [response],
            "model_calls": 1,
            "input_tokens": usage.input_tokens,
            "output_tokens": usage.output_tokens,
            "model_latency_seconds": latency,
            "last_model_latency_seconds": latency,
        }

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
                _model_tool_schema(
                    name,
                    registration,
                    hide_user_id=(
                        context.auth_context.scope_for_tool(name) is ToolAccessScope.OWN
                    ),
                )
            )
        return schemas


def _model_tool_schema(
    name: str, registration: RegisteredTool, *, hide_user_id: bool
) -> dict[str, Any]:
    """Convert one registered Python tool into a portable function schema."""
    parameters = (
        registration.args_schema.model_json_schema()
        if registration.args_schema is not None
        else {"type": "object", "properties": {}}
    )
    parameters.pop("title", None)
    if hide_user_id and "user_id" in parameters.get("properties", {}):
        parameters["properties"].pop("user_id", None)
        parameters["required"] = [
            field for field in parameters.get("required", []) if field != "user_id"
        ]
    return {
        "type": "function",
        "function": {
            "name": name,
            "description": registration.description or f"Run {name}.",
            "parameters": parameters,
        },
    }
