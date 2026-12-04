"""Report generation: structured HTML sections and a PDF export."""
from __future__ import annotations

import html
from datetime import datetime, timezone
from typing import Any

DISCLAIMER = (
    "LexForge provides preliminary compliance-engineering drafts and regulatory research "
    "assistance. It does not constitute formal legal advice, replace qualified legal counsel, "
    "or guarantee regulatory compliance. All legal interpretations and implementation decisions "
    "require appropriate professional review."
)


def _esc(text: Any) -> str:
    return html.escape(str(text if text is not None else ""))


def _ul(items: list[Any]) -> str:
    if not items:
        return "<p>None.</p>"
    return "<ul>" + "".join(f"<li>{_esc(i)}</li>" for i in items) + "</ul>"


def build_report(run: dict[str, Any], project: dict[str, Any], result: dict[str, Any]) -> dict[str, Any]:
    generated_at = datetime.now(timezone.utc).isoformat()
    sections: list[dict[str, str]] = []
    jurs = ", ".join(run.get("jurisdictions") or [])

    sections.append(
        {
            "heading": "1. Executive summary",
            "html": (
                f"<p>Project: <strong>{_esc(project['name'])}</strong>. Feature: "
                f"{_esc(run['feature_description'])}</p>"
                f"<p>Jurisdictions: {_esc(jurs)}. Analysis mode: {_esc(result.get('mode'))}. "
                f"Generated: {_esc(generated_at)}.</p>"
                f"<p>{_esc(result.get('conflict_summary', ''))}</p>"
                f"<p><em>Result categories:</em> evidence-supported findings, preliminary legal "
                "interpretations, potential conflicts, unresolved legal questions, technical "
                "recommendations, and items requiring human legal review.</p>"
            ),
        }
    )

    evidence_rows = "".join(
        f"<tr><td>{_esc(s['section_number'])}</td><td>{_esc(s['instrument'])}</td>"
        f"<td>{_esc(s['jurisdiction'])}</td>"
        f"<td><a href=\"{_esc(s.get('source_url') or '#')}\" target=\"_blank\" rel=\"noopener noreferrer\">source</a></td>"
        f"<td>{_esc(s.get('verification_status'))}</td></tr>"
        for s in result.get("evidence", [])
    )
    sections.append(
        {
            "heading": "2. Retrieved statutory evidence",
            "html": (
                "<table><thead><tr><th>Section</th><th>Instrument</th><th>Jurisdiction</th>"
                "<th>Official source</th><th>Verification</th></tr></thead>"
                f"<tbody>{evidence_rows or '<tr><td colspan=5>None</td></tr>'}</tbody></table>"
            ),
        }
    )

    obl_items = [
        f"[{_esc(o['obligation_type'])}] {o['jurisdiction']} {o['section_number']}: {_esc(o['text'])}"
        for o in result.get("obligations", [])
    ]
    sections.append({"heading": "3. Extracted obligations", "html": _ul(obl_items)})

    claim_rows = "".join(
        f"<tr><td>{_esc(c['claim_id'])}</td><td>{_esc(c['section_number'])}</td>"
        f"<td>{_esc(c['verification_status'])}</td><td>{_esc(c['claim_type'])}</td>"
        f"<td>{_esc(c['verification_detail'])}</td></tr>"
        for c in result.get("claims", [])
    )
    sections.append(
        {
            "heading": "4. Claims and citation verification",
            "html": (
                "<p>Quotation verification and claim-support evaluation are reported separately. "
                "A verified quotation does not by itself prove legal correctness.</p>"
                "<table><thead><tr><th>Claim</th><th>Section</th><th>Status</th><th>Type</th>"
                f"<th>Detail</th></tr></thead><tbody>{claim_rows or '<tr><td colspan=5>None</td></tr>'}"
                "</tbody></table>"
            ),
        }
    )

    conflict_html_parts = []
    for c in result.get("conflicts", []):
        conflict_html_parts.append(
            f"<h3>{_esc(c['conflict_id'])} — {_esc(c['classification'])}</h3>"
            f"<p><strong>{_esc(c['regulation_a'])} {_esc(c['section_a'])}</strong> vs "
            f"<strong>{_esc(c['regulation_b'])} {_esc(c['section_b'])}</strong></p>"
            f"<blockquote>{_esc(c['quote_a'])}</blockquote>"
            f"<blockquote>{_esc(c['quote_b'])}</blockquote>"
            f"<p><strong>Reasoning:</strong> {_esc(c['reasoning'])}</p>"
            f"<p><strong>Reconciliation:</strong> {_esc(c['reconciliation_possibilities'])}</p>"
            f"<p><strong>Residual uncertainty:</strong> {_esc(c['residual_legal_uncertainty'])}</p>"
        )
    sections.append(
        {
            "heading": "5. Conflict matrix",
            "html": "".join(conflict_html_parts) or "<p>No conflicts established for this feature.</p>",
        }
    )

    arch = result.get("architecture", {})
    ctl_items = [
        (
            f"{_esc(ctl['control_id'])} {_esc(ctl['name'])} — problem: {_esc(ctl['problem_addressed'])} "
            f"| evidence: {_esc(', '.join(ctl.get('statutory_evidence', [])))} "
            f"| implementation: {_esc(ctl['implementation'])} "
            f"| limitations: {_esc(ctl.get('limitations'))} "
            f"| residual uncertainty: {_esc(ctl.get('residual_uncertainty'))}"
        )
        for ctl in arch.get("controls", [])
    ]
    sections.append(
        {
            "heading": "6. Compliance architecture controls",
            "html": (
                f"<p>{_esc(arch.get('summary', ''))}</p>"
                + _ul(ctl_items)
                + "<p><strong>Data flows:</strong></p>"
                + _ul(arch.get("data_flows", []))
                + "<p><strong>Residual risks:</strong></p>"
                + _ul(arch.get("residual_risks", []))
            ),
        }
    )

    amendments = db_amendments(run["id"])
    if amendments:
        amd_html = "".join(
            f"<h3>{_esc(a['label'])} (HYPOTHETICAL — NOT ACTUAL LEGISLATION)</h3>"
            f"<p>Section: {_esc(a['section_id'])}</p>"
            f"<p><strong>Before:</strong> {_esc(a['old_text'])}</p>"
            f"<p><strong>After:</strong> {_esc(a['new_text'])}</p>"
            for a in amendments
        )
        sections.append({"heading": "7. Regulatory change simulation", "html": amd_html})

    quality = result.get("quality", {})
    sections.append(
        {
            "heading": "8. Unresolved questions and review flags",
            "html": (
                _ul(quality.get("unresolved_questions", []))
                + f"<p>Human legal review required: <strong>{_esc(quality.get('human_review_required'))}</strong></p>"
                + f"<p>Completeness: {_esc(quality.get('completeness', {}))}</p>"
            ),
        }
    )

    sections.append({"heading": "9. Disclaimer", "html": f"<p><em>{_esc(DISCLAIMER)}</em></p>"})

    return {
        "title": f"LexForge Compliance Engineering Report — {project['name']}",
        "generated_at": generated_at,
        "sections": sections,
        "disclaimer": DISCLAIMER,
    }


