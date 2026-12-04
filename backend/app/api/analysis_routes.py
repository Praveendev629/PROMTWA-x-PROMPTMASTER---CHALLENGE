"""Analysis, verification, amendment, report and corpus routes."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel, Field

from ..agents.orchestrator import run_pipeline
from ..amendments.simulator import inject_amendment, list_amendments
from ..citations.verifier import verify_claim
from ..database import db, seed
from ..reports.generator import build_report, render_pdf, render_standalone_html
from ..security.auth import get_current_user
from .helpers import ok
from .project_routes import _owned_project

router = APIRouter(prefix="/api", tags=["analysis"])

VALID_JURISDICTIONS = {"IN", "EU", "US-CA"}


class AnalyzeIn(BaseModel):
    feature_description: str = Field(min_length=30, max_length=8000)
    jurisdictions: list[str] = Field(min_length=1, max_length=6)


class VerifyIn(BaseModel):
    claim_text: str = Field(min_length=3, max_length=4000)
    section_id: str = Field(min_length=3, max_length=120)
    exact_quote: str = Field(min_length=3, max_length=8000)
    source_url: str | None = Field(default=None, max_length=500)


class AmendmentIn(BaseModel):
    section_id: str = Field(min_length=3, max_length=120)
    simulated_text: str = Field(min_length=20, max_length=20000)
    label: str = Field(default="Hypothetical amendment", max_length=200)
    rationale: str = Field(default="", max_length=2000)


def _run_summary(row: dict) -> dict:
    return {
        "id": row["id"],
        "project_id": row["project_id"],
        "feature_description": row["feature_description"],
        "jurisdictions": db.loads(row["jurisdictions"]),
        "status": row["status"],
        "created_at": row["created_at"],
        "conflict_count": row.get("conflict_count", 0),
        "claim_count": row.get("claim_count", 0),
    }


def _load_run(run_id: str, user: dict) -> tuple[dict, dict, dict]:
    row = db.query_one("SELECT * FROM runs WHERE id = ?", (run_id,))
    if not row:
        raise HTTPException(status_code=404, detail="Run not found")
    project = _owned_project(row["project_id"], user)
    result = db.loads(row.get("result")) or {}
    return row, project, result


@router.post("/projects/{project_id}/analyze")
def analyze(project_id: str, payload: AnalyzeIn, user: dict = Depends(get_current_user)):
    _owned_project(project_id, user)
    jurs = [j.strip() for j in payload.jurisdictions if j.strip() in VALID_JURISDICTIONS]
    if not jurs:
        raise HTTPException(status_code=422, detail="Select at least one supported jurisdiction")
    if len(payload.feature_description.strip()) < 30:
        raise HTTPException(status_code=422, detail="Feature description must be at least 30 characters")

    run_id = db.new_id("RUN")
    db.execute(
        "INSERT INTO runs (id, project_id, user_id, feature_description, jurisdictions, status, created_at) "
        "VALUES (?,?,?,?,?,'running',?)",
        (run_id, project_id, user["id"], payload.feature_description.strip(), db.dumps(jurs), db.utcnow()),
    )
    try:
        result = run_pipeline(payload.feature_description.strip(), jurs, run_id=run_id)
        for log in result["agent_logs"]:
            db.execute(
                "INSERT INTO agent_logs (run_id, agent, status, started_ms, duration_ms, summary) "
                "VALUES (?,?,?,?,?,?)",
                (run_id, log["agent"], log["status"], log["started_ms"], log["duration_ms"], log["summary"]),
            )
        db.execute(
            "UPDATE runs SET status = 'completed', completed_at = ?, result = ? WHERE id = ?",
            (db.utcnow(), db.dumps(result), run_id),
        )
    except Exception as exc:  # noqa: BLE001 - persist failure state for the UI
        db.execute(
            "UPDATE runs SET status = 'failed', completed_at = ?, result = ? WHERE id = ?",
            (db.utcnow(), db.dumps({"error": str(exc), "agent_logs": []}), run_id),
        )
        raise HTTPException(status_code=500, detail="Analysis failed to complete") from exc

    row = db.query_one("SELECT * FROM runs WHERE id = ?", (run_id,))
    summary = _run_summary(row)
    summary["conflict_count"] = len(result["conflicts"])
    summary["claim_count"] = len(result["claims"])
    return ok({"run": summary})


@router.get("/projects/{project_id}/runs")
def list_runs(project_id: str, user: dict = Depends(get_current_user)):
    _owned_project(project_id, user)
    rows = db.query("SELECT * FROM runs WHERE project_id = ? ORDER BY created_at DESC", (project_id,))
    out = []
    for row in rows:
        summary = _run_summary(row)
        result = db.loads(row.get("result")) or {}
        summary["conflict_count"] = len(result.get("conflicts", []))
        summary["claim_count"] = len(result.get("claims", []))
        out.append(summary)
    return ok({"runs": out})


@router.get("/runs/{run_id}")
def get_run(run_id: str, user: dict = Depends(get_current_user)):
    row, _project, result = _load_run(run_id, user)
    logs = db.query(
        "SELECT agent, status, started_ms, duration_ms, summary FROM agent_logs WHERE run_id = ? ORDER BY id",
        (run_id,),
    )
    data = _run_summary(row)
    data.update(
        {
            "obligations": result.get("obligations", []),
            "claims": result.get("claims", []),
            "conflicts": result.get("conflicts", []),
            "architecture": result.get(
                "architecture",
                {"nodes": [], "edges": [], "controls": [], "data_flows": [], "residual_risks": [], "summary": ""},
            ),
            "agent_logs": logs,
            "evidence": result.get("evidence", []),
            "quality": result.get("quality", {}),
            "conflict_summary": result.get("conflict_summary", ""),
        }
    )
    data["conflict_count"] = len(data["conflicts"])
    data["claim_count"] = len(data["claims"])
    return ok({"run": data})


@router.post("/verify-claim")
def verify(payload: VerifyIn, user: dict = Depends(get_current_user)):
    verdict = verify_claim(
        claim_text=payload.claim_text,
        section_key=payload.section_id,
        exact_quote=payload.exact_quote,
        source_url=payload.source_url,
    )
    return ok(verdict)


@router.post("/runs/{run_id}/amendments")
def amend(run_id: str, payload: AmendmentIn, user: dict = Depends(get_current_user)):
    _load_run(run_id, user)
    try:
        result = inject_amendment(
            run_id, payload.section_id, payload.simulated_text, payload.label, payload.rationale
        )
    except KeyError:
        raise HTTPException(status_code=404, detail="Section or run not found") from None
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return ok(result)


@router.get("/projects/{project_id}/amendments")
def amendments(project_id: str, user: dict = Depends(get_current_user)):
    _owned_project(project_id, user)
    return ok({"amendments": list_amendments(project_id)})


def _report_for(run_id: str, user: dict) -> dict:
    row, project, result = _load_run(run_id, user)
    if row["status"] != "completed":
        raise HTTPException(status_code=409, detail="Run has not completed")
    return build_report(row, project, result)


@router.get("/runs/{run_id}/report")
def report_json(run_id: str, user: dict = Depends(get_current_user)):
    return ok({"report": _report_for(run_id, user)})


@router.get("/runs/{run_id}/report.html")
def report_html(run_id: str, user: dict = Depends(get_current_user)):
    report = _report_for(run_id, user)
    return Response(
        content=render_standalone_html(report),
        media_type="text/html; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="lexforge-report-{run_id}.html"'},
    )


@router.get("/runs/{run_id}/report.pdf")
def report_pdf(run_id: str, user: dict = Depends(get_current_user)):
    report = _report_for(run_id, user)
    pdf = render_pdf(report)
    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="lexforge-report-{run_id}.pdf"'},
    )


@router.get("/corpus")
def corpus(user: dict = Depends(get_current_user)):
    return ok({"documents": seed.corpus_documents(with_sections=False)})


@router.get("/corpus/{doc_id}")
def corpus_document(doc_id: str, user: dict = Depends(get_current_user)):
    row = db.query_one("SELECT id FROM documents WHERE id = ? AND is_corpus = 1", (doc_id,))
    if not row:
        raise HTTPException(status_code=404, detail="Corpus document not found")
    docs = seed.corpus_documents(with_sections=True)
    match = next((d for d in docs if d["id"] == doc_id), None)
    return ok({"document": match})
