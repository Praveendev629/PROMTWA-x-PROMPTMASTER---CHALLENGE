from __future__ import annotations

import uuid

from fastapi.testclient import TestClient

from tests.conftest import FEATURE


def test_project_crud_and_isolation(client: TestClient, auth_client: TestClient):
    res = auth_client.post("/api/projects", json={"name": "Bank", "description": "d"})
    assert res.status_code == 200
    project_id = res.json()["data"]["project"]["id"]

    res = auth_client.get("/api/projects")
    assert any(p["id"] == project_id for p in res.json()["data"]["projects"])

    res = auth_client.get(f"/api/projects/{project_id}")
    assert res.status_code == 200

    # second user must not access the project (IDOR)
    email = f"other_{uuid.uuid4().hex[:8]}@test.dev"
    res = client.post("/api/auth/register", json={"email": email, "password": "password123", "name": "O"})
    other_headers = {"Authorization": f"Bearer {res.json()['data']['token']}"}
    res = client.get(f"/api/projects/{project_id}", headers=other_headers)
    assert res.status_code == 403
    assert res.json()["error"]["code"] == "FORBIDDEN"
    res = client.get("/api/runs/RUN-none", headers=other_headers)
    assert res.status_code in (403, 404)

    res = auth_client.delete(f"/api/projects/{project_id}")
    assert res.status_code == 200
    res = auth_client.get(f"/api/projects/{project_id}")
    assert res.status_code == 404


def test_analyze_and_run_shapes(auth_client: TestClient):
    project_id = auth_client.post(
        "/api/projects", json={"name": "P", "description": ""}
    ).json()["data"]["project"]["id"]

    res = auth_client.post(
        f"/api/projects/{project_id}/analyze",
        json={"feature_description": FEATURE, "jurisdictions": ["IN", "EU"]},
    )
    assert res.status_code == 200, res.text
    run = res.json()["data"]["run"]
    assert run["status"] == "completed"

    res = auth_client.get(f"/api/runs/{run['id']}")
    detail = res.json()["data"]["run"]
    assert len(detail["evidence"]) >= 4
    assert len(detail["obligations"]) >= 8
    assert len(detail["claims"]) >= 8
    assert {c["classification"] for c in detail["conflicts"]} <= {
        "DIRECT_CONFLICT",
        "APPARENT_CONFLICT",
        "CONDITIONAL_CONFLICT",
        "NO_CONFLICT_ESTABLISHED",
        "INSUFFICIENT_EVIDENCE",
    }
    assert any(c["classification"] == "CONDITIONAL_CONFLICT" for c in detail["conflicts"])
    assert detail["architecture"]["controls"]
    assert all(log["status"] == "ok" for log in detail["agent_logs"])
    assert all(c["verification_status"] == "VERIFIED_TEXT_AND_SOURCE" for c in detail["claims"])

    res = auth_client.post(
        f"/api/projects/{project_id}/analyze",
        json={"feature_description": "too short", "jurisdictions": ["IN"]},
    )
    assert res.status_code in (422, 400)


def test_analyze_requires_valid_jurisdiction(auth_client: TestClient):
    project_id = auth_client.post(
        "/api/projects", json={"name": "P2", "description": ""}
    ).json()["data"]["project"]["id"]
    res = auth_client.post(
        f"/api/projects/{project_id}/analyze",
        json={"feature_description": FEATURE, "jurisdictions": ["XX"]},
    )
    assert res.status_code == 422
