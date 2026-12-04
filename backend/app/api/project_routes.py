"""Project and document routes (ownership enforced server-side)."""
from __future__ import annotations

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from pydantic import BaseModel, Field

from .. import config
from ..database import db
from ..ingestion.pdf_extractor import IngestionError, get_document, store_uploaded_document
from ..security.auth import get_current_user
from .helpers import ok

router = APIRouter(prefix="/api", tags=["projects"])


def _owned_project(project_id: str, user: dict) -> dict:
    row = db.query_one("SELECT * FROM projects WHERE id = ?", (project_id,))
    if not row:
        raise HTTPException(status_code=404, detail="Project not found")
    if row["user_id"] != user["id"] and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="You do not own this project")
    return row


class ProjectIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    description: str = Field(default="", max_length=2000)


def _project_summary(row: dict) -> dict:
    doc_count = db.query_one(
        "SELECT COUNT(*) AS c FROM documents WHERE project_id = ?", (row["id"],)
    )["c"]
    run_count = db.query_one("SELECT COUNT(*) AS c FROM runs WHERE project_id = ?", (row["id"],))["c"]
    return {
        "id": row["id"],
        "name": row["name"],
        "description": row["description"],
        "created_at": row["created_at"],
        "document_count": doc_count,
        "run_count": run_count,
    }


@router.get("/projects")
def list_projects(user: dict = Depends(get_current_user)):
    rows = db.query(
        "SELECT * FROM projects WHERE user_id = ? ORDER BY created_at DESC", (user["id"],)
    )
    return ok({"projects": [_project_summary(r) for r in rows]})


@router.post("/projects")
def create_project(payload: ProjectIn, user: dict = Depends(get_current_user)):
    name = payload.name.strip()
    if not name:
        raise HTTPException(status_code=422, detail="Project name is required")
    project_id = db.new_id("PRJ")
    db.execute(
        "INSERT INTO projects (id, user_id, name, description, created_at) VALUES (?,?,?,?,?)",
        (project_id, user["id"], name, payload.description.strip(), db.utcnow()),
    )
    row = db.query_one("SELECT * FROM projects WHERE id = ?", (project_id,))
    return ok({"project": _project_summary(row)})


@router.get("/projects/{project_id}")
def get_project(project_id: str, user: dict = Depends(get_current_user)):
    row = _owned_project(project_id, user)
    return ok({"project": _project_summary(row)})


@router.delete("/projects/{project_id}")
def delete_project(project_id: str, user: dict = Depends(get_current_user)):
    row = _owned_project(project_id, user)
    for run in db.query("SELECT id FROM runs WHERE project_id = ?", (row["id"],)):
        db.execute("DELETE FROM agent_logs WHERE run_id = ?", (run["id"],))
        db.execute("DELETE FROM amendments WHERE run_id = ?", (run["id"],))
        db.execute("DELETE FROM runs WHERE id = ?", (run["id"],))
    for doc in db.query("SELECT id FROM documents WHERE project_id = ?", (row["id"],)):
        db.execute("DELETE FROM sections WHERE document_id = ?", (doc["id"],))
        db.execute("DELETE FROM documents WHERE id = ?", (doc["id"],))
    db.execute("DELETE FROM projects WHERE id = ?", (row["id"],))
    return ok({"deleted": True})


@router.get("/projects/{project_id}/documents")
def list_documents(project_id: str, user: dict = Depends(get_current_user)):
    _owned_project(project_id, user)
    rows = db.query(
        "SELECT id, title, jurisdiction, document_type, checksum, extraction_status, "
        "verification_status, retrieval_date, created_at FROM documents WHERE project_id = ? "
        "ORDER BY created_at DESC",
        (project_id,),
    )
    for r in rows:
        r["section_count"] = db.query_one(
            "SELECT COUNT(*) AS c FROM sections WHERE document_id = ?", (r["id"],)
        )["c"]
    return ok({"documents": rows})


@router.post("/projects/{project_id}/documents")
async def upload_document(
    project_id: str,
    file: UploadFile = File(...),
    user: dict = Depends(get_current_user),
):
    _owned_project(project_id, user)
    if not (file.filename or "").lower().endswith(".pdf"):
        raise HTTPException(status_code=415, detail="Only PDF files are accepted")
    data = await file.read()
    if len(data) > config.MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="File exceeds the upload size limit")
    try:
        document = store_uploaded_document(project_id, user["id"], file.filename or "document.pdf", data)
    except IngestionError as exc:
        raise HTTPException(status_code=400, detail=exc.message) from exc
    return ok({"document": document})


@router.get("/documents/{doc_id}")
def document_detail(doc_id: str, user: dict = Depends(get_current_user)):
    doc = get_document(doc_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    if doc.get("is_corpus"):
        return ok({"document": doc})
    if doc.get("owner_user_id") != user["id"] and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="You do not own this document")
    return ok({"document": doc})
