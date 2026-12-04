"""PDF ingestion: signature checks, extraction, section splitting, integrity."""
from __future__ import annotations

import hashlib
import io
import re
import time
from typing import Any

from ..database import db

MAX_PAGES = 800
MIN_CHARS_PER_PAGE_SCANNED = 40

SECTION_PATTERNS = [
    re.compile(r"^\s*(Article|SECTION|Section|Chapter|CHAPTER)\s+([0-9IVXLC]+)\b[.:-]?\s*(.*)$"),
    re.compile(r"^\s*([0-9]+)[.]\s+(.*)$"),
]


class IngestionError(Exception):
    def __init__(self, code: str, message: str):
        super().__init__(message)
        self.code = code
        self.message = message


def validate_pdf_bytes(data: bytes) -> None:
    if not data:
        raise IngestionError("VALIDATION_ERROR", "Empty upload.")
    if len(data) > 10 * 1024 * 1024:
        raise IngestionError("PAYLOAD_TOO_LARGE", "PDF exceeds the 10 MB limit.")
    if not data[:5].startswith(b"%PDF-"):
        raise IngestionError("UNSUPPORTED_MEDIA", "File is not a valid PDF (signature check failed).")


def extract_pdf(data: bytes) -> dict[str, Any]:
    validate_pdf_bytes(data)
    try:
        from pypdf import PdfReader
    except ImportError as exc:  # pragma: no cover
        raise IngestionError("INTERNAL", "pypdf is not installed") from exc

    started = time.monotonic()
    try:
        reader = PdfReader(io.BytesIO(data))
    except Exception as exc:  # noqa: BLE001 - malformed PDFs must be handled
        raise IngestionError("VALIDATION_ERROR", "Malformed or encrypted PDF.") from exc

    if len(reader.pages) > MAX_PAGES:
        raise IngestionError("PAYLOAD_TOO_LARGE", f"PDF exceeds {MAX_PAGES} pages.")

    pages: list[str] = []
    total_chars = 0
    for page in reader.pages:
        try:
            text = page.extract_text() or ""
        except Exception:  # noqa: BLE001 - parser errors on individual pages
            text = ""
        pages.append(text)
        total_chars += len(text)
        if time.monotonic() - started > 20:
            raise IngestionError("VALIDATION_ERROR", "PDF parsing timed out.")

    scanned = (total_chars / max(len(pages), 1)) < MIN_CHARS_PER_PAGE_SCANNED
    sections = split_sections(pages)
    checksum = "sha256:" + hashlib.sha256(data).hexdigest()
    return {
        "pages": pages,
        "page_count": len(pages),
        "scanned": scanned,
        "sections": sections,
        "checksum": checksum,
        "total_chars": total_chars,
    }


def split_sections(pages: list[str]) -> list[dict[str, Any]]:
    """Identify sections/articles while preserving page numbers and wording."""
    collected: list[dict[str, Any]] = []
    current: dict[str, Any] | None = None
    for idx, text in enumerate(pages, start=1):
        for line in text.splitlines():
            matched = None
            for pattern in SECTION_PATTERNS:
                m = pattern.match(line)
                if m:
                    matched = m
                    break
            if matched:
                if current and current["body"].strip():
                    collected.append(current)
                groups = matched.groups()
                if len(groups) == 3:
                    kind, number, heading = groups
                    section_number = f"{kind} {number}".strip()
                else:
                    section_number = groups[0]
                    heading = groups[1] if len(groups) > 1 else ""
                current = {
                    "section_number": section_number.strip(),
                    "heading": (heading or "").strip(),
                    "page_number": idx,
                    "body": line.strip(),
                }
            elif current is not None:
                current["body"] += "\n" + line
                current["page_number"] = idx
    if current and current["body"].strip():
        collected.append(current)

    results = []
    for i, sec in enumerate(collected, start=1):
        body = re.sub(r"\s+", " ", sec["body"]).strip()
        if len(body) < 20:
            continue
        results.append(
            {
                "section_key": f"UPLOAD-SEC-{i:03d}",
                "section_number": sec["section_number"],
                "heading": sec["heading"],
                "exact_text": body,
                "page_number": sec["page_number"],
            }
        )
    return results


def store_uploaded_document(
    project_id: str,
    user_id: str,
    filename: str,
    data: bytes,
    jurisdiction: str | None = None,
) -> dict[str, Any]:
    extracted = extract_pdf(data)
    safe_title = re.sub(r"[\\/:*?\"<>|]+", "_", filename)[:120]
    doc_id = db.new_id("DOC")
    db.execute(
        "INSERT INTO documents (id, owner_user_id, project_id, title, jurisdiction, source_url, "
        "document_type, retrieval_date, document_version, language, verification_status, "
        "extraction_status, checksum, is_corpus, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
        (
            doc_id,
            user_id,
            project_id,
            safe_title,
            jurisdiction,
            None,
            "uploaded_pdf",
            db.utcnow(),
            "V1-upload",
            "en",
            "unverified_upload",
            "scanned_ocr_required" if extracted["scanned"] else "extracted",
            extracted["checksum"],
            0,
            db.utcnow(),
        ),
    )
    for i, sec in enumerate(extracted["sections"], start=1):
        db.execute(
            "INSERT INTO sections (id, document_id, section_key, jurisdiction, instrument, "
            "section_number, heading, exact_text, page_number, source_url, document_version, "
            "retrieval_date, verification_status, version) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1)",
            (
                db.new_id("SEC"),
                doc_id,
                f"{doc_id}-SEC-{i:03d}",
                jurisdiction,
                safe_title,
                sec["section_number"],
                sec["heading"],
                sec["exact_text"],
                sec["page_number"],
                None,
                "V1-upload",
                db.utcnow(),
                "unverified_upload",
            ),
        )
    return get_document(doc_id)


def get_document(doc_id: str) -> dict[str, Any] | None:
    doc = db.query_one("SELECT * FROM documents WHERE id = ?", (doc_id,))
    if not doc:
        return None
    sections = db.query(
        "SELECT section_key AS section_id, jurisdiction, instrument, section_number, heading, "
        "exact_text, page_number, source_url, document_version, retrieval_date, verification_status "
        "FROM sections WHERE document_id = ? ORDER BY section_key",
        (doc_id,),
    )
    doc["sections"] = sections
    doc["section_count"] = len(sections)
    return doc
