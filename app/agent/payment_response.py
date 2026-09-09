"""Convert payment graph results into the public chat response."""

from typing import Any

from langchain_core.messages import ToolMessage

from app.schemas.chat import ApprovalRequest, ChatResponse, ChatStatus, ChatUsage


def build_payment_response(result: dict[str, Any], run_id: str) -> ChatResponse | None:
    """Translate an interrupted or finished payment graph into one API response.

    Return None for ordinary chat runs that did not attempt a payment.
    """
    interruptions = result.get("__interrupt__", ())
    decisions = result.get("payment_decisions", {})
    if not interruptions and not decisions:
        return None

    approval = None
    if interruptions:
        item = interruptions[0]
        stage = item.value["stage"]
        approval = ApprovalRequest(
            run_id=run_id,
            approval_id=f"{item.id}:{stage}",
            stage=stage,
            actions=item.value["actions"],
        )
        if stage == "customer":
            status, message = ChatStatus.AWAITING_CONFIRMATION, "Confirm payment."
        else:
            status, message = ChatStatus.PENDING_REVIEW, "Submitted for approval."
    elif not all(decisions.values()):
        status, message = ChatStatus.REJECTED, "Rejected."
    else:
        tool_results = [
            message
            for message in result["messages"]
            if isinstance(message, ToolMessage) and message.tool_call_id in decisions
        ]
        failed = len(tool_results) != len(decisions) or any(
            message.status == "error"
            or str(message.content).lstrip().startswith("Error:")
            for message in tool_results
        )
        if failed:
            status = ChatStatus.UNABLE
            message = (
                "Payment could not be completed. Check its status before retrying."
            )
        else:
            status, message = ChatStatus.COMPLETED, "Payment completed."

    return ChatResponse(
        status=status,
        message=message,
        approval=approval,
        payment_run_id=run_id,
        usage=ChatUsage(
            model_calls=result.get("model_calls", 0),
            tool_calls=result.get("tool_calls", 0),
            input_tokens=result.get("input_tokens", 0),
            output_tokens=result.get("output_tokens", 0),
        ),
    )
