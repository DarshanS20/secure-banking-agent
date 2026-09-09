"""Minimal request-scoped latency logging."""

from __future__ import annotations

import json
import logging
from collections.abc import Callable, Iterator, Mapping
from contextlib import contextmanager
from contextvars import ContextVar
from dataclasses import dataclass, field
from time import perf_counter_ns
from typing import Any
from uuid import uuid4

Value = str | int | float | bool | list[str] | None


@dataclass
class Span:
    name: str
    depth: int
    started_ns: int
    attributes: dict[str, Value]
    duration_ms: float | None = None
    status: str = "ok"
    error_type: str | None = None

    def set_attribute(self, key: str, value: Value) -> None:
        self.attributes[key] = value


@dataclass
class RequestTrace:
    request_id: str
    spans: list[Span] = field(default_factory=list)
    clock: Callable[[], int] = perf_counter_ns

    def as_dict(self) -> dict[str, Any]:
        root = next((span for span in self.spans if span.name == "http.request"), None)
        direct_time = sum(
            span.duration_ms or 0 for span in self.spans if span.depth == 1
        )
        return {
            "event": "latency_trace",
            "request_id": self.request_id,
            "duration_ms": root.duration_ms if root else None,
            "framework_overhead_ms": (
                max(0.0, (root.duration_ms or 0) - direct_time) if root else None
            ),
            "spans": [
                {
                    "name": span.name,
                    "depth": span.depth,
                    "duration_ms": span.duration_ms,
                    "status": span.status,
                    "error_type": span.error_type,
                    "attributes": span.attributes,
                }
                for span in reversed(self.spans)
            ],
        }


_current: ContextVar[RequestTrace | None] = ContextVar("latency_trace", default=None)
_depth: ContextVar[int] = ContextVar("latency_depth", default=0)


@contextmanager
def use_trace(trace: RequestTrace) -> Iterator[None]:
    trace_token = _current.set(trace)
    depth_token = _depth.set(0)
    try:
        yield
    finally:
        _depth.reset(depth_token)
        _current.reset(trace_token)


def current_latency_trace() -> RequestTrace | None:
    return _current.get()


@contextmanager
def latency_span(name: str, **attributes: Value) -> Iterator[Span | None]:
    trace = _current.get()
    if trace is None:
        yield None
        return
    span = Span(name, _depth.get(), trace.clock(), dict(attributes))
    token = _depth.set(span.depth + 1)
    try:
        yield span
    except BaseException as exc:
        span.status = "error"
        span.error_type = type(exc).__name__
        raise
    finally:
        span.duration_ms = (trace.clock() - span.started_ns) / 1_000_000
        trace.spans.append(span)
        _depth.reset(token)


class LatencyMiddleware:
    def __init__(self, app, consumer: Callable[[RequestTrace], None] | None) -> None:
        self.app = app
        self.consumer = consumer

    async def __call__(self, scope, receive, send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return
        request_id = str(uuid4())
        status_code = 500

        async def send_with_id(message) -> None:
            nonlocal status_code
            if message["type"] == "http.response.start":
                status_code = message["status"]
                message.setdefault("headers", []).append(
                    (b"x-request-id", request_id.encode())
                )
            await send(message)

        if self.consumer is None:
            await self.app(scope, receive, send_with_id)
            return

        trace = RequestTrace(request_id)
        try:
            with (
                use_trace(trace),
                latency_span(
                    "http.request", http_method=scope["method"], http_path=scope["path"]
                ) as root,
            ):
                try:
                    await self.app(scope, receive, send_with_id)
                finally:
                    root.set_attribute("http_status_code", status_code)
                    if status_code >= 400:
                        root.status = "error"
        finally:
            try:
                self.consumer(trace)
            except Exception:  # Logging must not break the response.
                logging.getLogger(__name__).exception("latency_trace_logging_failed")


def log_latency_trace(trace: RequestTrace) -> None:
    logging.getLogger("uvicorn.error").info(json.dumps(trace.as_dict(), sort_keys=True))


def model_latency_attributes(
    provider: str, metadata: Mapping[str, Any] | None
) -> dict[str, Value]:
    """Return provider details without leaking them into agent control flow."""
    metadata = metadata or {}
    attributes = {
        "model.provider": provider,
        "model.finish_reason": str(metadata.get("finish_reason", "")) or None,
        "model.prompt_feedback": str(metadata.get("prompt_feedback", "")) or None,
    }
    for key in (
        "total_ms",
        "load_ms",
        "prompt_ms",
        "generation_ms",
        "prompt_tokens",
        "output_tokens",
        "prompt_tokens_per_second",
        "output_tokens_per_second",
    ):
        value = metadata.get(key)
        if isinstance(value, (int, float)):
            attributes[f"model.{key}"] = value
    return attributes
