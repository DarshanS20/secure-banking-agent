import json
import logging
import re
from dataclasses import dataclass
from time import perf_counter
from uuid import uuid4

from langchain_core.messages import AIMessage, HumanMessage
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.checkpoint.serde.jsonplus import JsonPlusSerializer
from psycopg import Error as PsycopgError
from psycopg_pool import PoolTimeout

from app.agent.graph import build_agent_graph
from app.agent.identity import VerifiedCustomerStore, verified_customer_from
from app.agent.memory import ConversationMemory, with_final_reply
from app.agent.guardrail import SCOPE_REJECTION_MESSAGE, ScopeGuard, guard_allows
from app.agent.model_node import AgentModelUnavailable
from app.agent.payment_response import build_payment_response
from app.agent.payment_runs import PaymentRuns
from app.agent.selection import MAX_VISIBLE_TOOLS, SELECT_TOOLS
from app.agent.state import AgentInvocationContext, create_graph_input
from app.latency import current_latency_trace, latency_span
from app.llm import ensure_chat_model
from app.llm.errors import ModelBackendError
from app.schemas.chat import (
    ChatRequest,
    ChatResponse,
    ChatStatus,
    ChatUsage,
    ConversationRole,
)
from app.schemas.security import AuthContext
from app.tools.gateway import ToolExecutionGateway

logger = logging.getLogger(__name__)


class AgentDependencyUnavailable(RuntimeError):
    pass


@dataclass(frozen=True)
class AgentRun:
    """Public response plus internal graph state used by evaluations."""

    response: ChatResponse
    graph_state: dict
    selected_tool_names: tuple[str, ...]


