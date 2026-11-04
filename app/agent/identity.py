"""Remember which customer a conversation has verified.

The chat history a caller sends holds only user and assistant text, so a customer id
found and verified in an earlier turn is otherwise lost. The service records the
customer when ``log_verification`` succeeds and restores it on later turns of the
same conversation.
"""

from __future__ import annotations

from collections import OrderedDict
from dataclasses import dataclass
from threading import Lock
from uuid import UUID

from langchain_core.messages import AIMessage, BaseMessage, ToolMessage

VERIFICATION_TOOL = "log_verification"


@dataclass(frozen=True)
class VerifiedCustomer:
    user_id: str
    name: str


class VerifiedCustomerStore:
    def __init__(self, max_entries: int = 1024) -> None:
        self._max_entries = max_entries
        self._items: OrderedDict[UUID, VerifiedCustomer] = OrderedDict()
        self._lock = Lock()

    def get(self, conversation_id: UUID) -> VerifiedCustomer | None:
        with self._lock:
            return self._items.get(conversation_id)

    def set(self, conversation_id: UUID, customer: VerifiedCustomer) -> None:
        with self._lock:
            self._items[conversation_id] = customer
            self._items.move_to_end(conversation_id)
            while len(self._items) > self._max_entries:
                self._items.popitem(last=False)


def verified_customer_from(messages: list[BaseMessage]) -> VerifiedCustomer | None:
    """The customer from the last successful log_verification call, if any."""
    results = {
        m.tool_call_id: str(m.content)
        for m in messages
        if isinstance(m, ToolMessage)
    }
    found = None
    for message in messages:
        if not isinstance(message, AIMessage):
            continue
        for call in message.tool_calls:
            if call["name"] != VERIFICATION_TOOL:
                continue
            outcome = results.get(call["id"], "")
            user_id = (call["args"] or {}).get("user_id")
            if user_id and outcome and not outcome.lstrip().lower().startswith(("error", "tool error")):
                found = VerifiedCustomer(str(user_id), str((call["args"] or {}).get("name", "")))
    return found
