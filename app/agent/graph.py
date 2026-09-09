from langgraph.graph import END, START, StateGraph

from app.agent.approval import PaymentApprovalNode
from app.agent.model_node import CallModelNode
from app.agent.prompt import DEFAULT_SYSTEM_PROMPT
from app.agent.routing import ModelResponseRouter
from app.agent.state import AgentGraphState, AgentInvocationContext
from app.agent.tool_node import ExecuteToolsNode, tool_limit_response
from app.llm.base import ChatModelAdapter
from app.tools.gateway import ToolExecutionGateway


def build_agent_graph(
    *,
    model: ChatModelAdapter,
    gateway: ToolExecutionGateway,
    max_model_calls: int,
    max_tool_calls: int,
    system_prompt: str = DEFAULT_SYSTEM_PROMPT,
    checkpointer=None,
    payment_review_threshold: str = "1000",
):
    """Wire and compile the model/tool loop."""
    call_model = CallModelNode(
        model=model,
        gateway=gateway,
        max_calls=max_model_calls,
        system_prompt=system_prompt,
    )
    execute_tools = ExecuteToolsNode(gateway)
    route_model_response = ModelResponseRouter(max_tool_calls)

    graph = StateGraph(AgentGraphState, context_schema=AgentInvocationContext)
    graph.add_node("call_model", call_model)
    graph.add_node(
        "approval_gate", PaymentApprovalNode(gateway, payment_review_threshold)
    )
    graph.add_node("execute_tools", execute_tools)
    graph.add_node("tool_limit", tool_limit_response)

    graph.add_edge(START, "call_model")
    graph.add_conditional_edges(
        "call_model",
        route_model_response,
        {
            "execute_tools": "approval_gate",
            "tool_limit": "tool_limit",
            "__end__": END,
        },
    )
    graph.add_edge("approval_gate", "execute_tools")
    graph.add_conditional_edges(
        "execute_tools",
        lambda state: "__end__" if state.get("payment_decisions") else "call_model",
        {"__end__": END, "call_model": "call_model"},
    )
    graph.add_edge("tool_limit", END)
    return graph.compile(checkpointer=checkpointer)
