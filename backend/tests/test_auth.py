from __future__ import annotations

import uuid

from fastapi.testclient import TestClient


def test_register_login_me(client: TestClient):
    email = f"a_{uuid.uuid4().hex[:8]}@test.dev"
    res = client.post("/api/auth/register", json={"email": email, "password": "password123", "name": "Ada"})
    assert res.status_code == 200
    body = res.json()
    assert body["ok"] is True
    token = body["data"]["token"]

    res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    assert res.json()["data"]["user"]["email"] == email

    res = client.post("/api/auth/login", json={"email": email, "password": "password123"})
    assert res.status_code == 200
    assert res.json()["ok"] is True


def test_register_rejects_duplicate_email(client: TestClient):
    email = f"dup_{uuid.uuid4().hex[:8]}@test.dev"
    first = client.post("/api/auth/register", json={"email": email, "password": "password123", "name": "Ada"})
    assert first.status_code == 200
    second = client.post("/api/auth/register", json={"email": email.upper(), "password": "password123", "name": "Ada"})
    assert second.status_code == 409
    assert second.json()["error"]["code"] == "CONFLICT"


def test_register_rejects_weak_password(client: TestClient):
    res = client.post("/api/auth/register", json={"email": "w@x.dev", "password": "short", "name": "W"})
    assert res.status_code == 422
    assert res.json()["error"]["code"] == "VALIDATION_ERROR"


def test_login_rejects_bad_credentials(client: TestClient):
    res = client.post("/api/auth/login", json={"email": "nobody@test.dev", "password": "wrongpass1"})
    assert res.status_code == 401
    assert res.json()["error"]["code"] == "UNAUTHENTICATED"


def test_missing_token_rejected(client: TestClient):
    res = client.get("/api/projects")
    assert res.status_code == 401
    assert res.json()["error"]["code"] == "UNAUTHENTICATED"


def test_invalid_token_rejected(client: TestClient):
    res = client.get("/api/projects", headers={"Authorization": "Bearer not.a.token"})
    assert res.status_code == 401
