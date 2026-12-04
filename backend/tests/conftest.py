from __future__ import annotations

import os
import pathlib
import sys
import tempfile

os.environ.setdefault("LEXFORGE_DATA_DIR", tempfile.mkdtemp(prefix="lexforge_test_"))
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


@pytest.fixture()
def client() -> TestClient:
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture()
def auth_client(client: TestClient):
    import uuid

    email = f"user_{uuid.uuid4().hex[:10]}@test.dev"
    res = client.post(
        "/api/auth/register",
        json={"email": email, "password": "password123", "name": "Test User"},
    )
    assert res.status_code == 200, res.text
    token = res.json()["data"]["token"]
    client.headers.update({"Authorization": f"Bearer {token}"})
    yield client
    client.headers.pop("Authorization", None)


FEATURE = (
    "International banking application stores customer information in a regional data center "
    "in India while overseas security auditors require remote access to certain records for "
    "annual assurance audits, with erasure requests and breach notification workflows."
)
