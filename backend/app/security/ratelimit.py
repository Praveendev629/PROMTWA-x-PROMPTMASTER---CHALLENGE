"""Rate limiting and security headers middleware."""
from __future__ import annotations

import hashlib
import time
from collections import defaultdict, deque
from collections.abc import Callable

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse, Response

from .. import config

_buckets: dict[str, deque[float]] = defaultdict(deque)


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Sliding-window rate limiter keyed by bearer token or client host."""

    def __init__(self, app, per_minute: int | None = None):  # noqa: ANN001
        super().__init__(app)
        self.per_minute = per_minute or config.RATE_LIMIT_PER_MINUTE

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        if request.url.path.startswith("/api/"):
            auth = request.headers.get("authorization", "")
            key = (
                "token:" + hashlib.sha256(auth.encode("utf-8")).hexdigest()
                if auth
                else "ip:" + (request.client.host if request.client else "anon")
            )
            now = time.monotonic()
            bucket = _buckets[key]
            while bucket and now - bucket[0] > 60.0:
                bucket.popleft()
            if len(bucket) >= self.per_minute:
                return JSONResponse(
                    status_code=429,
                    content={"ok": False, "error": {"code": "RATE_LIMITED", "message": "Too many requests. Please retry shortly."}},
                )
            bucket.append(now)
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "no-referrer")
        if request.url.path.startswith(
            (
                "/api/auth/",
                "/api/projects",
                "/api/runs/",
                "/api/documents/",
                "/api/verify-claim",
            )
        ):
            response.headers.setdefault("Cache-Control", "no-store")
        response.headers.setdefault(
            "Content-Security-Policy",
            "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
            "font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; "
            "manifest-src 'self'; worker-src 'self'; frame-ancestors 'none'; base-uri 'self'",
        )
        return response
