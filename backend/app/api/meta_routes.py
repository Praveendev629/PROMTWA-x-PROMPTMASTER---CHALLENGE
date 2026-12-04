"""Health, settings and misc metadata routes."""
from __future__ import annotations

from fastapi import APIRouter, Response

from .. import config
from ..security.auth import CurrentUser
from .helpers import ok

router = APIRouter(prefix="/api", tags=["meta"])


@router.get("/health")
def health(response: Response):
    response.headers["Cache-Control"] = "no-store"
    return ok({"status": "ok", "mode": config.ai_mode(), "version": config.VERSION})


@router.get("/settings")
def settings(user: CurrentUser):
    return ok(
        {
            "settings": {
                "gemini_configured": bool(config.GEMINI_API_KEY),
                "mode": config.ai_mode(),
                "data_retention_days": config.DATA_RETENTION_DAYS,
                "rate_limit_per_minute": config.RATE_LIMIT_PER_MINUTE,
                "max_upload_bytes": config.MAX_UPLOAD_BYTES,
                "model": config.GEMINI_MODEL if config.GEMINI_API_KEY else None,
            }
        }
    )
