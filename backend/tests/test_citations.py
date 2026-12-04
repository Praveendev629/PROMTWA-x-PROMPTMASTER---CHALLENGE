from __future__ import annotations

from fastapi.testclient import TestClient

from app.citations.verifier import verify_claim


def test_verified_quote_passes():
    verdict = verify_claim(
        claim_text="Controller must notify the supervisory authority no later than 72 hours after becoming aware of a breach.",
        section_key="EU-GDPR-ARTICLE-033-V1",
        exact_quote="not later than 72 hours after having become aware of it",
    )
    assert verdict["verification_status"] == "VERIFIED_TEXT_AND_SOURCE"
    assert verdict["quote_matches"] is True


def test_fabricated_quote_rejected():
    verdict = verify_claim(
        claim_text="All international transfers are permanently prohibited.",
        section_key="EU-GDPR-ARTICLE-044-V1",
        exact_quote="Transfers are permanently prohibited by this imaginary clause.",
    )
    assert verdict["verification_status"] == "QUOTATION_MISMATCH"


def test_invalid_section_rejected():
    verdict = verify_claim(
        claim_text="Anything.",
        section_key="EU-GDPR-ARTICLE-999-V1",
        exact_quote="whatever",
    )
    assert verdict["verification_status"] == "INVALID_SECTION"


def test_unsupported_claim_flagged():
    verdict = verify_claim(
        claim_text="Zebras are a protected category of financial instrument under this article about transfers.",
        section_key="EU-GDPR-ARTICLE-044-V1",
        exact_quote="Any transfer of personal data which are undergoing processing",
    )
    assert verdict["verification_status"] == "VERIFIED_CITATION_BUT_UNSUPPORTED_CLAIM"


def test_source_url_mismatch_rejected():
    verdict = verify_claim(
        claim_text="Controller must notify breach to supervisory authority within 72 hours where feasible.",
        section_key="EU-GDPR-ARTICLE-033-V1",
        exact_quote="not later than 72 hours after having become aware of it",
        source_url="https://evil.example.com/fake-official",
    )
    assert verdict["verification_status"] == "UNVERIFIED_SOURCE"


def test_verify_endpoint(auth_client: TestClient):
    res = auth_client.post(
        "/api/verify-claim",
        json={
            "claim_text": "Data subjects have a right to erasure of their personal data.",
            "section_id": "EU-GDPR-ARTICLE-017-V1",
            "exact_quote": "the right to obtain from the controller the erasure of personal data",
        },
    )
    assert res.status_code == 200
    assert res.json()["data"]["verification_status"] == "VERIFIED_TEXT_AND_SOURCE"

    res = auth_client.post(
        "/api/verify-claim",
        json={
            "claim_text": "Everything is allowed.",
            "section_id": "EU-GDPR-ARTICLE-017-V1",
            "exact_quote": "completely made up quotation text",
        },
    )
    assert res.json()["data"]["verification_status"] == "QUOTATION_MISMATCH"
