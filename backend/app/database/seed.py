"""Seed verified corpus JSON files into SQLite at startup (idempotent)."""
from __future__ import annotations

import hashlib
import json
from typing import Any

from .. import config
from ..database import db


def _checksum(payload: bytes) -> str:
    return "sha256:" + hashlib.sha256(payload).hexdigest()


def seed_corpus() -> int:
    if not config.CORPUS_DIR.exists():
        return 0
    seeded = 0
    for path in sorted(config.CORPUS_DIR.rglob("*.json")):
        raw = path.read_bytes()
        try:
            doc: dict[str, Any] = json.loads(raw.decode("utf-8"))
        except (json.JSONDecodeError, UnicodeDecodeError):
            continue
        existing = db.query_one("SELECT id FROM documents WHERE id = ?", (doc["id"],))
        if existing:
            continue
        checksum = doc.get("checksum") or _checksum(raw)
        if checksum.endswith("pending-generation"):
            checksum = _checksum(raw)
        db.execute(
            "INSERT INTO documents (id, owner_user_id, project_id, title, jurisdiction, issuing_authority, "
            "source_url, document_type, publication_date, effective_date, commencement_status, retrieval_date, "
            "document_version, language, verification_status, extraction_status, checksum, is_corpus, created_at) "
            "VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)",
            (
                doc["id"], None, None, doc["title"], doc["jurisdiction"], doc.get("issuing_authority"),
                doc.get("source_url"), doc.get("document_type"), doc.get("publication_date"),
                doc.get("effective_date"), doc.get("commencement_status"), doc.get("retrieval_date"),
                doc.get("document_version"), doc.get("language"), doc.get("verification_status"),
                doc.get("extraction_status"), checksum, db.utcnow(),
            ),
        )
        for sec in doc.get("sections", []):
            db.execute(
                "INSERT INTO sections (id, document_id, section_key, jurisdiction, instrument, section_number, "
                "heading, exact_text, page_number, source_url, document_version, retrieval_date, "
                "verification_status, version) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1)",
                (
                    db.new_id("SEC"), doc["id"], sec["section_id"], sec.get("jurisdiction"),
                    sec.get("instrument"), sec.get("section_number"), sec.get("heading"),
                    sec.get("exact_text"), sec.get("page_number"), sec.get("source_url"),
                    sec.get("document_version"), sec.get("retrieval_date"),
                    sec.get("verification_status", "verified"),
                ),
            )
        seeded += 1
    return seeded


def corpus_documents(with_sections: bool = False) -> list[dict[str, Any]]:
    rows = db.query(
        "SELECT id, title, jurisdiction, issuing_authority, source_url, document_type, "
        "publication_date, effective_date, commencement_status, retrieval_date, document_version, "
        "language, verification_status, checksum, created_at FROM documents WHERE is_corpus = 1 ORDER BY jurisdiction, title"
    )
    for row in rows:
        sections = db.query(
            "SELECT section_key AS section_id, jurisdiction, instrument, section_number, heading, "
            "exact_text, page_number, source_url, document_version, retrieval_date, verification_status "
            "FROM sections WHERE document_id = ? AND superseded_by IS NULL ORDER BY section_number",
            (row["id"],),
        )
        row["section_count"] = len(sections)
        if with_sections:
            row["sections"] = sections
        else:
            row.pop("sections", None)
    return rows
