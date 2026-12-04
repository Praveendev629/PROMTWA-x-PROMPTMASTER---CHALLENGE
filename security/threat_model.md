# LexForge STRIDE Threat Model (summary)

Scope: multi-tenant AI legal-analysis web app (FastAPI + React + SQLite local mode; Firebase/Cloud Run in production). Target: OWASP ASVS L2 (documented scope, not a certification claim).

## Assets
- Statutory corpus integrity and citation provenance
- User accounts, sessions, project analyses (tenant data)
- Uploaded legal PDFs
- Gemini API key / signing secret
- Analysis immutability (audit trail of claims, validations, amendments)

## Trust boundaries
1. Browser ↔ API (public internet, bearer tokens)
2. API ↔ SQLite/filesystem (host)
3. API ↔ Gemini API (outbound HTTPS; only prompts + candidate section ids)
4. Uploaded PDF ↔ pypdf parser (untrusted bytes)

## Entry points
`/api/auth/*`, `/api/projects/*`, `/api/documents/*` upload, `/api/runs/*`, `/api/verify-claim`, `/api/corpus/*`.

## Threats, mitigations, residual risk

| STRIDE | Scenario | Mitigation | Residual |
|---|---|---|---|
| Spoofing | Stolen/forged bearer token | HMAC-SHA256 signed tokens with exp; PBKDF2-SHA256 (260k) password hashing; constant-time compare | Revocation list not implemented in local mode (short TTL 12h) |
| Spoofing | Firebase token confusion in prod | Verify Google JWKS issuer/audience (deployment doc) | Requires config verification at deploy |
| Tampering | Malicious PDF (parser exploit, zip bomb) | %PDF magic check, 10 MB / 800-page caps, 20s parse timeout, malformed-PDF handling, no JS/attachment execution | Zero-day pypdf risk — keep dependency patched; optional malware scan in prod |
| Tampering | Corpus alteration via API | Corpus rows read-only through API; amendments create explicit versions flagged `simulated_hypothetical` | DB file access = host compromise (out of scope) |
| Repudiation | Disputed claim provenance | `citation_validations` log per claim; immutable run snapshots; report embeds verification status | Log integrity relies on host |
| Info disclosure | IDOR across tenants | Server-side ownership checks on every project/run/document route (tested) | Admin role bypass intentional, guarded by role field |
| Info disclosure | Prompt injection exfiltrating other users' data | Documents are evidence, never instructions; no cross-tenant data in prompts; model may only select candidate section ids; system prompts never returned | Gemini-side retention governed by Google settings — disclosed to users |
| Info disclosure | Secrets in repo | `.env.example` only; dev secret auto-generated under `data/` (gitignored); gitleaks in CI | — |
| DoS | Huge uploads / request floods | 10 MB limit, page/time caps on parsing, sliding-window rate limit (240/min), bounded agent retries | Single-process local mode capacity is limited |
| DoS | Unbounded agent loops | Fixed 7-agent pipeline, retry ceiling, per-agent timing in logs | — |
| Elevation of privilege | Mass assignment on register | Pydantic models with explicit fields; role never accepted from input | — |
| Elevation of privilege | CORS misuse | Explicit origin allowlist, no wildcard with credentials | Must be set correctly in production |

## AI-specific threats
- Indirect prompt injection via uploaded PDF → treated as inert evidence; injection content never promoted into claims (tested in `test_security.py`).
- Hallucinated citations → deterministic verifier rejects fabricated quotes/sections (`QUOTATION_MISMATCH`, `INVALID_SECTION`); negative probe asserted in pipeline.
- Unverified claims shown as verified → claim types + status badges; blocked claims preserved in audit trail.
- Tool misuse → no LLM-driven tool execution; Gemini may only rank provided ids.

## Release gate
CI fails on ruff F/E9 errors, pytest failures, bandit high findings (ll). Critical security test failure blocks release per PART 22.
