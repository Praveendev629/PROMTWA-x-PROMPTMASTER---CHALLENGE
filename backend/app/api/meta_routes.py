"""Health, settings and misc metadata routes."""
from __future__ import annotations

from fastapi import APIRouter, Depends

from .. import config
from ..security.auth import get_current_user
from .helpers import ok

router = APIRouter(prefix="/api", tags=["meta"])


@router.get("/health")
def health():
    return ok({"status": "ok", "mode": config.ai_mode(), "version": config.VERSION})


@router.get("/settings")
def settings(user: dict = Depends(get_current_user)):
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
