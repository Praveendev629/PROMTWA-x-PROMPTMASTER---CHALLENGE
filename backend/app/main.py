"""LexForge FastAPI application entrypoint."""
from __future__ import annotations

import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.gzip import GZipMiddleware

from . import config
from .api import analysis_routes, auth_routes, meta_routes, project_routes
from .database import db, seed
from .security.ratelimit import RateLimitMiddleware


@asynccontextmanager
async def lifespan(_app: FastAPI):
    db.get_conn()
    seed.seed_corpus()
    yield


app = FastAPI(
    title="LexForge API",
    version=config.VERSION,
    description=(
        "Cross-jurisdictional regulatory conflict resolver — "
        "evidence-verified compliance engineering."
    ),
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=config.CORS_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
    max_age=600,
)
app.add_middleware(RateLimitMiddleware)
app.add_middleware(GZipMiddleware, minimum_size=1000)

app.include_router(auth_routes.router)
app.include_router(project_routes.router)
app.include_router(analysis_routes.router)
app.include_router(meta_routes.router)


# Startup seeding handled in lifespan above.


def _code_for(status: int) -> str:
    return {
        401: "UNAUTHENTICATED",
        403: "FORBIDDEN",
        404: "NOT_FOUND",
        409: "CONFLICT",
        413: "PAYLOAD_TOO_LARGE",
        415: "UNSUPPORTED_MEDIA",
        422: "VALIDATION_ERROR",
        429: "RATE_LIMITED",
        500: "INTERNAL",
    }.get(status, "INTERNAL")


@app.exception_handler(HTTPException)
async def http_exception_handler(_request: Request, exc: HTTPException):
    detail = exc.detail if isinstance(exc.detail, str) else "Request failed"
    return JSONResponse(
        status_code=exc.status_code,
        content={"ok": False, "error": {"code": _code_for(exc.status_code), "message": detail}},
    )


@app.exception_handler(RequestValidationError)
async def validation_handler(_request: Request, exc: RequestValidationError):
    first = exc.errors()[0] if exc.errors() else {}
    loc = ".".join(str(p) for p in first.get("loc", []) if p != "body")
    msg = first.get("msg", "Invalid input")
    return JSONResponse(
        status_code=422,
        content={
            "ok": False,
            "error": {"code": "VALIDATION_ERROR", "message": f"{loc or 'input'}: {msg}"},
        },
    )


@app.exception_handler(Exception)
async def unhandled(_request: Request, exc: Exception):  # noqa: BLE001
    return JSONResponse(
        status_code=500,
        content={"ok": False, "error": {"code": "INTERNAL", "message": "An unexpected error occurred."}},
    )


# Optional: serve the built SPA from the same origin (single-server demo mode).
_DIST = config.REPO_ROOT / "frontend" / "dist"
if _DIST.is_dir():
    app.mount("/assets", StaticFiles(directory=str(_DIST / "assets")), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    def spa(full_path: str):
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="Not found")
        dist_root = _DIST.resolve()
        candidate = (_DIST / full_path).resolve()
        if full_path and candidate.is_file() and dist_root in candidate.parents:
            return FileResponse(str(candidate))
        return FileResponse(str(_DIST / "index.html"))


def run() -> None:  # pragma: no cover
    import uvicorn

    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", "8000"))
    uvicorn.run("app.main:app", host=host, port=port, reload=False)


if __name__ == "__main__":  # pragma: no cover
    run()
