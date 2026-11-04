"""Side-effect-free payment approval gate; resumes before any batch execution."""

import hashlib
import json
from decimal import Decimal, InvalidOperation

from langgraph.types import interrupt

from app.agent.identity import verified_customer_from
from app.agent.selection import SELECT_TOOLS
from app.agent.tool_node import requested_calls
from app.tools.gateway import ToolGatewayError

PAYMENT_TOOLS = frozenset(
    {
        "transfer_funds_between_bank_accounts_7291",
        "pay_credit_card_from_checking_9182",
    }
)


class PaymentApprovalNode:
    def __init__(self, gateway, threshold):
        self.gateway = gateway
        self.threshold = Decimal(str(threshold))
        if not self.threshold.is_finite() or self.threshold < 0:
            raise ValueError("Payment review threshold must be finite and nonnegative")

    def __call__(self, state, runtime):
        calls = requested_calls(state["messages"][-1])
        decisions = {}
        prepared = {}
        actions = []
        review_actions = []
        # The execution node rejects mixed selection batches in their entirety.
        if any(call["name"] == SELECT_TOOLS for call in calls):
            return {"payment_decisions": {}, "payment_arguments": {}}
        context = runtime.context
        verified = verified_customer_from(state["messages"])
        verified_user_id = (
            verified.user_id
            if verified
            else context.verified_customer[0]
            if context.verified_customer
            else None
        )
        for call in calls:
            if call["name"] not in PAYMENT_TOOLS:
                continue
            decisions[call["id"]] = False
            if call.get("invalid") or call["name"] not in state["active_tool_names"]:
                continue
            try:
                args = self.gateway.prepare(
                    context.auth_context, call["name"], call["args"], verified_user_id
                )
                amount = Decimal(str(args["amount"]))
                if (
                    not amount.is_finite()
                    or amount <= 0
                    or amount != amount.quantize(Decimal("0.01"))
                ):
                    continue
                # This flow requires the customer themselves to initiate/confirm.
                # Staff authority must never substitute for customer consent.
                # (Evaluation only: with ``staff_initiated_payments`` the verified customer
                # confirms the payment the support agent started, and a supervisor reviews it.)
                customer_known = bool(context.auth_context.banking_user_id or verified_user_id)
                customer_initiates = (
                    "customer" in context.auth_context.roles or context.staff_initiated_payments
                )
                if not (customer_known and customer_initiates):
                    continue
            except (ToolGatewayError, ValueError, KeyError, InvalidOperation):
                continue
            prepared[call["id"]] = args
            payment = call["name"] == "pay_credit_card_from_checking_9182"
            action = {
                "title": "Credit card payment" if payment else "Transfer",
                "amount": f"{amount:.2f}",
                "currency": "USD",
                "source": "Account …"
                + str(args["checking_account_id" if payment else "source_account_id"])[
                    -4:
                ],
                "destination": "Account …"
                + str(
                    args[
                        "credit_card_account_id"
                        if payment
                        else "destination_account_id"
                    ]
                )[-4:],
            }
            actions.append(action)
            if amount > self.threshold:
                review_actions.append(action)
        # A batch with invalid payments is rejected before executing any of them.
        if len(prepared) != len(decisions):
            return {"payment_decisions": decisions, "payment_arguments": {}}
        fingerprint = hashlib.sha256(
            json.dumps(prepared, sort_keys=True).encode()
        ).hexdigest()
        if runtime.context.payment_fingerprint not in (None, fingerprint):
            return {"payment_decisions": decisions, "payment_arguments": {}}
        if actions:
            accepted = interrupt(
                {"stage": "customer", "actions": actions, "fingerprint": fingerprint}
            )
            if accepted is True:
                if review_actions:
                    accepted = interrupt(
                        {
                            "stage": "staff",
                            "actions": review_actions,
                            "fingerprint": fingerprint,
                        }
                    )
                if accepted is True:
                    decisions.update({identifier: True for identifier in prepared})
        return {"payment_decisions": decisions, "payment_arguments": prepared}
