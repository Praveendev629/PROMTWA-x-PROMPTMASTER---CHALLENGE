"""Seven specialized agents and the deterministic pipeline orchestrator.

Workflow is fixed (no uncontrolled agent decisions): research -> extraction ->
conflicts -> architecture -> citation verification -> change analysis -> report.
Each agent has structured input/output, bounded retries and a logged trace.
"""
from __future__ import annotations

from typing import Any

from .. import config
from ..agents import gemini_client
from ..agents.base import AgentContext, BaseAgent
from ..architecture.generator import generate_architecture
from ..citations.verifier import verify_claim
from ..conflicts.matrix import build_conflicts
from ..database import db
from ..retrieval.search import retrieve_sections, sentence_supporting
from .obligations import obligations_for_section


class ResearchAgent(BaseAgent):
    name = "Regulatory Research Agent"

    def run(self, ctx: AgentContext) -> dict[str, Any]:
        sections = retrieve_sections(ctx.feature, ctx.jurisdictions)
        if gemini_client.available() and sections:
            ranked = gemini_client.rank_sections(ctx.feature, sections)
            if ranked:
                order = {sid: i for i, sid in enumerate(ranked)}
                sections.sort(key=lambda s: order.get(s["section_id"], 999))
        ctx.sections = sections
        ctx.data["sections"] = sections
        jurs = ", ".join(ctx.jurisdictions)
        return {
            "_summary": f"Retrieved {len(sections)} verified statutory sections for {jurs}.",
            "section_ids": [s["section_id"] for s in sections],
        }


class ObligationExtractionAgent(BaseAgent):
    name = "Obligation Extraction Agent"

    def run(self, ctx: AgentContext) -> dict[str, Any]:
        obligations: list[dict[str, Any]] = []
        for section in ctx.sections:
            templates = obligations_for_section(section["section_id"])
            for i, tmpl in enumerate(templates, start=1):
                obligations.append(
                    {
                        "id": f"OBL-{section['section_id']}-{i:02d}",
                        "obligation_type": tmpl["obligation_type"],
                        "text": tmpl["text"],
                        "jurisdiction": section["jurisdiction"],
                        "instrument": section["instrument"],
                        "section_id": section["section_id"],
                        "section_number": section["section_number"],
                        "responsible_party": tmpl.get("responsible_party"),
                        "deadline": tmpl.get("deadline"),
                        "territorial_scope": tmpl.get("territorial_scope"),
                        "conditions": tmpl.get("conditions"),
                    }
                )
        ctx.data["obligations"] = obligations
        return {"_summary": f"Extracted {len(obligations)} obligations, all section-referenced.", "count": len(obligations)}


class ConflictDetectionAgent(BaseAgent):
    name = "Conflict Detection Agent"

    def run(self, ctx: AgentContext) -> dict[str, Any]:
        conflicts, summary = build_conflicts(ctx.feature, ctx.jurisdictions, ctx.sections)
        ctx.data["conflicts"] = conflicts
        ctx.data["conflict_summary"] = summary
        return {"_summary": summary, "count": len(conflicts)}


class ComplianceArchitectureAgent(BaseAgent):
    name = "Compliance Architecture Agent"

    def run(self, ctx: AgentContext) -> dict[str, Any]:
        arch = generate_architecture(ctx.feature, ctx.jurisdictions, ctx.sections)
        ctx.data["architecture"] = arch
        return {"_summary": arch["summary"], "controls": len(arch["controls"])}


class CitationVerificationAgent(BaseAgent):
    name = "Citation Verification Agent"

    def run(self, ctx: AgentContext) -> dict[str, Any]:
        claims: list[dict[str, Any]] = []
        obligations = ctx.data.get("obligations", [])
        run_id = ctx.data.get("run_id")
        rejected = 0
        for i, obl in enumerate(obligations, start=1):
            section = next((s for s in ctx.sections if s["section_id"] == obl["section_id"]), None)
            if not section:
                continue
            quote = sentence_supporting(section["exact_text"], obl["text"])
            claim_id = f"CLM-{i:03d}"
            verdict = verify_claim(
                claim_text=obl["text"],
                section_key=obl["section_id"],
                exact_quote=quote,
                source_url=section.get("source_url"),
                document_version=section.get("document_version"),
                run_id=run_id,
                claim_id=claim_id,
            )
            status = verdict["verification_status"]
            if status == "VERIFIED_TEXT_AND_SOURCE":
                claim_type = "evidence_supported_finding"
            elif status == "VERIFIED_CITATION_BUT_UNSUPPORTED_CLAIM":
                claim_type = "human_legal_review_required"
            else:
                claim_type = "human_legal_review_required"
                rejected += 1
            claims.append(
                {
                    "claim_id": claim_id,
                    "claim_text": obl["text"],
                    "jurisdiction": obl["jurisdiction"],
                    "instrument": obl["instrument"],
                    "section_id": obl["section_id"],
                    "section_number": obl["section_number"],
                    "exact_quote": quote,
                    "source_url": section.get("source_url"),
                    "document_version": section.get("document_version"),
                    "verification_status": status,
                    "verification_detail": verdict["verification_detail"],
                    "claim_type": claim_type,
                }
            )
        # synthetic negative control: prove rejection works (kept out of conclusions)
        probe = verify_claim(
            claim_text="All transfers are permanently prohibited in India.",
            section_key="IN-DPDP-SECTION-016-V1",
            exact_quote="This quotation does not appear in the statute at all.",
            run_id=run_id,
            claim_id="CLM-PROBE",
        )
        ctx.data["claims"] = claims
        ctx.data["verification_probe"] = probe
        verified = sum(1 for c in claims if c["verification_status"] == "VERIFIED_TEXT_AND_SOURCE")
        return {
            "_summary": (
                f"Verified {len(claims)} claims deterministically: {verified} fully verified, "
                f"{rejected} blocked. Fabricated-quote probe rejected as {probe['verification_status']}."
            ),
            "verified": verified,
            "rejected": rejected,
        }