def db_amendments(run_id: str) -> list[dict[str, Any]]:
    from ..database import db

    rows = db.query("SELECT * FROM amendments WHERE run_id = ? ORDER BY created_at", (run_id,))
    return [
        {"label": r["label"], "section_id": r["section_key"], "old_text": r["old_text"], "new_text": r["new_text"]}
        for r in rows
    ]


def render_standalone_html(report: dict[str, Any]) -> str:
    body = "".join(
        f"<section><h2>{_esc(s['heading'])}</h2>{s['html']}</section>" for s in report["sections"]
    )
    return (
        "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\">"
        f"<title>{_esc(report['title'])}</title>"
        "<style>body{font-family:Georgia,serif;max-width:900px;margin:2rem auto;padding:0 1rem;"
        "color:#0f172a;line-height:1.5}blockquote{background:#f7f8fa;border-left:4px solid #3b82f6;"
        "padding:.6rem .9rem;margin:.5rem 0}table{border-collapse:collapse;width:100%}"
        "th,td{border:1px solid #cbd5e1;padding:.4rem .6rem;font-size:.9rem;text-align:left}"
        "h1{font-size:1.4rem}</style></head><body>"
        f"<h1>{_esc(report['title'])}</h1><p>Generated {_esc(report['generated_at'])}</p>"
        f"{body}</body></html>"
    )


def render_pdf(report: dict[str, Any]) -> bytes:
    from io import BytesIO

    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
    from reportlab.lib.units import mm
    from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer

    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer, pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm,
        topMargin=16 * mm, bottomMargin=16 * mm, title=report["title"],
    )
    styles = getSampleStyleSheet()
    h1 = ParagraphStyle("H1x", parent=styles["Heading1"], fontSize=14, spaceAfter=8)
    h2 = ParagraphStyle("H2x", parent=styles["Heading2"], fontSize=11, spaceBefore=10, spaceAfter=4)
    body = ParagraphStyle("BodyX", parent=styles["BodyText"], fontSize=8.5, leading=12)
    story: list[Any] = [Paragraph(_esc(report["title"]), h1)]
    story.append(Paragraph(f"Generated {_esc(report['generated_at'])}", body))
    for section in report["sections"]:
        story.append(Spacer(1, 6))
        story.append(Paragraph(_esc(section["heading"]), h2))
        plain = _strip_html(section["html"])
        for chunk in _chunk(plain, 1800):
            story.append(Paragraph(_esc(chunk), body))
    doc.build(story)
    return buffer.getvalue()


def _strip_html(value: str) -> str:
    import re

    text = re.sub(r"<br\s*/?>", "\n", value)
    text = re.sub(r"</(p|li|tr|h\d)>", "\n", text)
    text = re.sub(r"<[^>]+>", " ", text)
    text = text.replace("&nbsp;", " ").replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">")
    text = text.replace("&quot;", '"').replace("&#x27;", "'").replace("&rsquo;", "'")
    return re.sub(r"[ \t]+", " ", text).strip()


def _chunk(text: str, size: int) -> list[str]:
    return [text[i : i + size] for i in range(0, len(text), size)] or [""]
