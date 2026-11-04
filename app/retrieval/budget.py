"""Request-local accounting for searches hidden inside a comparison tool call."""

from contextvars import ContextVar
from dataclasses import dataclass


@dataclass
class SearchBudget:
    remaining: int
    used: int = 0

    def consume(self) -> None:
        if self.remaining <= 0:
            raise ValueError("Focused retrieval search budget exhausted")
        self.remaining -= 1
        self.used += 1


current_search_budget: ContextVar[SearchBudget | None] = ContextVar(
    "retrieval_search_budget", default=None
)
