# Security checklist & verification status

| Control | Status | Evidence |
|---|---|---|
| OWASP-aligned input validation (strict Pydantic schemas) | PASS | `app/api/*`, tests `test_auth`, `test_security` |
| Server-side authorization on every tenant route | PASS | `_owned_project` checks; tests `test_projects_analysis` (IDOR 403), `test_security` (document IDOR) |
| Password hashing PBKDF2-SHA256 260k + per-user salt | PASS | `app/security/auth.py` |
| Bearer tokens HMAC-SHA256 + expiry | PASS | `app/security/auth.py` |
| Rate limiting (sliding window) | PASS | `app/security/ratelimit.py` (240/min default) |
| Security headers (nosniff, DENY, CSP, referrer) | PASS | `test_security.test_headers_present` |
| CORS explicit allowlist | PASS | `test_security.test_cors_allowlist` |
| File upload: magic-byte check, size/page/time limits, malformed PDF handling | PASS | `app/ingestion/pdf_extractor.py`, tests |
| Prompt-injection resistance (docs = evidence, not instructions) | PASS | `test_security.test_prompt_injection_document_is_evidence_not_instructions` |
| Deterministic citation verification + fabricated-quote rejection | PASS | `app/citations/verifier.py`, `test_citations.py`, pipeline negative probe |
| Secrets only via env / auto-generated dev secret (gitignored) | PASS | `.env.example`, `config.py`, `.gitignore` |
| Tenant-isolated run/report access | PASS | tests IDOR cases |
| Dependency vulnerability scan (npm audit / pip-audit) | PARTIAL | `npm audit`: 5 advisories remain, **all in dev-only tooling** (vitest/tinypool/vite dev server/esbuild) — not present in the production bundle served to users; `react-router-dom` upgraded to v7 to clear the ReDoS advisory. Re-run `npm audit fix` before release. |
| Secret scanning (gitleaks) | CONFIGURED | CI workflow (non-blocking on fork PRs) |
| Bandit static security analysis | CONFIGURED | CI backend job (`-ll`) |
| DAST (OWASP ZAP) | NOT TESTED | requires deployed staging environment |
| Firebase rules emulator tests | BLOCKED | Firebase project credentials not available in this environment |
| Formal OWASP ASVS certification | NOT CLAIMED | target only; see threat_model.md |

**Known high-risk items / limitations**
- Local mode has no token revocation list (mitigated by 12h TTL).
- SQLite file is trusted-host only; production must use Firestore with security rules.
- DPDP Rules (prescribed timelines/forms) are not in the corpus — flagged as unresolved in reports.

Release status per PART 22: no unresolved critical vulnerabilities identified by the
automated suite; items above marked PARTIAL/NOT TESTED remain disclosed.
