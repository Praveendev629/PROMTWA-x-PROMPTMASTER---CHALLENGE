"""Deterministic citation verification.

Rules (PART 6): exact section lookup, exact quotation matching against the
retrieved statutory text, source/version consistency, and a separate
claim-support heuristic. Semantic support never upgrades a failed quote check.
"""
from __future__ import annotations

import re
from typing import Any

from ..database import db

VERIFIED_TEXT_AND_SOURCE = "VERIFIED_TEXT_AND_SOURCE"
VERIFIED_CITATION_UNSUPPORTED_CLAIM = "VERIFIED_CITATION_BUT_UNSUPPORTED_CLAIM"
UNVERIFIED_SOURCE = "UNVERIFIED_SOURCE"
INVALID_SECTION = "INVALID_SECTION"
QUOTATION_MISMATCH = "QUOTATION_MISMATCH"
OUTDATED_VERSION = "OUTDATED_VERSION"
INSUFFICIENT_EVIDENCE = "INSUFFICIENT_EVIDENCE"
REQUIRES_HUMAN_REVIEW = "REQUIRES_HUMAN_REVIEW"

_STOPWORDS = {
    "the", "a", "an", "and", "or", "of", "to", "in", "for", "on", "by", "is",
    "are", "be", "shall", "must", "may", "with", "that", "this", "as", "at",
    "from", "any", "all", "not", "no", "it", "its", "such", "their", "his",
    "her", "who", "which", "what", "when", "where", "how", "will", "can",
}


def normalize(text: str) -> str:
    text = text.replace("’", "'").replace("‘", "'")
    text = text.replace("“", '"').replace("”", '"')
    text = text.replace("—", "-").replace("–", "-")
    text = re.sub(r"\s+", " ", text)
    return text.strip().lower()


def _tokens(text: str) -> set[str]:
    return {
        t for t in re.findall(r"[a-z0-9]+", normalize(text)) if len(t) > 2 and t not in _STOPWORDS
    }


def claim_support_ratio(claim_text: str, source_text: str) -> float:
    """Fraction of meaningful claim tokens present in the source text."""
    claim_tokens = _tokens(claim_text)
    if not claim_tokens:
        return 0.0
    source_tokens = _tokens(source_text)
    return len(claim_tokens & source_tokens) / len(claim_tokens)


def find_section(section_key: str) -> dict[str, Any] | None:
    return db.query_one(
        "SELECT * FROM sections WHERE section_key = ? AND superseded_by IS NULL "
        "ORDER BY version DESC LIMIT 1",
        (section_key,),
    )


def verify_claim(
    claim_text: str,
    section_key: str,
    exact_quote: str,
    source_url: str | None = None,
    document_version: str | None = None,
    run_id: str | None = None,
    claim_id: str | None = None,
) -> dict[str, Any]:
    section = find_section(section_key)
    if section is None:
        result = {
            "verification_status": INVALID_SECTION,
            "verification_detail": f"Section '{section_key}' does not exist in the retrieved corpus.",
            "section_found": False,
            "quote_matches": False,
        }
        _log(run_id, claim_id, section_key, result)
        return result

    if section.get("verification_status") not in ("verified", None):
        result = {
            "verification_status": UNVERIFIED_SOURCE,
            "verification_detail": "Source document has not completed verification.",
            "section_found": True,
            "quote_matches": False,
        }
        _log(run_id, claim_id, section_key, result)
        return result

    if document_version and section.get("document_version") and document_version != section["document_version"]:
        result = {
            "verification_status": OUTDATED_VERSION,
            "verification_detail": (
                f"Cited version {document_version} differs from current version "
                f"{section['document_version']}."
            ),
            "section_found": True,
            "quote_matches": False,
        }
        _log(run_id, claim_id, section_key, result)
        return result

    if source_url and section.get("source_url") and source_url.rstrip("/") != section["source_url"].rstrip("/"):
        result = {
            "verification_status": UNVERIFIED_SOURCE,
            "verification_detail": "Cited source URL does not match the registered official source.",
            "section_found": True,
            "quote_matches": False,
        }
        _log(run_id, claim_id, section_key, result)
        return result

    norm_quote = normalize(exact_quote)
    norm_source = normalize(section["exact_text"])
    quote_matches = bool(norm_quote) and norm_quote in norm_source
    if not quote_matches:
        result = {
            "verification_status": QUOTATION_MISMATCH,
            "verification_detail": "Quotation does not appear verbatim in the retrieved statutory text.",
            "section_found": True,
            "quote_matches": False,
        }
        _log(run_id, claim_id, section_key, result)
        return result

    support = claim_support_ratio(claim_text, section["exact_text"])
    if support < 0.34:
        result = {
            "verification_status": VERIFIED_CITATION_UNSUPPORTED_CLAIM,
            "verification_detail": (
                f"Quotation verified against source, but the claim is weakly supported "
                f"by the quoted text (token support {support:.0%}). Interpretation requires "
                "human legal review."
            ),
            "section_found": True,
            "quote_matches": True,
        }
        _log(run_id, claim_id, section_key, result)
        return result

    result = {
        "verification_status": VERIFIED_TEXT_AND_SOURCE,
        "verification_detail": (
            f"Section, quotation and source verified; claim-text support {support:.0%} "
            "(evidence quality indicator, not a statement of legal correctness)."
        ),
        "section_found": True,
        "quote_matches": True,
    }
    _log(run_id, claim_id, section_key, result)
    return result


def _log(run_id: str | None, claim_id: str | None, section_key: str, result: dict[str, Any]) -> None:
    db.execute(
        "INSERT INTO citation_validations (run_id, claim_id, section_key, verification_status, detail, created_at) "
        "VALUES (?, ?, ?, ?, ?, ?)",
        (run_id, claim_id, section_key, result["verification_status"], result["verification_detail"], db.utcnow()),
    )
