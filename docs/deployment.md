# LexForge Deployment Guide

## Overview
LexForge supports three deployment topologies without changing application code:

1. **Split Web + API (Vercel + Render)** — configured via [vercel.json](file:///vercel.json), [frontend/vercel.json](file:///frontend/vercel.json), and [render.yaml](file:///render.yaml).
2. **Single-Container Cloud Run / Docker** — configured via [Dockerfile](file:///Dockerfile) and [.dockerignore](file:///dockerignore) where FastAPI serves both `/api/*` and the built React SPA from `frontend/dist`.
3. **Render Static Site + Render Web API** — configured via [render.yaml](file:///render.yaml) (`lexforge-web` + `lexforge-api`).

---

## Environment Variables

### Backend (FastAPI)
| Variable | Required | Default | Purpose |
|---|---|---|---|
| `LEXFORGE_SECRET` | Prod: Yes | Auto-generated in `DATA_DIR/.dev_secret` | HMAC-SHA256 bearer token signing key |
| `GEMINI_API_KEY` | Optional | `""` (offline deterministic mode) | Enables `gemini-2.0-flash` section ranking & narrative drafting |
| `GEMINI_MODEL` | Optional | `gemini-2.0-flash` | Gemini model identifier |
| `GEMINI_TIMEOUT_S` | Optional | `30` | Timeout for Gemini API calls |
| `CORS_ORIGINS` | Prod: Yes | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated allowed frontend origins |
| `LEXFORGE_DATA_DIR` | Optional | `backend/data` | Directory for SQLite `lexforge.db` (use `/tmp/lexforge_data` or mounted disk) |
| `RATE_LIMIT_PER_MINUTE` | Optional | `240` | Sliding-window API rate limit per client |
| `TOKEN_TTL_HOURS` | Optional | `12` | Bearer token lifetime |
| `DATA_RETENTION_DAYS` | Optional | `365` | Retention policy metadata reported by `/api/settings` |

### Frontend (Vite)
| Variable | Required | Default | Purpose |
|---|---|---|---|
| `VITE_API_BASE_URL` | Split deploy: Yes | `""` (same-origin `/api`) | Backend origin URL (no trailing slash) |

---

## Production Auth & Persistence Path
- **Local / Hackathon Mode:** PBKDF2-HMAC-SHA256 (`260,000` iterations, per-user random salt) + HMAC-SHA256 signed bearer tokens (`auth.py`) backed by SQLite (`db.py`).
- **Google Cloud Production Path:** Replace `auth.py` bearer verification with Firebase Authentication ID token verification (Google JWKS) using `FIREBASE_PROJECT_ID` / `FIREBASE_WEB_API_KEY`, move persistence from SQLite to Firestore with tenant-scoped security rules, store `LEXFORGE_SECRET` and `GEMINI_API_KEY` in Secret Manager, and run Cloud Run with `--workers 1` (or Redis-backed rate limits when scaling beyond 1 instance).