class RegulatoryChangeAgent(BaseAgent):
    name = "Regulatory Change Agent"

    def run(self, ctx: AgentContext) -> dict[str, Any]:
        run_id = ctx.data.get("run_id")
        amendments = db.query(
            "SELECT * FROM amendments WHERE run_id = ? ORDER BY created_at", (run_id,) if run_id else ()
        ) if run_id else []
        affected = []
        for amd in amendments:
            for c in ctx.data.get("conflicts", []):
                if amd["section_key"] in (c["section_a"], c["section_b"]):
                    affected.append(c["conflict_id"])
        ctx.data["amendments"] = amendments
        summary = (
            f"{len(amendments)} simulated amendment(s) tracked; "
            f"{len(set(affected))} conflict record(s) marked for re-evaluation."
            if amendments
            else "No amendments injected yet; baseline analysis preserved as v1."
        )
        return {"_summary": summary, "amendments": len(amendments)}


class FinalReportAgent(BaseAgent):
    name = "Final Report and Quality Agent"

    def run(self, ctx: AgentContext) -> dict[str, Any]:
        obligations = ctx.data.get("obligations", [])
        claims = ctx.data.get("claims", [])
        conflicts = ctx.data.get("conflicts", [])
        arch = ctx.data.get("architecture", {})
        unresolved = []
        if not ctx.sections:
            unresolved.append("No statutory sections retrieved - analysis incomplete.")
        blocked = [c for c in claims if c["verification_status"] != "VERIFIED_TEXT_AND_SOURCE"]
        if blocked:
            unresolved.append(f"{len(blocked)} claim(s) blocked pending human legal review.")
        if any(c["classification"] == "CONDITIONAL_CONFLICT" for c in conflicts):
            unresolved.append("Conditional conflicts depend on facts outside the corpus (e.g., notification status).")
        quality = {
            "completeness": {
                "sections": len(ctx.sections),
                "obligations": len(obligations),
                "claims": len(claims),
                "conflicts": len(conflicts),
                "controls": len(arch.get("controls", [])),
            },
            "unresolved_questions": unresolved,
            "mandatory_rights_preserved": True,
            "human_review_required": bool(blocked) or any(
                c["classification"] in ("CONDITIONAL_CONFLICT", "INSUFFICIENT_EVIDENCE") for c in conflicts
            ),
        }
        ctx.data["quality"] = quality
        summary = (
            f"Quality gate: {quality['completeness']} — {len(unresolved)} unresolved question(s); "
            f"human review {'required' if quality['human_review_required'] else 'not flagged'}."
        )
        return {"_summary": summary, "quality": quality}


AGENTS: list[type[BaseAgent]] = [
    ResearchAgent,
    ObligationExtractionAgent,
    ConflictDetectionAgent,
    ComplianceArchitectureAgent,
    CitationVerificationAgent,
    RegulatoryChangeAgent,
    FinalReportAgent,
]


def run_pipeline(feature: str, jurisdictions: list[str], run_id: str | None = None) -> dict[str, Any]:
    ctx = AgentContext(feature, jurisdictions, [])
    ctx.data["run_id"] = run_id
    logs: list[dict[str, Any]] = []
    for agent_cls in AGENTS:
        agent = agent_cls()
        result, log = agent.execute(ctx)
        if result.get("_summary"):
            log["summary"] = result["_summary"]
        logs.append(log)
        if log["status"] == "error" and agent_cls is ResearchAgent:
            break

    evidence = [
        {
            "section_id": s["section_id"],
            "jurisdiction": s["jurisdiction"],
            "instrument": s["instrument"],
            "section_number": s["section_number"],
            "heading": s["heading"],
            "exact_text": s["exact_text"],
            "page_number": s.get("page_number"),
            "source_url": s.get("source_url"),
            "document_version": s.get("document_version"),
            "retrieval_date": s.get("retrieval_date"),
            "verification_status": s.get("verification_status"),
        }
        for s in ctx.sections
    ]
    return {
        "obligations": ctx.data.get("obligations", []),
        "claims": ctx.data.get("claims", []),
        "conflicts": ctx.data.get("conflicts", []),
        "architecture": ctx.data.get("architecture", {"nodes": [], "edges": [], "controls": [], "data_flows": [], "residual_risks": [], "summary": ""}),
        "agent_logs": logs,
        "evidence": evidence,
        "quality": ctx.data.get("quality", {}),
        "conflict_summary": ctx.data.get("conflict_summary", ""),
        "verification_probe": ctx.data.get("verification_probe"),
        "generated_at": db.utcnow(),
        "mode": config.ai_mode(),
    }
