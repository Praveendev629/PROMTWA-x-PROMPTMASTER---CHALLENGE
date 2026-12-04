"""Application configuration loaded from environment variables."""
from __future__ import annotations

import contextlib
import os
import secrets
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
REPO_ROOT = BACKEND_DIR.parent


def _load_dotenv() -> None:
    """Load local .env file(s) if present without overriding real environment variables."""
    for env_path in (REPO_ROOT / ".env", BACKEND_DIR / ".env"):
        if not env_path.is_file():
            continue
        for raw_line in env_path.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, _, val = line.partition("=")
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = val


_load_dotenv()

CORPUS_DIR = REPO_ROOT / "legal_corpus"
DATA_DIR = Path(os.environ.get("LEXFORGE_DATA_DIR", str(BACKEND_DIR / "data")))
DB_PATH = DATA_DIR / "lexforge.db"

VERSION = "1.0.0"


def _load_secret() -> str:
    env = os.environ.get("LEXFORGE_SECRET")
    if env:
        return env
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    secret_file = DATA_DIR / ".dev_secret"
    if secret_file.exists():
        return secret_file.read_text(encoding="utf-8").strip()
    secret = secrets.token_urlsafe(48)
    secret_file.write_text(secret, encoding="utf-8")
    with contextlib.suppress(OSError):
        os.chmod(secret_file, 0o600)
    return secret


SECRET_KEY = _load_secret()
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "").strip()
GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-2.0-flash")
GEMINI_TIMEOUT_S = float(os.environ.get("GEMINI_TIMEOUT_S", "30"))

CORS_ORIGINS = [
    o.strip()
    for o in os.environ.get("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
    if o.strip()
]

MAX_UPLOAD_BYTES = int(os.environ.get("MAX_UPLOAD_BYTES", str(10 * 1024 * 1024)))
RATE_LIMIT_PER_MINUTE = int(os.environ.get("RATE_LIMIT_PER_MINUTE", "240"))
TOKEN_TTL_HOURS = int(os.environ.get("TOKEN_TTL_HOURS", "12"))
DATA_RETENTION_DAYS = int(os.environ.get("DATA_RETENTION_DAYS", "365"))
AGENT_TIMEOUT_MS = int(os.environ.get("AGENT_TIMEOUT_MS", "15000"))
ANALYSIS_MAX_RETRIES = int(os.environ.get("ANALYSIS_MAX_RETRIES", "2"))


def ai_mode() -> str:
    return "gemini" if GEMINI_API_KEY else "offline"
