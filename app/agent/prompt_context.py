"""What the model is shown from the conversation so far, and how to keep it short."""

import re

from langchain_core.messages import AIMessage, HumanMessage, ToolMessage

from app.agent.prefetch import SEARCH_TOOL

KEPT_KNOWLEDGE_RESULTS = 3
_SOURCE_MARKER = re.compile(r"\[source:([^\]]+)\]")


def recent_text(messages) -> str:
    """What the customer last asked plus the latest assistant and tool context."""
    parts = []
    for kind, limit in ((HumanMessage, 1200), (AIMessage, 400), (ToolMessage, 500)):
        for message in reversed(messages):
            if isinstance(message, kind) and isinstance(message.content, str) and message.content:
                parts.append(message.content[:limit])
                break
    return "\n".join(parts)


def compact_knowledge_results(messages, keep: int = KEPT_KNOWLEDGE_RESULTS) -> list:
    """Replace all but the latest search results with a stub; account data is never masked.

    Knowledge text can be searched again, but a lookup result may hold identifiers the
    agent must reuse. The copy is deterministic, so the prompt prefix stays cacheable.
    """
    indexes = [
        i for i, m in enumerate(messages)
        if isinstance(m, ToolMessage) and m.name == SEARCH_TOOL
    ]
    stale = set(indexes[:-keep]) if keep > 0 else set(indexes)
    if not stale:
        return list(messages)
    compacted = []
    for i, message in enumerate(messages):
        if i in stale:
            sources = list(dict.fromkeys(_SOURCE_MARKER.findall(str(message.content))))
            compacted.append(
                ToolMessage(
                    content=(
                        "[Earlier knowledge result omitted to save tokens; sources: "
                        f"{', '.join(sources[:15]) or 'none'}. Search again to re-read it.]"
                    ),
                    tool_call_id=message.tool_call_id,
                    name=message.name,
                    status=message.status,
                )
            )
        else:
            compacted.append(message)
    return compacted


def mentioned_tools(messages, names) -> set[str]:
    """Catalog tools that the retrieved procedures name (e.g. 'close_bank_account_7392')."""
    text = "\n".join(
        m.content for m in messages
        if isinstance(m, ToolMessage) and m.name == SEARCH_TOOL and isinstance(m.content, str)
    )
    return {name for name in names if name in text}
