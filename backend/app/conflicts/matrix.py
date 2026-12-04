"""Formal conflict matrix construction with evidence-linked classifications."""
from __future__ import annotations

from typing import Any

from ..retrieval.search import detect_themes

CLASSIFICATIONS = (
    "DIRECT_CONFLICT",
    "APPARENT_CONFLICT",
    "CONDITIONAL_CONFLICT",
    "NO_CONFLICT_ESTABLISHED",
    "INSUFFICIENT_EVIDENCE",
)


def _section(rows: dict[str, dict[str, Any]], key: str) -> dict[str, Any] | None:
    return rows.get(key)


def _base(
    conflict_id: str,
    a: dict[str, Any],
    b: dict[str, Any],
    obligation_a: str,
    obligation_b: str,
    classification: str,
    potential_incompatibility: str,
    reasoning: str,
    conditions: str | None,
    exceptions: str | None,
    reconciliation: str,
    alternatives: str,
    residual: str,
) -> dict[str, Any]:
    return {
        "conflict_id": conflict_id,
        "regulation_a": a["instrument"],
        "regulation_b": b["instrument"],
        "jurisdiction_a": a["jurisdiction"],
        "jurisdiction_b": b["jurisdiction"],
        "section_a": a["section_number"],
        "section_b": b["section_number"],
        "quote_a": a["exact_text"],
        "quote_b": b["exact_text"],
        "obligation_a": obligation_a,
        "obligation_b": obligation_b,
        "applicable_conditions": conditions,
        "territorial_scope": f"{a['jurisdiction']} and {b['jurisdiction']}",
        "temporal_applicability": "Both instruments marked in_force/partially_notified at retrieval date; confirm commencement.",
        "responsible_entities": "Controller / Data Fiduciary / Business operating across both jurisdictions",
        "potential_incompatibility": potential_incompatibility,
        "classification": classification,
        "applicable_exceptions": exceptions,
        "reconciliation_possibilities": reconciliation,
        "technical_alternatives": alternatives,
        "residual_legal_uncertainty": residual,
        "evidence_verification_status": "VERIFIED_TEXT_AND_SOURCE",
        "reasoning": reasoning,
    }


