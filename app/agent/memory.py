"""Per-conversation memory of everything the agent saw, including tool results.

The chat history a caller sends holds only user and assistant text, so account ids, card
ids and retrieved procedures found in earlier turns would otherwise be lost. The service
keeps the full message list (tool calls and results included) for each conversation and
puts it back in front of the next request.

An entry belongs to the principal that created it. A different principal, or a history
that does not line up with what was stored, gets the caller's own messages instead.
"""

from collections import OrderedDict
from threading import Lock
from uuid import UUID

from langchain_core.messages import AIMessage, BaseMessage, HumanMessage


def visible_turns(messages: list[BaseMessage]) -> list[tuple[str, str]]:
    """The (role, text) turns a caller can see: user messages and final assistant replies."""
    turns = []
    for message in messages:
        if isinstance(message, HumanMessage):
            turns.append(("user", str(message.content).strip()))
        elif isinstance(message, AIMessage) and message.content and not message.tool_calls:
            turns.append(("assistant", str(message.content).strip()))
    return turns


def with_final_reply(messages: list[BaseMessage], reply: str) -> list[BaseMessage]:
    """End the history with the reply the caller actually received."""
    kept = list(messages)
    if kept and isinstance(kept[-1], AIMessage) and not kept[-1].tool_calls:
        kept[-1] = AIMessage(content=reply)
    else:
        kept.append(AIMessage(content=reply))
    return kept


class ConversationMemory:
    def __init__(self, max_entries: int = 1024) -> None:
        self._max_entries = max_entries
        self._items: OrderedDict[UUID, tuple[str, list[BaseMessage]]] = OrderedDict()
        self._lock = Lock()

    def restore(
        self, conversation_id: UUID, principal_id: str, request_messages: list[BaseMessage]
    ) -> list[BaseMessage]:
        """Stored history plus the caller's turns it has not seen, or the caller's messages."""
        with self._lock:
            entry = self._items.get(conversation_id)
        if entry is None or entry[0] != principal_id:
            return request_messages
        stored = entry[1]
        seen = visible_turns(stored)
        asked = visible_turns(request_messages)
        if (
            len(asked) != len(request_messages)
            or len(asked) < len(seen)
            or asked[: len(seen)] != seen
        ):
            return request_messages  # the caller's history differs from what we stored
        # Turns the caller has that we do not (for example a rejected request) follow on.
        unseen = [m for m in request_messages if isinstance(m, (HumanMessage, AIMessage))]
        return [*stored, *unseen[len(seen):]]

    def save(self, conversation_id: UUID, principal_id: str, messages: list[BaseMessage]) -> None:
        with self._lock:
            self._items[conversation_id] = (principal_id, list(messages))
            self._items.move_to_end(conversation_id)
            while len(self._items) > self._max_entries:
                self._items.popitem(last=False)
