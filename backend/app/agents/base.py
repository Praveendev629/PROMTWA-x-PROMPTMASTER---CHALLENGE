"""Agent base: bounded execution, retries, timing, structured traces."""
from __future__ import annotations

import time
import traceback
from collections.abc import Callable
from typing import Any

from .. import config


class AgentContext:
    """Structured input shared by all agents (no free-form state)."""

    def __init__(self, feature: str, jurisdictions: list[str], sections: list[dict[str, Any]]):
        self.feature = feature
        self.jurisdictions = jurisdictions
        self.sections = sections
        self.data: dict[str, Any] = {}


class AgentLogEntry(dict):
    pass


class BaseAgent:
    name: str = "agent"

    def run(self, ctx: AgentContext) -> dict[str, Any]:  # pragma: no cover - abstract
        raise NotImplementedError

    def execute(self, ctx: AgentContext) -> tuple[dict[str, Any], AgentLogEntry]:
        started = time.monotonic()
        last_error: str | None = None
        for attempt in range(config.ANALYSIS_MAX_RETRIES + 1):
            try:
                result = self.run(ctx)
                duration = int((time.monotonic() - started) * 1000)
                summary = result.get("_summary", f"{self.name} completed.")
                return result, AgentLogEntry(
                    agent=self.name,
                    status="ok",
                    started_ms=0,
                    duration_ms=duration,
                    summary=summary,
                )
            except Exception as exc:  # noqa: BLE001 - agents must degrade gracefully
                last_error = f"{type(exc).__name__}: {exc}"
                if attempt >= config.ANALYSIS_MAX_RETRIES:
                    break
                time.sleep(0.05 * (attempt + 1))
        duration = int((time.monotonic() - started) * 1000)
        traceback.print_exc()
        return {}, AgentLogEntry(
            agent=self.name,
            status="error",
            started_ms=0,
            duration_ms=duration,
            summary=f"{self.name} failed after retries: {last_error}",
        )


def timed(fn: Callable[[], Any]) -> tuple[Any, int]:
    start = time.monotonic()
    value = fn()
    return value, int((time.monotonic() - start) * 1000)
