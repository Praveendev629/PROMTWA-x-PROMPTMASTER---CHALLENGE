# LexForge API Contract (v1)

Base URL: `http://localhost:8000` (frontend dev proxy → `/api`).
All JSON responses use the shape `{ "ok": true, "data": ... }` or `{ "ok": false, "error": { "code": string, "message": string } }`.
Auth: `Authorization: Bearer <token>` on all routes except auth + corpus.

## Auth
- `POST /api/auth/register` body `{email, password, name}` → `data: {token, user}` (user: `{id, email, name, role}`)
- `POST /api/auth/login` body `{email, password}` → `data: {token, user}`
- `GET /api/auth/me` → `data: {user}`

## Projects
- `GET /api/projects` → `data: {projects: Project[]}`
- `POST /api/projects` body `{name, description}` → `data: {project}`
- `GET /api/projects/{id}` → `data: {project}`
- `DELETE /api/projects/{id}` → `data: {deleted: true}`

Project: `{id, name, description, created_at, document_count, run_count}`

## Corpus & Documents
- `GET /api/corpus` → `data: {documents: CorpusDocument[]}` (public seeded statutes)
- `GET /api/corpus/{docId}` → `data: {document}` (includes `sections: LegalSection[]`)
- `POST /api/projects/{id}/documents` multipart `file` (PDF only) → `data: {document}`
- `GET /api/projects/{id}/documents` → `data: {documents: CorpusDocument[]}`
- `GET /api/documents/{docId}` → `data: {document}`

LegalSection: `{section_id, jurisdiction, instrument, section_number, heading, exact_text, page_number, source_url, document_version, retrieval_date, verification_status}`

## Analysis
- `POST /api/projects/{id}/analyze` body `{feature_description, jurisdictions: string[] ("IN"|"EU"|"US-CA")}` → `data: {run}`
- `GET /api/projects/{id}/runs` → `data: {runs: RunSummary[]}`
- `GET /api/runs/{runId}` → `data: {run: RunDetail}`

RunSummary: `{id, project_id, feature_description, jurisdictions, status ("completed"|"failed"), created_at, conflict_count, claim_count}`
RunDetail: RunSummary + `{ obligations: Obligation[], claims: Claim[], conflicts: Conflict[], architecture: ArchitectureSpec, agent_logs: AgentLog[], evidence: LegalSection[] }`

Obligation: `{id, obligation_type ("obligation"|"right"|"restriction"|"permission"|"exception"), text, jurisdiction, instrument, section_id, section_number, responsible_party, deadline, territorial_scope, conditions}`
Claim: `{claim_id, claim_text, jurisdiction, instrument, section_id, section_number, exact_quote, source_url, document_version, verification_status, verification_detail, claim_type ("evidence_supported_finding"|"preliminary_legal_interpretation"|"potential_conflict"|"unresolved_legal_question"|"technical_recommendation"|"human_legal_review_required")}`
AgentLog: `{agent, status ("ok"|"error"|"skipped"), started_ms, duration_ms, summary}`

Conflict: `{conflict_id, regulation_a, regulation_b, jurisdiction_a, jurisdiction_b, section_a, section_b, quote_a, quote_b, obligation_a, obligation_b, applicable_conditions, territorial_scope, temporal_applicability, responsible_entities, potential_incompatibility, classification ("DIRECT_CONFLICT"|"APPARENT_CONFLICT"|"CONDITIONAL_CONFLICT"|"NO_CONFLICT_ESTABLISHED"|"INSUFFICIENT_EVIDENCE"), applicable_exceptions, reconciliation_possibilities, technical_alternatives, residual_legal_uncertainty, evidence_verification_status, reasoning}`

ArchitectureSpec: `{nodes: {id,type: {custom?: string},position:{x,y},data:{label, kind, detail, section_id?, control_id?}}[], edges: {id,source,target,data?:{label}}[], controls: ArchControl[], data_flows: string[], residual_risks: string[], summary}`
ArchControl: `{control_id, name, problem_addressed, statutory_evidence (section_id[]), implementation, limitations, residual_uncertainty}`

## Verification
- `POST /api/verify-claim` body `{claim_text, section_id, exact_quote, source_url?}` → `data: {verification_status, verification_detail, section_found, quote_matches}`

## Amendments (Regulatory Change Simulator)
- `POST /api/runs/{runId}/amendments` body `{section_id, simulated_text, label, rationale}` → `data: {amendment, impact}`
- `GET /api/projects/{id}/amendments` → `data: {amendments: Amendment[]}`

Amendment: `{id, run_id, section_id, label, simulated: true, created_at, old_text, new_text}`
Impact: `{amendment_id, changed_sections: string[], affected_obligations: string[], affected_conflicts: string[], affected_controls: string[], rerun_agents: string[], impact_report: string, before_after: {before: {...}, after: {...}}}`

## Reports
- `GET /api/runs/{runId}/report` → `data: {report: {title, generated_at, sections: {heading, html}[], disclaimer}}`
- `GET /api/runs/{runId}/report.pdf` → PDF file (application/pdf)
- `GET /api/runs/{runId}/report.html` → standalone HTML

## Settings / Security
- `GET /api/health` → `{ok:true, data:{status, mode: "gemini"|"offline", version}}`
- `GET /api/settings` → `data: {settings: {gemini_configured: boolean, mode: string, data_retention_days: number}}`

## Error codes
`UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `VALIDATION_ERROR`, `RATE_LIMITED`, `PAYLOAD_TOO_LARGE`, `UNSUPPORTED_MEDIA`, `INTERNAL`
