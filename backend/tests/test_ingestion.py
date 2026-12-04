from __future__ import annotations

from fastapi.testclient import TestClient

from app.ingestion.pdf_extractor import extract_pdf, validate_pdf_bytes
from tests.conftest import FEATURE


def _make_pdf(text: str) -> bytes:
    from io import BytesIO

    from reportlab.lib.pagesizes import letter
    from reportlab.pdfgen import canvas

    buf = BytesIO()
    c = canvas.Canvas(buf, pagesize=letter)
    for i, line in enumerate(text.split("\n")):
        c.drawString(50, 750 - i * 14, line)
    c.save()
    return buf.getvalue()


def test_validate_rejects_non_pdf():
    from app.ingestion.pdf_extractor import IngestionError

    try:
        validate_pdf_bytes(b"not a pdf at all")
    except IngestionError as exc:
        assert exc.code == "UNSUPPORTED_MEDIA"
    else:
        raise AssertionError("expected IngestionError")


def test_extract_sections_from_generated_pdf():
    pdf = _make_pdf(
        "Section 1. Definitions\nPersonal data means data about an individual.\n"
        "Section 2. Obligations\nThe controller shall implement security measures.\n"
    )
    result = extract_pdf(pdf)
    assert result["page_count"] >= 1
    assert result["checksum"].startswith("sha256:")
    assert len(result["sections"]) >= 2
    assert result["sections"][0]["section_number"].startswith("Section")


def test_upload_and_extract(auth_client: TestClient):
    pdf = _make_pdf(
        "Article 1. Scope\nThis instrument applies to processing activities.\n"
        "Article 2. Duties\nThe operator shall maintain a register of processing.\n"
    )
    project_id = auth_client.post(
        "/api/projects", json={"name": "Upload", "description": ""}
    ).json()["data"]["project"]["id"]
    res = auth_client.post(
        f"/api/projects/{project_id}/documents",
        files={"file": ("sample_act.pdf", pdf, "application/pdf")},
    )
    assert res.status_code == 200, res.text
    doc = res.json()["data"]["document"]
    assert doc["section_count"] >= 1
    assert doc["checksum"].startswith("sha256:")

    res = auth_client.get(f"/api/documents/{doc['id']}")
    assert res.status_code == 200
    assert res.json()["data"]["document"]["sections"]


def test_upload_rejects_non_pdf(auth_client: TestClient):
    project_id = auth_client.post(
        "/api/projects", json={"name": "Upload2", "description": ""}
    ).json()["data"]["project"]["id"]
    res = auth_client.post(
        f"/api/projects/{project_id}/documents",
        files={"file": ("malware.txt", b"hello", "text/plain")},
    )
    assert res.status_code == 415


def test_analysis_after_upload_does_not_break(auth_client: TestClient):
    pdf = _make_pdf("Section 1. Overview\nSome statutory wording about data retention periods.\n")
    project_id = auth_client.post(
        "/api/projects", json={"name": "Mix", "description": ""}
    ).json()["data"]["project"]["id"]
    auth_client.post(
        f"/api/projects/{project_id}/documents",
        files={"file": ("local_act.pdf", pdf, "application/pdf")},
    )
    res = auth_client.post(
        f"/api/projects/{project_id}/analyze",
        json={"feature_description": FEATURE, "jurisdictions": ["IN", "EU"]},
    )
    assert res.status_code == 200
