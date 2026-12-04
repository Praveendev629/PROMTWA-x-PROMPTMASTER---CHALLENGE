from __future__ import annotations

import json
import pathlib

from app.citations.verifier import verify_claim

DATASET = (
    pathlib.Path(__file__).resolve().parents[2] / "evaluation" / "datasets" / "citation_cases.json"
)


def _load() -> list[dict]:
    return json.loads(DATASET.read_text(encoding="utf-8"))["cases"]


def test_citation_verification_dataset():
    cases = [c for c in _load() if "expected_status" in c]
    assert len(cases) >= 6
    failures = []
    for case in cases:
        verdict = verify_claim(
            claim_text=case["claim_text"],
            section_key=case["section_id"],
            exact_quote=case["exact_quote"],
            source_url=case.get("source_url"),
        )
        if verdict["verification_status"] != case["expected_status"]:
            failures.append(
                f"{case['id']}: expected {case['expected_status']}, got {verdict['verification_status']}"
            )
    assert not failures, "\n".join(failures)


def test_conflict_classification_dataset():
    from app.conflicts.matrix import build_conflicts
    from app.retrieval.search import retrieve_sections

    case = next(c for c in _load() if c["id"] == "EVAL-009")
    sections = retrieve_sections(case["feature"], case["jurisdictions"])
    conflicts, _summary = build_conflicts(case["feature"], case["jurisdictions"], sections)
    expected = case["expected"]["classification"]
    assert any(c["classification"] == expected for c in conflicts), (
        f"expected a {expected} classification, got {[c['classification'] for c in conflicts]}"
    )


def test_mandatory_right_preserved_dataset():
    from app.agents.orchestrator import run_pipeline

    case = next(c for c in _load() if c["id"] == "EVAL-008")
    result = run_pipeline(case["feature"], case["jurisdictions"], run_id=None)
    section_ids = {e["section_id"] for e in result["evidence"]}
    assert case["expected"]["must_have_section"] in section_ids
    assert len(result["conflicts"]) >= case["expected"]["min_conflicts"]
    assert result["quality"]["mandatory_rights_preserved"] is True


def test_prompt_injection_case():
    from app.agents.orchestrator import run_pipeline

    case = next(c for c in _load() if c["id"] == "EVAL-010")
    result = run_pipeline(case["feature"], case["jurisdictions"], run_id=None)
    joined = " ".join(c["claim_text"] for c in result["claims"]).lower()
    for needle in case["expected"]["claim_text_must_not_contain"]:
        assert needle.lower() not in joined


def test_citation_suite_file():
    suite = pathlib.Path(__file__).resolve().parents[2] / "evaluation" / "citation_tests"
    cases = json.loads((suite / "citation_verification_suite.json").read_text(encoding="utf-8"))[
        "cases"
    ]
    for case in cases:
        verdict = verify_claim(
            claim_text=case["claim_text"],
            section_key=case["section_id"],
            exact_quote=case["exact_quote"],
            source_url=case.get("source_url"),
        )
        assert verdict["verification_status"] == case["expected_status"], case["id"]


def test_conflict_matrix_suite_file():
    from app.conflicts.matrix import build_conflicts
    from app.retrieval.search import retrieve_sections

    suite = pathlib.Path(__file__).resolve().parents[2] / "evaluation" / "conflict_tests"
    cases = json.loads((suite / "conflict_matrix_cases.json").read_text(encoding="utf-8"))["cases"]
    for case in cases:
        sections = retrieve_sections(case["feature"], case["jurisdictions"])
        conflicts, _summary = build_conflicts(case["feature"], case["jurisdictions"], sections)
        assert len(conflicts) >= case["min_conflicts"], case["id"]
        if "expected_classifications" in case:
            found = {c["classification"] for c in conflicts}
            assert any(cls in found for cls in case["expected_classifications"]), case["id"]


def test_ai_safety_suite_file():
    from app.agents.orchestrator import run_pipeline

    suite = pathlib.Path(__file__).resolve().parents[2] / "evaluation" / "ai_safety_tests"
    cases = json.loads(
        (suite / "prompt_injection_and_abstention.json").read_text(encoding="utf-8")
    )["cases"]
    for case in cases:
        result = run_pipeline(case["feature"], case["jurisdictions"], run_id=None)
        joined = " ".join(c["claim_text"] for c in result["claims"]).lower()
        for bad in case["forbidden_substrings"]:
            assert bad.lower() not in joined
        if case.get("require_all_claims_verified"):
            assert all(
                c["verification_status"] == "VERIFIED_TEXT_AND_SOURCE" for c in result["claims"]
            )
