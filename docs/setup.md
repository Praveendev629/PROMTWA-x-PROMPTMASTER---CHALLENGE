# LexForge setup

## Prerequisites
- Python 3.11+ (tested on 3.13)
- Node 20+ (tested on 22)
- Optional: Gemini API key from https://aistudio.google.com/

## Local run (two terminals)

```powershell
# Terminal 1 — backend (http://localhost:8000)
cd backend
pip install -r requirements.txt
python -m uvicorn app.main:app --port 8000
```

```powershell
# Terminal 2 — frontend (http://localhost:5173)
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 — register, create a project, run the India+EU banking demo.

## Single-server mode (built SPA served by FastAPI)

```powershell
cd frontend && npm run build
cd ../backend && python -m uvicorn app.main:app --port 8000
```
Open http://localhost:8000 (SPA + API same origin).

## Gemini mode
Set `GEMINI_API_KEY` in the environment before starting the backend.
Without it the app runs in deterministic **offline** mode (shown in Settings → API health).
Gemini is used only to rank candidate sections and draft narrative text; quotations,
classifications and verification stay deterministic.

## Tests

```powershell
cd backend && python -m pytest -q          # 26 tests
cd frontend && npm run build               # tsc strict + vite build
cd frontend && npm test                    # vitest unit tests
```

## Database
SQLite at `backend/data/lexforge.db` (auto-created, corpus seeded on first start).
Delete the file to reset all local data.