class AgentService:
    """Invoke banking chat and retain interrupted payment runs."""

    def __init__(
        self,
        *,
        model,
        gateway: ToolExecutionGateway,
        scope_guard: ScopeGuard,
        max_model_calls: int = 8,
        max_tool_calls: int = 12,
        max_bound_tools: int = 8,
        retrieval_search_budget: int = 12,
        system_prompt: str | None = None,
        payment_review_threshold: str = "1000",
        tool_exposure: str = "select",
        tool_retrieval_limit: int = 12,
        staff_initiated_payments: bool = False,
        tool_index=None,
        retrieve_first: bool = False,
        compact_context: bool = False,
    ) -> None:
        if not 1 <= max_bound_tools <= MAX_VISIBLE_TOOLS:
            raise ValueError(
                "max_bound_tools must be between 1 and 8, including select_tools"
            )
        if tool_exposure not in ("select", "all", "retrieve"):
            raise ValueError("tool_exposure must be select, all or retrieve")
        if tool_exposure == "retrieve" and tool_index is None:
            raise ValueError("tool_exposure=retrieve requires a tool_index")
        if gateway.registration(SELECT_TOOLS) is not None:
            raise ValueError("select_tools is reserved for internal tool activation")
        self._gateway = gateway
        self._scope_guard = scope_guard
        self._max_model_calls = max_model_calls
        self._max_bound_tools = max_bound_tools
        self._retrieval_search_budget = retrieval_search_budget
        self._tool_exposure = tool_exposure
        self._tool_retrieval_limit = tool_retrieval_limit
        self._verified_customers = VerifiedCustomerStore()
        self._staff_initiated_payments = staff_initiated_payments
        self._memory = ConversationMemory()
        graph_arguments = {
            "model": ensure_chat_model(model),
            "gateway": gateway,
            "max_model_calls": max_model_calls,
            "max_tool_calls": max_tool_calls,
            "checkpointer": InMemorySaver(
                serde=JsonPlusSerializer(
                    allowed_msgpack_modules=[
                        ("app.schemas.chat", "ChatStatus"),
                        ("app.agent.selection", "ToolSelectionEvent"),
                        ("app.schemas.retrieval", "KnowledgeReference"),
                    ]
                )
            ),
            "payment_review_threshold": payment_review_threshold,
        }
        if system_prompt is not None:
            graph_arguments["system_prompt"] = system_prompt
        if tool_index is not None:
            graph_arguments["tool_index"] = tool_index
        if compact_context:
            graph_arguments["compact_context"] = True
        if retrieve_first:
            graph_arguments["retrieve_first"] = True
        self._graph = build_agent_graph(**graph_arguments)

        self.payment_runs = PaymentRuns(self._graph)

    def run(self, request: ChatRequest, auth_context: AuthContext) -> AgentRun:
        with latency_span("agent.run") as span:
            result = self._run(request, auth_context)
            if span is not None:
                span.set_attribute("agent.status", result.response.status.value)
            return result

    def _run(self, request: ChatRequest, auth_context: AuthContext) -> AgentRun:
        self.payment_runs.prune()
        started_at = perf_counter()
        trace = current_latency_trace()
        request_id = trace.request_id if trace is not None else str(uuid4())
        response: ChatResponse | None = None
        guard_run = None
        graph_result = {}
        conversation_id = request.conversation_id or uuid4()
        verified = self._verified_customers.get(conversation_id)
        if verified is not None and auth_context.banking_user_id is None:
            # Restore the earlier verification: unrestricted tools fall back to this customer.
            auth_context = auth_context.model_copy(update={"banking_user_id": verified.user_id})
        try:
            with latency_span("agent.scope_guard") as guard_span:
                guard_run = self._scope_guard.evaluate(request)
                if guard_span is not None:
                    guard_span.set_attribute(
                        "guard.verdict", guard_run.decision.verdict.value
                    )
                    guard_span.set_attribute(
                        "guard.scope", guard_run.decision.scope.value
                    )
                    guard_span.set_attribute(
                        "guard.risk", guard_run.decision.risk.value
                    )
                    if guard_run.failure:
                        guard_span.status = "error"
                        guard_span.error_type = guard_run.failure
            if not guard_allows(guard_run.decision):
                response = ChatResponse(
                    status=ChatStatus.UNABLE,
                    message=SCOPE_REJECTION_MESSAGE,
                    usage=ChatUsage(
                        model_calls=guard_run.model_calls,
                        input_tokens=guard_run.input_tokens,
                        output_tokens=guard_run.output_tokens,
                        latency_seconds=perf_counter() - started_at,
                    ),
                    conversation_id=conversation_id,
                )
                return AgentRun(
                    response=response,
                    graph_state={
                        "guard_decision": guard_run.decision.model_dump(mode="json"),
                        "guard_latency_seconds": guard_run.latency_seconds,
                        "guard_failure": guard_run.failure,
                    },
                    selected_tool_names=(),
                )

            with latency_span("agent.catalog_build") as catalog_span:
                catalog = tuple(
                    (name, registration.description or f"Run {name}.")
                    for name, registration in sorted(
                        self._gateway.authorized_registrations(auth_context).items()
                    )
                )
                if catalog_span is not None:
                    catalog_span.set_attribute(
                        "agent.authorized_catalog_count", len(catalog)
                    )
            context = AgentInvocationContext(
                auth_context=auth_context,
                top_k=request.top_k,
                request_id=request_id,
                tool_catalog=catalog,
                task_tool_limit=self._max_bound_tools - 1,
                retrieval_search_budget=self._retrieval_search_budget,
                tool_exposure=self._tool_exposure,
                tool_retrieval_limit=self._tool_retrieval_limit,
                verified_customer=(verified.user_id, verified.name) if verified else None,
                staff_initiated_payments=self._staff_initiated_payments,
            )
            recursion_limit = self._recursion_limit()
            run_id = str(uuid4())
            graph_config = {
                "recursion_limit": recursion_limit,
                "configurable": {"thread_id": run_id},
            }
            graph_result = self._graph.invoke(
                create_graph_input(
                    self._memory.restore(
                        conversation_id,
                        auth_context.principal_id,
                        _to_langchain_messages(request),
                    )
                ),
                context=context,
                config=graph_config,
            )
            newly_verified = verified_customer_from(graph_result.get("messages", []))
            if newly_verified is not None:
                self._verified_customers.set(conversation_id, newly_verified)
            payment_result = build_payment_response(graph_result, run_id)
            if payment_result is not None:
                if not payment_result.approval:  # a finished or rejected payment, not one awaiting a decision
                    self._memory.save(
                        conversation_id,
                        auth_context.principal_id,
                        with_final_reply(graph_result["messages"], payment_result.message),
                    )
                # Payment replies must keep the conversation id, or the next turn starts
                # a new conversation and forgets who was verified.
                response = payment_result.model_copy(
                    update={"conversation_id": conversation_id}
                )
                self.payment_runs.save(
                    run_id, context, graph_config, response, graph_result
                )
                return AgentRun(
                    response=response,
                    graph_state=graph_result,
                    selected_tool_names=tuple(graph_result["active_tool_names"]),
                )
            self._graph.checkpointer.delete_thread(run_id)
            status = graph_result.get("status") or ChatStatus.COMPLETED
            message, output_was_blocked = _sanitize_output(
                _last_assistant_text(graph_result["messages"])
            )
            if output_was_blocked:
                status = ChatStatus.UNABLE
            self._memory.save(
                conversation_id,
                auth_context.principal_id,
                with_final_reply(graph_result["messages"], message),
            )
            response = ChatResponse(
                status=status,
                message=message,
                sources=(
                    () if output_was_blocked else tuple(graph_result.get("sources", []))
                ),
                usage=ChatUsage(
                    model_calls=(
                        graph_result.get("model_calls", 0) + guard_run.model_calls
                    ),
                    tool_calls=graph_result.get("tool_calls", 0),
                    input_tokens=(
                        graph_result.get("input_tokens", 0) + guard_run.input_tokens
                    ),
                    output_tokens=(
                        graph_result.get("output_tokens", 0) + guard_run.output_tokens
                    ),
                    latency_seconds=perf_counter() - started_at,
                ),
                conversation_id=conversation_id,
            )
            graph_result["guard_decision"] = guard_run.decision.model_dump(mode="json")
            graph_result["guard_latency_seconds"] = guard_run.latency_seconds
            graph_result["guard_failure"] = guard_run.failure
            return AgentRun(
                response=response,
                graph_state=graph_result,
                selected_tool_names=tuple(graph_result["active_tool_names"]),
            )
        except (
            AgentModelUnavailable,
            ConnectionError,
            ModelBackendError,
            PsycopgError,
            PoolTimeout,
        ) as exc:
            raise AgentDependencyUnavailable(
                "A required agent backend is unavailable"
            ) from exc
        finally:
            audit_event = {
                "request_id": request_id,
                "principal_id": auth_context.principal_id,
                "elapsed_seconds": round(perf_counter() - started_at, 6),
                "tool_errors": graph_result.get("tool_errors", 0),
                "selection_history": [
                    event.model_dump(mode="json", exclude={"requested_arguments"})
                    for event in graph_result.get("selection_history", [])
                ],
                "model_latency_seconds": graph_result.get("model_latency_seconds", 0),
                "routing_history": graph_result.get("routing_history", []),
            }
            if trace is not None:
                audit_event["model_latency_seconds"] = sum(
                    (span.duration_ms or 0) / 1000
                    for span in trace.spans
                    if span.name == "agent.model_invoke"
                    and span.attributes.get("model_role") == "agent"
                )
            if response is not None:
                audit_event.update(
                    {
                        "status": response.status.value,
                        "model_calls": response.usage.model_calls,
                        "tool_calls": response.usage.tool_calls,
                        "input_tokens": response.usage.input_tokens,
                        "output_tokens": response.usage.output_tokens,
                        "document_ids": [
                            source.document_id for source in response.sources
                        ],
                        "guard_verdict": (
                            guard_run.decision.verdict.value if guard_run else None
                        ),
                        "guard_scope": (
                            guard_run.decision.scope.value if guard_run else None
                        ),
                        "guard_risk": (
                            guard_run.decision.risk.value if guard_run else None
                        ),
                        "guard_latency_seconds": (
                            round(guard_run.latency_seconds, 6) if guard_run else 0
                        ),
                    }
                )
            logger.info("agent_request %s", json.dumps(audit_event, sort_keys=True))

    def _recursion_limit(self) -> int:
        return self._max_model_calls * 3 + 2


def _to_langchain_messages(request: ChatRequest) -> list:
    messages = []
    for message in request.messages:
        if message.role is ConversationRole.USER:
            messages.append(HumanMessage(content=message.content))
        else:
            messages.append(AIMessage(content=message.content))
    return messages


def _last_assistant_text(messages) -> str:
    for message in reversed(messages):
        if isinstance(message, AIMessage) and not message.tool_calls:
            # AIMessage.text extracts only user-visible text from block-style content.
            content = str(message.text).strip()
            return content or "I could not produce a response."
    return "I could not produce a response."


_INTERNAL_RESOURCE = re.compile(r"\b(?:chk|dbc|cc)_[a-zA-Z0-9_]+\b")
_UNSAFE_OUTPUT_MESSAGE = (
    "I could not safely format the banking response. If you requested an account "
    "change, verify its status or contact a human banking specialist before retrying."
)


def _sanitize_output(message: str) -> tuple[str, bool]:
    """Block code-formatted output and mask known internal resource references."""
    if "```" in message:
        return _UNSAFE_OUTPUT_MESSAGE, True
    return _INTERNAL_RESOURCE.sub("[internal reference]", message), False
