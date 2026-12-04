from __future__ import annotations

from fastapi.testclient import TestClient

from tests.conftest import FEATURE


def test_amendment_impact_and_reports(auth_client: TestClient):
    project_id = auth_client.post(
        "/api/projects", json={"name": "Amend", "description": ""}
    ).json()["data"]["project"]["id"]
    run_id = auth_client.post(
        f"/api/projects/{project_id}/analyze",
        json={"feature_description": FEATURE, "jurisdictions": ["IN", "EU"]},
    ).json()["data"]["run"]["id"]
    section_id = "IN-DPDP-SECTION-016-V1"

    res = auth_client.post(
        f"/api/runs/{run_id}/amendments",
        json={
            "section_id": section_id,
            "simulated_text": (
                "HYPOTHETICAL SIMULATION: The Central Government shall absolutely prohibit all "
                "transfer of personal data outside India by any Data Fiduciary, with no exceptions."
            ),
            "label": "Absolute localization (simulated)",
            "rationale": "Test impact analysis",
        },
    )
    assert res.status_code == 200, res.text
    data = res.json()["data"]
    assert data["amendment"]["simulated"] is True
    impact = data["impact"]
    assert impact["changed_sections"] == [section_id]
    assert impact["affected_obligations"]
    assert impact["affected_conflicts"]
    assert impact["rerun_agents"]
    assert "HYPOTHETICAL" in impact["impact_report"].upper()
    assert impact["before_after"]["before"]["text"]
    assert impact["before_after"]["after"]["simulated"] is True

    # duplicate identical text rejected
    res = auth_client.post(
        f"/api/runs/{run_id}/amendments",
        json={
            "section_id": section_id,
            "simulated_text": "HYPOTHETICAL SIMULATION: The Central Government shall absolutely prohibit all transfer of personal data outside India by any Data Fiduciary, with no exceptions.",
            "label": "dup",
            "rationale": "",
        },
    )
    assert res.status_code == 422

    # amendment listing
    res = auth_client.get(f"/api/projects/{project_id}/amendments")
    assert res.status_code == 200
    assert len(res.json()["data"]["amendments"]) >= 1

    # reports still generate after amendment
    res = auth_client.get(f"/api/runs/{run_id}/report")
    assert res.status_code == 200
    report = res.json()["data"]["report"]
    assert report["sections"]
    assert "does not constitute formal legal advice" in report["disclaimer"]

    res = auth_client.get(f"/api/runs/{run_id}/report.pdf")
    assert res.status_code == 200
    assert res.headers["content-type"] == "application/pdf"
    assert res.content[:5] == b"%PDF-"

    res = auth_client.get(f"/api/runs/{run_id}/report.html")
    assert res.status_code == 200
    assert b"<!doctype html>" in res.content