def build_conflicts(
    feature: str,
    jurisdictions: list[str],
    sections: list[dict[str, Any]],
) -> tuple[list[dict[str, Any]], str]:
    by_key = {s["section_id"]: s for s in sections}
    themes = set(detect_themes(feature))
    conflicts: list[dict[str, Any]] = []
    notes: list[str] = []

    can_pair_in_eu = {"IN", "EU"}.issubset(set(jurisdictions))
    transfer_touched = bool(themes & {"transfer", "localization", "audit", "security"})

    if can_pair_in_eu and transfer_touched:
        a = _section(by_key, "IN-DPDP-SECTION-016-V1")
        b = _section(by_key, "EU-GDPR-ARTICLE-044-V1")
        if a and b:
            conflicts.append(
                _base(
                    "CFX-001",
                    a,
                    b,
                    "India: outbound transfer of personal data may be restricted by Central Government notification to the destination country (DPDP s.16(1)).",
                    "EU: transfers to third countries only under Chapter V conditions (GDPR Art. 44).",
                    "CONDITIONAL_CONFLICT",
                    "Overseas audit access that requires moving or exposing personal data outside India may be barred if the destination is notified under DPDP s.16(1), while EU-origin data additionally requires a Chapter V transfer mechanism.",
                    "A genuine conflict is not automatic. DPDP s.16(1) restricts transfers only where the Central Government has issued a notification naming the destination; no blanket localization ban exists on the face of the section. GDPR Art. 44 permits transfers subject to Chapter V conditions. The obligations become incompatible only if (i) a s.16 notification covers the auditor's country AND (ii) no valid Chapter V mechanism exists for EU data in the same arrangement. Classifying this as CONDITIONAL_CONFLICT rather than DIRECT_CONFLICT reflects those unverified conditions.",
                    "DPDP s.16(1) notification status; GDPR Chapter V mechanism (adequacy, SCCs, BCRs) availability; territorial scope of each instrument.",
                    "DPDP s.17(1) exemptions (e.g., processing necessary for enforcing a legal right or claim; contracts for data principals outside India); GDPR Art. 17(3)/Chapter V derogations where applicable.",
                    "Keep primary records in-region; run overseas audits through a purpose-limited, pseudonymised or in-region remote access gateway with just-in-time elevation, logging, and SCC-based safeguards for any EU personal data.",
                    "(1) In-region audit workspace; (2) aggregated/pseudonymised audit extracts; (3) rotate onshore personnel to perform remote review from within region; (4) contractual SCC module plus transfer impact assessment for EU data.",
                    "Whether any s.16 notification currently covers the specific destination is not verified in this corpus; adequacy/SCC status for the audit arrangement requires qualified legal review.",
                )
            )
            notes.append("CFX-001 evaluated with verified DPDP s.16 and GDPR Art. 44 text.")

    if can_pair_in_eu and bool(themes & {"erasure", "retention", "rights"}):
        a = _section(by_key, "EU-GDPR-ARTICLE-017-V1")
        b = _section(by_key, "IN-DPDP-SECTION-008-V1")
        if a and b:
            conflicts.append(
                _base(
                    "CFX-002",
                    a,
                    b,
                    "EU: data subject may obtain erasure without undue delay where an Art. 17(1) ground applies.",
                    "India: Data Fiduciary must erase personal data on consent withdrawal or when purpose is no longer served, unless retention required by law.",
                    "NO_CONFLICT_ESTABLISHED",
                    "Both regimes impose erasure duties with similar legal-obligation carve-outs; differing wording alone does not establish incompatibility.",
                    "The provisions use different terminology ('data subject' vs 'Data Principal'; 'without undue delay' vs purpose-based trigger) but operate in the same direction: erasure is required subject to legal-retention exceptions (GDPR Art. 17(3)(b) and DPDP s.8(7)). No incompatible obligation pair is established on the verified text.",
                    "GDPR applies to EU data subjects; DPDP applies to processing in India and certain extraterritorial processing.",
                    "GDPR Art. 17(3) exceptions; DPDP s.8(7) retention-necessary-for-law carve-out.",
                    "Implement a single erasure workflow with jurisdiction-specific trigger rules and a retention-legal-hold register.",
                    "Central deletion orchestrator with per-region executors and legal-hold flags.",
                    "Timing standards differ ('undue delay' vs purpose-based assumption); exact statutory timelines under DPDP Rules require verification.",
                )
            )
            notes.append("CFX-002: no conflict established on verified erasure provisions.")

    if can_pair_in_eu and bool(themes & {"breach", "security", "incident"}):
        a = _section(by_key, "EU-GDPR-ARTICLE-033-V1")
        b = _section(by_key, "IN-DPDP-SECTION-008-V1")
        if a and b:
            conflicts.append(
                _base(
                    "CFX-003",
                    a,
                    b,
                    "EU: notify supervisory authority without undue delay and within 72 hours where feasible (Art. 33(1)).",
                    "India: intimate the Board and each affected Data Principal on breach in prescribed form/manner (DPDP s.8(6)).",
                    "APPARENT_CONFLICT",
                    "Apparent tension between a fixed 72-hour EU deadline and India's prescription-based intimation duty to two recipients.",
                    "The obligations differ in wording, recipients and timing standards but are not mutually exclusive: a single incident can satisfy both through a dual-track runbook. The apparent conflict arises from operational design (who is notified, when, in what form), not from provisions that forbid one another's compliance. Reclassify to DIRECT_CONFLICT only if a prescribed DPDP timeline were shown to prohibit the EU sequence - not evidenced here.",
                    "GDPR risk threshold for authority notification; DPDP prescribed form/manner (rules not yet verified in corpus).",
                    "GDPR Art. 33(1) unlikely-risk carve-out; DPDP rules may set timelines pending verification.",
                    "Single incident-response runbook with jurisdiction checklists: 72-hour SA clock tracked separately from Board/Data Principal intimation.",
                    "Unified breach ledger feeding both notification workflows; pre-drafted templates per authority.",
                    "DPDP Rules prescribing form and manner are not included in this corpus; exact deadlines unverified.",
                )
            )
            notes.append("CFX-003: apparent (reconcilable) conflict on breach notification wording.")

    if "US-CA" in jurisdictions and bool(themes & {"erasure", "delete", "rights", "retention"}):
        a = _section(by_key, "US-CA-CIV-1798.105-V1")
        b = _section(by_key, "EU-GDPR-ARTICLE-017-V1")
        if a and b:
            conflicts.append(
                _base(
                    "CFX-004",
                    a,
                    b,
                    "California: consumer may request deletion; business must delete and cascade to service providers/third parties.",
                    "EU: data subject right to erasure with Article 17(3) exceptions.",
                    "NO_CONFLICT_ESTABLISHED",
                    "Deletion rights align; California's security/legal-obligation exceptions parallel GDPR Art. 17(3).",
                    "Both instruments grant deletion/erasure rights subject to enumerated exceptions. Differences in exception lists create implementation variance, not legal incompatibility on the verified text.",
                    "CCPA applies to covered businesses; GDPR applies to EU data subjects.",
                    "CCPA § 1798.105(d); GDPR Art. 17(3).",
                    "Unified deletion API with jurisdiction-specific exception evaluation.",
                    "Deletion orchestrator with hold-reason codes mapped to each exception.",
                    "Covered-business thresholds and exact exception interplay require counsel review.",
                )
            )

    if "US-CA" in jurisdictions and bool(themes & {"security", "breach", "incident"}):
        a = _section(by_key, "US-CA-CIV-1798.150-V1")
        b = _section(by_key, "IN-DPDP-SECTION-008-V1")
        if a and b:
            conflicts.append(
                _base(
                    "CFX-005",
                    a,
                    b,
                    "California: private right of action for statutory damages where breach results from violation of reasonable-security duty.",
                    "India: breach intimation duties to Board and affected Data Principals (DPDP s.8(6)).",
                    "NO_CONFLICT_ESTABLISHED",
                    "Remedial private action in California and regulatory intimation in India address different legal relationships; no contradictory duties identified.",
                    "The provisions operate on different planes (private damages vs regulatory notification) and can be complied with simultaneously. No incompatible obligation pair is established.",
                    "CCPA private-action prerequisites (30-day notice/cure); DPDP prescribed intimation format.",
                    "CCPA cure provisions; DPDP rules on form/manner.",
                    "Maintain security controls plus a single incident register supporting both remedial and notification flows.",
                    "Reasonable-security baseline (encryption, access control) with shared evidence trail.",
                    "Interaction between statutory damages amounts (adjusted amounts) and current rules unverified.",
                )
            )

    if not conflicts:
        summary = (
            "No conflict rules triggered for the selected jurisdictions and feature themes. "
            "This is not evidence that no conflict exists - it means the verified corpus did not "
            "yield an established pair under current classification rules."
        )
    else:
        counts: dict[str, int] = {}
        for c in conflicts:
            counts[c["classification"]] = counts.get(c["classification"], 0) + 1
        summary = "; ".join(f"{k}: {v}" for k, v in sorted(counts.items()))
        summary = f"{len(conflicts)} conflict record(s) evaluated. {summary}. " + " ".join(notes)
    return conflicts, summary
