"""Optional Gemini API client (Google AI Studio key via GEMINI_API_KEY).

Used only to rank candidate sections and draft narrative explanations.
All quotations and classifications remain deterministic — the model never
invents citations because it may only select from provided candidates.
"""
from __future__ import annotations

import json
import urllib.error
import urllib.request
from typing import Any

from .. import config

ENDPOINT = (
    "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
)


def available() -> bool:
    return bool(config.GEMINI_API_KEY)


def generate_json(system: str, user: str, temperature: float = 0.1) -> dict[str, Any] | None:
    if not available():
        return None
    payload = {
        "system_instruction": {"parts": [{"text": system}]},
        "contents": [{"parts": [{"text": user}]}],
        "generationConfig": {
            "temperature": temperature,
            "responseMimeType": "application/json",
            "maxOutputTokens": 2048,
        },
    }
    url = ENDPOINT.format(model=config.GEMINI_MODEL, key=config.GEMINI_API_KEY)
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=config.GEMINI_TIMEOUT_S) as resp:
            body = json.loads(resp.read().decode("utf-8"))
        text = body["candidates"][0]["content"]["parts"][0]["text"]
        return json.loads(text)
    except (urllib.error.URLError, KeyError, IndexError, json.JSONDecodeError, TimeoutError):
        return None


def rank_sections(feature: str, candidates: list[dict[str, Any]]) -> list[str] | None:
    """Ask Gemini to rank candidate section_ids for relevance; ids must come from candidates."""
    if not available() or not candidates:
        return None
    options = [
        {"section_id": c["section_key"], "section_number": c["section_number"], "heading": c["heading"]}
        for c in candidates
    ]
    system = (
        "You are a legal research assistant. Reply only with JSON: "
        '{"ranked_section_ids": ["..."]}. Select ONLY from the provided section_id list. '
        "Never invent ids. Rank by relevance to the product feature."
    )
    user = json.dumps({"feature": feature, "candidates": options})
    result = generate_json(system, user)
    if not result:
        return None
    valid_ids = {c["section_key"] for c in candidates}
    ranked = [sid for sid in result.get("ranked_section_ids", []) if sid in valid_ids]
    return ranked or None


def draft_narrative(prompt: str) -> str | None:
    if not available():
        return None
    result = generate_json(
        "You draft concise compliance-engineering narratives. Reply only with JSON: {\"narrative\": \"...\"}. "
        "Do not add citations; quotes are handled elsewhere.",
        prompt,
    )
    if not result:
        return None
    text = result.get("narrative")
    return text if isinstance(text, str) and 20 <= len(text) <= 2000 else None
