"""Store interrupted payments and resume them after an authorized decision."""

import logging
from dataclasses import dataclass, field, replace
from threading import RLock
from time import monotonic

from fastapi import HTTPException
from langgraph.types import Command

from app.agent.payment_response import build_payment_response
from app.agent.state import AgentInvocationContext
from app.schemas.chat import ChatResponse, ChatStatus

logger = logging.getLogger(__name__)


@dataclass
class PaymentRun:
    context: AgentInvocationContext
    config: dict
    response: ChatResponse
    expires: float = field(default_factory=lambda: monotonic() + 3600)
    decisions: dict[str, tuple[str, bool]] = field(default_factory=dict)

    @property
    def owner(self):
        return self.context.auth_context.principal_id


class PaymentRuns:
    def __init__(self, graph):
        self.graph = graph
        self.runs: dict[str, PaymentRun] = {}
        self.lock = RLock()

    def prune(self):
        with self.lock:
            for run_id, run in list(self.runs.items()):
                if run.expires < monotonic():
                    self.graph.checkpointer.delete_thread(run_id)
                    del self.runs[run_id]

    def save(self, run_id, context, config, response, result):
        with self.lock:
            if response.approval is None:
                self.graph.checkpointer.delete_thread(run_id)
                return
            context = replace(
                context,
                payment_fingerprint=result["__interrupt__"][0].value["fingerprint"],
            )
            self.runs[run_id] = PaymentRun(context, config, response)

    def _get(self, run_id, actor):
        run = self.runs.get(run_id)
        if run is None or (
            actor.principal_id != run.owner and "supervisor" not in actor.roles
        ):
            raise HTTPException(404, "Payment request not found")
        if monotonic() > run.expires:
            raise HTTPException(410, "Payment request expired")
        return run

    def status(self, run_id, actor):
        with self.lock:
            return self._get(run_id, actor).response

    def list_requests(self, actor, *, review=False):
        if review and "supervisor" not in actor.roles:
            raise HTTPException(403, "Supervisor access required")
        with self.lock:
            requests = []
            for run in self.runs.values():
                if run.expires <= monotonic():
                    continue
                own_request = run.owner == actor.principal_id
                if review:
                    if own_request or run.response.status != ChatStatus.PENDING_REVIEW:
                        continue
                elif not own_request:
                    continue
                requests.append(run.response)
            return requests

    def decide(self, run_id, decision, actor, resolve_principal):
        # Serialize decisions so concurrent clicks cannot execute a payment twice.
        with self.lock:
            run = self._get(run_id, actor)
            receipt = (actor.principal_id, decision.approve)
            previous = run.decisions.get(decision.approval_id)
            if previous is not None:
                if previous != receipt:
                    raise HTTPException(409, "This decision has already been recorded")
                return run.response

            approval = run.response.approval
            if approval is None or decision.approval_id != approval.approval_id:
                raise HTTPException(409, "This approval is no longer pending")
            if approval.stage == "customer":
                if actor.principal_id != run.owner or "customer" not in actor.roles:
                    raise HTTPException(403, "Customer confirmation required")
            elif "supervisor" not in actor.roles or actor.principal_id == run.owner:
                raise HTTPException(
                    403, "An independent supervisor must review this payment"
                )

            current = resolve_principal(run.owner)
            if (
                current is None
                or current.banking_user_id != run.context.auth_context.banking_user_id
            ):
                raise HTTPException(403, "Customer authorization is no longer valid")
            run.context = replace(run.context, auth_context=current)

            # Keep the receipt even if execution fails: an uncertain payment must
            # not be replayed when the browser retries the same decision.
            run.decisions[decision.approval_id] = receipt
            run.response = ChatResponse(
                status=ChatStatus.UNABLE,
                message="Payment status unavailable. Check before retrying.",
                payment_run_id=run_id,
            )
            logger.info(
                "payment_decision run_id=%s actor=%s stage=%s approved=%s",
                run_id,
                actor.principal_id,
                approval.stage,
                decision.approve,
            )
            result = self.graph.invoke(
                Command(resume=decision.approve), config=run.config, context=run.context
            )
            run.response = build_payment_response(result, run_id) or run.response
            if run.response.approval is None:
                self.graph.checkpointer.delete_thread(run_id)
            return run.response
