"""Append-only audit log for mutating tools (Phase 6)."""

from __future__ import annotations

import threading
import time
from typing import Any


class AuditLog:
    def __init__(self, max_entries: int = 5000) -> None:
        self._entries: list[dict[str, Any]] = []
        self._lock = threading.Lock()
        self._max = max_entries

    def record(self, *, tool_name: str, actor: str, payload: dict[str, Any]) -> None:
        entry = {
            "ts": time.time(),
            "tool_name": tool_name,
            "actor": actor,
            "payload": payload,
        }
        with self._lock:
            self._entries.append(entry)
            if len(self._entries) > self._max:
                self._entries = self._entries[-self._max :]

    def recent(self, limit: int = 50) -> list[dict[str, Any]]:
        with self._lock:
            return list(self._entries[-limit:])
