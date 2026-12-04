# LexForge architecture

## Overview
```
React + TS (Vite)  --/api-->  FastAPI
                                ├─ security/   auth, rate limit, headers
                                ├─ api/        routes (thin; envelope responses)
                                ├─ agents/     7 specialized agents + orchestrator
                                ├─ retrieval/  keyword-scored section retrieval
                                ├─ citations/  deterministic verifier
                                ├─ conflicts/  formal conflict matrix rules
                                ├─ architecture/ React Flow spec generator
                                ├─ amendments/ versioned simulation + impact
                                ├─ reports/    HTML + PDF export
                                ├─ ingestion/  PDF extraction (pypdf)
                                └─ database/   SQLite (local) / Firestore (prod target)
legal_corpus/*.json  → seeded into DB at startup (verified statutes only)
```

## Pipeline (deterministic order)
1. **Regulatory Research Agent** — retrieves verified sections for selected jurisdictions (Gemini optionally ranks candidates only).
2. **Obligation Extraction Agent** — template-based extraction keyed by section_id (every obligation carries its section reference).
3. **Conflict Detection Agent** — themed rule engine producing the formal conflict matrix with quotes, reasoning, exceptions, reconciliation, residual uncertainty.
4. **Compliance Architecture Agent** — builds React Flow nodes/edges + controls; each control links problem → statutory evidence → implementation → limitations → residual uncertainty.
5. **Citation Verification Agent** — deterministic verification of every claim + negative probe (fabricated quote must be rejected).
6. **Regulatory Change Agent** — tracks simulated amendments and affected records.
7. **Final Report and Quality Agent** — completeness checks, unresolved questions, human-review flags.

Agents have bounded retries, per-agent timing traces, and never decide control flow.

## Key contracts
- API: `docs/api.md`
- Verification statuses: `VERIFIED_TEXT_AND_SOURCE`, `VERIFIED_CITATION_BUT_UNSUPPORTED_CLAIM`, `UNVERIFIED_SOURCE`, `INVALID_SECTION`, `QUOTATION_MISMATCH`, `OUTDATED_VERSION`, `INSUFFICIENT_EVIDENCE`, `REQUIRES_HUMAN_REVIEW`
- Conflict classes: `DIRECT_CONFLICT`, `APPARENT_CONFLICT`, `CONDITIONAL_CONFLICT`, `NO_CONFLICT_ESTABLISHED`, `INSUFFICIENT_EVIDENCE`

## Data model (v1, SQLite)
`users, projects, documents, sections (versioned, superseded_by), runs (immutable result JSON), agent_logs, amendments (simulated flag + impact JSON), citation_validations`.
Source → claim → conflict → architecture relationships are preserved inside the run snapshot; historical runs are never mutated.

## Production path
Firebase Auth (ID token verification) + Firestore + Cloud Run + Secret Manager + GCS.
See `docs/deployment.md` notes in README quick start.
