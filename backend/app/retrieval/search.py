"""Keyword-scored statutory section retrieval (local index; vector store optional)."""
from __future__ import annotations

import re
from typing import Any

from ..database import db

_STOPWORDS = {
    "the", "a", "an", "and", "or", "of", "to", "in", "for", "on", "by", "is",
    "are", "be", "shall", "must", "may", "with", "that", "this", "as", "at",
    "from", "any", "all", "not", "no", "it", "its", "such", "app", "we", "our",
    "users", "user", "data", "feature", "application", "system",
}

THEME_KEYWORDS: dict[str, list[str]] = {
    "transfer": ["transfer", "transfers", "cross-border", "cross border", "outside", "third country", "international"],
    "localization": ["localization", "localisation", "store", "storage", "region", "regional", "residency"],
    "erasure": ["erase", "erasure", "delete", "deletion", "retention", "forget", "withdraw"],
    "breach": ["breach", "incident", "notification", "notify", "cyber", "security event"],
    "security": ["security", "encrypt", "encryption", "safeguard", "pseudonym", "protect"],
    "audit": ["audit", "auditor", "assurance", "examination", "inspect", "review access"],
    "consent": ["consent", "permission", "opt-in", "notice"],
    "rights": ["rights", "access", "portability", "object", "complaint", "grievance"],
}


def _tokens(text: str) -> set[str]:
    return {
        t for t in re.findall(r"[a-z0-9]+", text.lower())
        if len(t) > 2 and t not in _STOPWORDS
    }


def detect_themes(text: str) -> list[str]:
    lower = text.lower()
    return [name for name, words in THEME_KEYWORDS.items() if any(w in lower for w in words)]


def score_section(section: dict[str, Any], feature: str, themes: list[str]) -> float:
    feature_tokens = _tokens(feature)
    text = (section.get("exact_text") or "").lower()
    heading = (section.get("heading") or "").lower()
    score = 0.0
    score += sum(2.0 for t in feature_tokens if t in heading)
    score += sum(1.0 for t in feature_tokens if t in text)
    for theme in themes:
        words = THEME_KEYWORDS[theme]
        score += sum(1.5 for w in words if w in heading)
        score += sum(0.5 for w in words if w in text)
    return score


def retrieve_sections(
    feature_description: str,
    jurisdictions: list[str],
    limit_per_jurisdiction: int = 5,
) -> list[dict[str, Any]]:
    if not jurisdictions:
        return []
    themes = detect_themes(feature_description)
    allowed = set(jurisdictions)
    all_rows = db.query("SELECT * FROM sections WHERE superseded_by IS NULL")
    rows = [row for row in all_rows if row.get("jurisdiction") in allowed]
    for row in rows:
        row["section_id"] = row["section_key"]
    by_jurisdiction: dict[str, list[tuple[float, dict[str, Any]]]] = {}
    for row in rows:
        s = score_section(row, feature_description, themes)
        by_jurisdiction.setdefault(row["jurisdiction"], []).append((s, row))

    selected: list[dict[str, Any]] = []
    for _jur, scored in by_jurisdiction.items():
        scored.sort(key=lambda pair: pair[0], reverse=True)
        picked = [row for sc, row in scored if sc > 0][:limit_per_jurisdiction]
        if not picked:
            picked = [row for _sc, row in scored[:2]]
        selected.extend(picked)

    # stable order: jurisdiction then section number
    selected.sort(key=lambda r: (r["jurisdiction"], r["section_number"]))
    return selected


def sentence_supporting(text: str, claim_text: str, max_sentences: int = 2) -> str:
    """Pick a contiguous span of sentences with the highest token overlap.

    Contiguity guarantees the returned quote is a verbatim substring of the
    statutory text, which the deterministic verifier requires.
    """
    claim_tokens = _tokens(claim_text)
    parts = [p for p in re.split(r"(?<=[.;])\s+", text.strip()) if p]
    if not parts:
        return text

    def span_score(start: int, length: int) -> int:
        span = " ".join(parts[start : start + length])
        return len(_tokens(span) & claim_tokens)

    best_score, best_start, best_len = -1, 0, 1
    for length in range(1, min(max_sentences, len(parts)) + 1):
        for start in range(0, len(parts) - length + 1):
            score = span_score(start, length)
            if score > best_score or (score == best_score and score >= 0 and length < best_len):
                best_score, best_start, best_len = score, start, length
    if best_score <= 0:
        return parts[0]
    return " ".join(parts[best_start : best_start + best_len])
