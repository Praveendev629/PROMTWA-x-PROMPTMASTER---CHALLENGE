"""Compliance architecture generator: React Flow graph + evidence-linked controls."""
from __future__ import annotations

from typing import Any


def _node(node_id: str, kind: str, label: str, detail: str, x: int, y: int, section_id: str | None = None) -> dict[str, Any]:
    data: dict[str, Any] = {"label": label, "kind": kind, "detail": detail}
    if section_id:
        data["section_id"] = section_id
    return {"id": node_id, "type": "custom", "position": {"x": x, "y": y}, "data": data}


def _edge(source: str, target: str, label: str, i: int) -> dict[str, Any]:
    return {"id": f"e{i}", "source": source, "target": target, "data": {"label": label}}


def generate_architecture(
    feature: str,
    jurisdictions: list[str],
    sections: list[dict[str, Any]],
) -> dict[str, Any]:
    available = {s["section_id"] for s in sections}
    controls: list[dict[str, Any]] = []

    def ev(*keys: str) -> list[str]:
        return [k for k in keys if k in available]

    evidence_transfer = ev("IN-DPDP-SECTION-016-V1", "EU-GDPR-ARTICLE-044-V1")
    if evidence_transfer:
        controls.append(
            {
                "control_id": "CTRL-REGIONAL-STORE",
                "name": "Regional data residency with in-region primary storage",
                "problem_addressed": "Cross-border transfer conditions for overseas processing and audit access.",
                "statutory_evidence": evidence_transfer,
                "implementation": "Deploy separate storage planes per jurisdiction (IN region, EU region). Personal data stays in its region by default; cross-region replication disabled for raw personal data.",
                "limitations": "Does not itself satisfy GDPR Chapter V if any EU data is later exported; residency is necessary but not sufficient.",
                "residual_uncertainty": "Whether a DPDP s.16 notification covers the auditor's destination country is unverified.",
            }
        )

    evidence_security = ev("EU-GDPR-ARTICLE-032-V1", "IN-DPDP-SECTION-008-V1", "US-CA-CIV-1798.150-V1")
    if evidence_security:
        controls.append(
            {
                "control_id": "CTRL-SECURE-PROCESSING",
                "name": "Encryption, pseudonymisation and access-controlled processing",
                "problem_addressed": "Security-of-processing duties across jurisdictions.",
                "statutory_evidence": evidence_security,
                "implementation": "TLS 1.2+ in transit; AES-256 at rest with per-region KMS keys; pseudonymisation for analytics; RBAC with least privilege and periodic access review.",
                "limitations": "Key management and personnel access remain organisational risks outside the technical control.",
                "residual_uncertainty": "Exact 'reasonable security safeguards' standard under DPDP Rules unverified.",
            }
        )

    evidence_audit = ev("EU-GDPR-ARTICLE-032-V1", "IN-DPDP-SECTION-016-V1")
    if evidence_audit:
        controls.append(
            {
                "control_id": "CTRL-AUDIT-GATEWAY",
                "name": "Just-in-time overseas audit gateway (no bulk export)",
                "problem_addressed": "Overseas auditor access without transferring custody of personal data.",
                "statutory_evidence": evidence_audit,
                "implementation": "Auditors connect through an in-region gateway with time-boxed, approved sessions; row-level masking, query allowlists, full session logging; no bulk export path.",
                "limitations": "Some audit procedures may be impractical on masked data; may require sampling trade-offs.",
                "residual_uncertainty": "Regulators may treat remote access itself as a transfer; classification requires legal review.",
            }
        )

    evidence_erasure = ev("EU-GDPR-ARTICLE-017-V1", "IN-DPDP-SECTION-008-V1", "US-CA-CIV-1798.105-V1")
    if evidence_erasure:
        controls.append(
            {
                "control_id": "CTRL-ERASURE-ORCHESTRATOR",
                "name": "Cross-jurisdiction erasure orchestrator with legal holds",
                "problem_addressed": "Overlapping deletion/erasure rights with different triggers and exceptions.",
                "statutory_evidence": evidence_erasure,
                "implementation": "Deletion service fans out to region executors; legal-hold register records retention exceptions (Art. 17(3), DPDP s.8(7), CCPA §1798.105(d)); processors contractually bound to cascade deletion.",
                "limitations": "Backups age-out windows must be disclosed; third-party cascade depends on contractual enforcement.",
                "residual_uncertainty": "Exact DPDP erasure timelines under pending Rules.",
            }
        )

    evidence_breach = ev("EU-GDPR-ARTICLE-033-V1", "IN-DPDP-SECTION-008-V1", "US-CA-CIV-1798.150-V1")
    if evidence_breach:
        controls.append(
            {
                "control_id": "CTRL-BREACH-RUNBOOK",
                "name": "Dual-track breach notification runbook",
                "problem_addressed": "72-hour SA notification, DPDP Board/Data Principal intimation, and CA security duties.",
                "statutory_evidence": evidence_breach,
                "implementation": "Single incident register; automated 72-hour clock for EU SA; separate checklist for DPDP intimation to Board and affected principals; evidence pack for CA reasonable-security duty.",
                "limitations": "Prescribed DPDP formats/timelines depend on Rules not in corpus.",
                "residual_uncertainty": "Whether concurrent notifications create sequencing issues requires counsel review.",
            }
        )

    nodes = [
        _node("n-users", "actor", "Customers / Data Principals", "Data subjects in IN and EU", 40, 220),
        _node("n-app", "service", "Application Services", feature[:110], 260, 220),
        _node("n-in", "storage", "IN Data Region", "Primary storage for India personal data", 540, 80,
              "IN-DPDP-SECTION-016-V1" if "IN-DPDP-SECTION-016-V1" in available else None),
        _node("n-eu", "storage", "EU Data Region", "Primary storage for EU personal data", 540, 340,
              "EU-GDPR-ARTICLE-044-V1" if "EU-GDPR-ARTICLE-044-V1" in available else None),
        _node("n-gw", "control", "Audit Gateway", "JIT, masked, logged auditor sessions", 800, 210,
              "CTRL-AUDIT-GATEWAY"),
        _node("n-ctrl", "control", "Control Plane", "RBAC, encryption keys, erasure & breach workflows", 540, 210),
        _node("n-log", "control", "Immutable Audit Log", "Session and change evidence trail", 800, 60),
        _node("n-breach", "control", "Breach Register", "Dual-track notification clocks", 800, 360),
    ]
    edges = [
        _edge("n-users", "n-app", "TLS requests", 1),
        _edge("n-app", "n-in", "IN personal data", 2),
        _edge("n-app", "n-eu", "EU personal data", 3),
        _edge("n-app", "n-ctrl", "policy enforcement", 4),
        _edge("n-ctrl", "n-log", "audit events", 5),
        _edge("n-gw", "n-in", "masked read", 6),
        _edge("n-gw", "n-eu", "masked read", 7),
        _edge("n-ctrl", "n-breach", "incident feed", 8),
        _edge("n-app", "n-gw", "approved sessions", 9),
    ]

    flows = [
        "User traffic terminates at application services in-region.",
        "Personal data writes go to the user's jurisdiction storage plane only.",
        "Overseas auditors reach data exclusively via the audit gateway (no bulk export).",
        "Erasure requests fan out through the erasure orchestrator to both regions with legal-hold checks.",
        "Security events feed the breach register which drives both notification clocks.",
    ]
    residual = [
        "Remote audit access classification as a 'transfer' under local law requires legal review.",
        "Backup retention windows may delay physical deletion.",
        "DPDP Rules timelines for breach intimation are not in the verified corpus.",
        "Technical controls do not by themselves establish legal sufficiency.",
    ]
    summary = (
        f"Architecture generated for feature across {', '.join(jurisdictions)} with "
        f"{len(controls)} evidence-linked controls. Every control lists its statutory basis, "
        "implementation, limitations and residual uncertainty."
    )
    return {
        "nodes": nodes,
        "edges": edges,
        "controls": controls,
        "data_flows": flows,
        "residual_risks": residual,
        "summary": summary,
    }
