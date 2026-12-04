"""Regulatory Change Simulator: immutable versions, diffs, targeted impact."""
from __future__ import annotations

import difflib
from typing import Any

from ..citations.verifier import find_section
from ..database import db


def inject_amendment(
    run_id: str,
    section_key: str,
    simulated_text: str,
    label: str,
    rationale: str,
) -> dict[str, Any]:
    section = find_section(section_key)
    if section is None:
        raise KeyError(section_key)
    old_text = section["exact_text"]
    new_text = simulated_text.strip()
    if not new_text or new_text == old_text:
        raise ValueError("simulated_text must differ from the current section text.")

    new_row_id = db.new_id("SEC")
    db.execute(
        "UPDATE sections SET superseded_by = ? WHERE id = ?",
        (new_row_id, section["id"]),
    )
    db.execute(
        "INSERT INTO sections (id, document_id, section_key, jurisdiction, instrument, section_number, "
        "heading, exact_text, page_number, source_url, document_version, retrieval_date, "
        "verification_status, version, simulated) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)",
        (
            new_row_id,
            section["document_id"],
            section_key,
            section["jurisdiction"],
            section["instrument"],
            section["section_number"],
            section["heading"],
            new_text,
            section.get("page_number"),
            section.get("source_url"),
            f"{section.get('document_version')}-SIM-{db.utcnow()[:10]}",
            db.utcnow(),
            "simulated_hypothetical",
            int(section.get("version") or 1) + 1,
        ),
    )

    run = db.query_one("SELECT * FROM runs WHERE id = ?", (run_id,))
    if run is None:
        raise KeyError(run_id)
    result = db.loads(run.get("result")) or {}

    affected_obligations = [
        o["id"] for o in result.get("obligations", []) if o.get("section_id") == section_key
    ]
    affected_conflicts = [
        c["conflict_id"]
        for c in result.get("conflicts", [])
        if section_key in (c.get("section_a"), c.get("section_b"))
    ] or [
        c["conflict_id"]
        for c in result.get("conflicts", [])
        if c.get("jurisdiction_a") == section.get("jurisdiction")
        or c.get("jurisdiction_b") == section.get("jurisdiction")
    ]
    affected_controls = [
        ctl["control_id"]
        for ctl in result.get("architecture", {}).get("controls", [])
        if section_key in ctl.get("statutory_evidence", [])
        or section.get("jurisdiction") in str(ctl.get("problem_addressed", ""))
    ]

    diff = list(
        difflib.unified_diff(
            old_text.split(". "),
            new_text.split(". "),
            lineterm="",
            n=1,
        )
    )
    changed_lines = [d for d in diff if d.startswith(("+", "-")) and not d.startswith(("+++", "---"))]

    impact_report = (
        f"HYPOTHETICAL SIMULATION — not actual legislation. Section {section['section_number']} "
        f"({section_key}) was replaced for analysis purposes. "
        f"Textual delta: {len(changed_lines)} changed sentence line(s). "
        f"Affected obligations: {len(affected_obligations)}. "
        f"Affected conflict records: {len(affected_conflicts) or 're-evaluated (jurisdiction scope)'}. "
        f"Affected architecture controls: {len(affected_controls)}. "
        f"Rationale provided: {rationale or 'not supplied'}. "
        "Targeted re-evaluation: Citation Verification Agent, Conflict Detection Agent, "
        "Compliance Architecture Agent — earlier reports preserved unchanged."
    )

    impact = {
        "amendment_id": "",
        "changed_sections": [section_key],
        "affected_obligations": affected_obligations,
        "affected_conflicts": affected_conflicts,
        "affected_controls": affected_controls,
        "rerun_agents": [
            "Citation Verification Agent",
            "Conflict Detection Agent",
            "Compliance Architecture Agent",
        ],
        "impact_report": impact_report,
        "before_after": {
            "before": {"section_id": section_key, "text": old_text, "version": section.get("document_version")},
            "after": {
                "section_id": section_key,
                "text": new_text,
                "version": f"{section.get('document_version')}-SIM",
                "simulated": True,
            },
            "diff": diff,
        },
    }

    amendment_id = db.new_id("AMD")
    impact["amendment_id"] = amendment_id
    db.execute(
        "INSERT INTO amendments (id, run_id, project_id, section_key, label, simulated, created_at, "
        "old_text, new_text, impact) VALUES (?,?,?,?,?,1,?,?,?,?)",
        (
            amendment_id,
            run_id,
            run["project_id"],
            section_key,
            label or "Hypothetical amendment",
            db.utcnow(),
            old_text,
            new_text,
            db.dumps(impact),
        ),
    )

    amendment = {
        "id": amendment_id,
        "run_id": run_id,
        "section_id": section_key,
        "label": label or "Hypothetical amendment",
        "simulated": True,
        "created_at": db.utcnow(),
        "old_text": old_text,
        "new_text": new_text,
    }
    return {"amendment": amendment, "impact": impact}


def list_amendments(project_id: str) -> list[dict[str, Any]]:
    rows = db.query("SELECT * FROM amendments WHERE project_id = ? ORDER BY created_at DESC", (project_id,))
    out = []
    for r in rows:
        out.append(
            {
                "id": r["id"],
                "run_id": r["run_id"],
                "section_id": r["section_key"],
                "label": r["label"],
                "simulated": bool(r["simulated"]),
                "created_at": r["created_at"],
                "old_text": r["old_text"],
                "new_text": r["new_text"],
                "impact": db.loads(r.get("impact")),
            }
        )
    return out
