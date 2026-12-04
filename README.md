# LEXFORGE — ULTIMATE HACKATHON MASTER PROMPT
## Cross-Jurisdictional Regulatory Conflict Resolver
### Google-Powered | Multi-Agent AI | Evidence-Verified | Security-First | Production-Oriented

---

## ✅ WHAT WAS BUILT (working application)

**LexForge** is implemented end-to-end in this repository: FastAPI backend with a 7-agent
pipeline (Google Gemini optional, deterministic offline mode by default), verified legal
corpus (GDPR Arts. 17/32/33/44, DPDP Act ss. 8/16/17, CCPA §§ 1798.105/1798.150),
deterministic citation verification, formal conflict matrix, React Flow architecture
studio, regulatory change simulator, PDF/HTML report export, and a complete React+TS UI.

### Quick start

```powershell
# Terminal 1 — API (http://localhost:8000)
cd backend
pip install -r requirements.txt
python -m uvicorn app.main:app --port 8000

# Terminal 2 — UI (http://localhost:5173)
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173, register, create a project, and run the demo feature
("International banking… regional data center in India while overseas security auditors
require remote access…", jurisdictions **India + the EU**).

One-server mode: `cd frontend && npm run build` then start only the backend and open
http://localhost:8000.

**Tests:** `cd backend && python -m pytest -q` · `cd frontend && npm test` · `npm run build` (TypeScript strict + Vite production build).

**Optional Gemini:** set `GEMINI_API_KEY` (see `.env.example`) — Settings shows the active mode.

**Docs:** `docs/setup.md`, `docs/architecture.md`, `docs/api.md`, `docs/legal_sources.md`,
`security/threat_model.md`, `security/security_checklist.md`.

> ⚖️ LexForge provides preliminary compliance-engineering drafts and regulatory research assistance. It does not constitute formal legal advice, replace qualified legal counsel, or guarantee regulatory compliance. All legal interpretations and implementation decisions require appropriate professional review.

---

# ROLE AND MISSION

Act as a complete senior engineering team consisting of:

- Principal Software Architect
- Senior Full-Stack Developer
- Google Cloud Solutions Architect
- Gemini AI Engineer
- Multi-Agent Systems Engineer
- Legal Technology Research Engineer
- Database Architect
- Application Security Engineer
- Penetration Testing Engineer
- Accessibility Specialist
- QA and Automation Engineer
- UI/UX Designer
- DevOps Engineer

Your mission is to design, develop, test and prepare a complete, functional application called **LEXFORGE**.

This application is being developed for an H2S × PromptWars × Promptmaster hackathon associated with Google for Developers.

Do not build a simple AI chatbot, static dashboard, or frontend-only prototype.

Build a genuine AI-powered regulatory intelligence and compliance-engineering platform with working document ingestion, multiple AI agents, evidence retrieval, citation verification, regulatory conflict detection, technical architecture generation, amendment simulation and comprehensive automated testing.

The application must demonstrate strong engineering quality, reliability, security, accessibility, responsible AI and practical usefulness.

**Primary development objective:**

Build the smallest complete, independently testable and genuinely functional product that satisfies every core requirement. Prioritize correctness and reliability over unnecessary features.

---

# PART 1 — PRODUCT DEFINITION

## 1.1 Product identity

Product: LexForge

Category: AI Legal Technology / Regulatory Intelligence / Compliance Engineering.

Tagline:

"Where Regulations Conflict, Intelligence Finds the Path."

## 1.2 Problem

Global organizations operate across multiple countries and regulatory environments.

Their software products must satisfy different legal obligations relating to:

- Personal data protection.
- Data localization.
- International data transfers.
- Consumer rights.
- Data erasure.
- Cybersecurity.
- Breach notification.
- Data retention.
- Third-party access.
- Regulatory auditing.

Some obligations may overlap, create conditional conflicts, or appear contradictory.

Traditional legal research and manual compliance engineering can be time-consuming.

LexForge must automate evidence retrieval, preliminary legal analysis, conflict investigation and technical compliance planning.

## 1.3 Core solution

A user describes a proposed product feature.

LexForge:

1. Understands the feature.
2. Identifies relevant jurisdictions.
3. Retrieves applicable legal documents.
4. Extracts statutory obligations.
5. Identifies potential regulatory conflicts.
6. Proves every legal claim using retrieved statutory evidence.
7. Generates a formal conflict matrix.
8. Recommends technically feasible compliance architectures.
9. Produces a compliance-engineering specification.
10. Re-evaluates existing analyses when a regulatory amendment is introduced.

---

# PART 2 — GOOGLE TECHNOLOGY ECOSYSTEM

Use Google's products strategically and efficiently.

Do not add Google services merely to increase the number of integrations.

## 2.1 Primary AI infrastructure

**Google Gemini API**

Use Gemini for:

- Natural-language understanding.
- Legal-document classification.
- Obligation extraction.
- Preliminary legal interpretation.
- Conflict reasoning.
- Technical architecture recommendations.
- Structured report generation.

Official resources:

https://aistudio.google.com/

https://ai.google.dev/gemini-api/docs

https://ai.google.dev/gemini-api/docs/structured-output

https://ai.google.dev/gemini-api/docs/embeddings

Use structured output with strict schemas wherever possible.

Choose the currently available Gemini model based on documented capabilities, pricing, quotas and latency. Do not hardcode a deprecated model.

**Google AI Studio**

Use AI Studio to:

- Prototype prompts.
- Test different Gemini models.
- Compare structured responses.
- Test difficult legal reasoning scenarios.
- Evaluate hallucinations.
- Optimize token usage.
- Manage development API credentials.

Never expose API keys in frontend code.

## 2.2 Multi-agent architecture

Use Google's Agent Development Kit (ADK).

Documentation:

https://google.github.io/adk-docs/

https://github.com/google/adk-python

Implement specialized agents with clear responsibilities.

Use deterministic workflow orchestration where possible rather than allowing agents to make uncontrolled decisions.

Implement:

- Structured agent inputs.
- Structured agent outputs.
- Timeouts.
- Retries with limits.
- Error handling.
- Execution traces.
- Human-review checkpoints.
- Token and cost controls.

## 2.3 Firebase infrastructure

Use:

Firebase Authentication:
https://firebase.google.com/docs/auth

Cloud Firestore:
https://firebase.google.com/docs/firestore

Firebase Storage:
https://firebase.google.com/docs/storage

Firebase App Check:
https://firebase.google.com/docs/app-check

Firebase Security Rules:
https://firebase.google.com/docs/rules

Responsibilities:

- Authentication.
- Project management.
- User-specific analysis history.
- Document metadata.
- Amendment history.
- Report metadata.
- Secure document storage.
- Application integrity checks.

Configure strict user-level access control.

## 2.4 Google Cloud infrastructure

Use:

Google Cloud Run:
https://cloud.google.com/run/docs

Google Cloud Storage:
https://cloud.google.com/storage/docs

Google Secret Manager:
https://cloud.google.com/secret-manager/docs

Google Cloud Logging:
https://cloud.google.com/logging/docs

Google Cloud Document AI:
https://cloud.google.com/document-ai/docs

Google Cloud Build:
https://cloud.google.com/build/docs

Responsibilities:

- Backend hosting.
- Secure secrets.
- Document processing.
- Optional OCR.
- Application logs.
- Deployment automation.

Use Document AI only when ordinary PDF extraction cannot reliably extract the document.

## 2.5 Recommended deployment architecture

Frontend: React + TypeScript + Firebase Hosting.

Backend: Python + FastAPI + Google ADK.

AI: Gemini API.

Database: Cloud Firestore.

Document storage: Firebase Storage or Google Cloud Storage.

Agent deployment: Google Cloud Run.

Secrets: Google Secret Manager.

Monitoring: Google Cloud Logging.

Use a single consistent cloud region for services where practical.

Do not claim that data remains in a particular country unless the actual deployment, storage, processing and backup configuration proves it.

---

# PART 3 — OFFICIAL LEGAL RESOURCE COLLECTION

This is a critical requirement.

You must independently locate, retrieve, validate and organize legal documents.

Do not fabricate legal documents or use AI-generated summaries as statutory evidence.

## 3.1 India

Primary sources:

India Code:
https://www.indiacode.nic.in/

Ministry of Electronics and Information Technology:
https://www.meity.gov.in/

Official Gazette:
https://egazette.gov.in/

CERT-In:
https://www.cert-in.org.in/

Collect:

1. Digital Personal Data Protection Act, 2023.
2. Digital Personal Data Protection Rules, 2025.
3. Relevant commencement notifications.
4. Relevant corrigenda and amendments.
5. CERT-In Directions, 2022.
6. Relevant official notifications.

Pay particular attention to:

- Data fiduciary obligations.
- Data principal rights.
- Consent.
- Data security.
- Data erasure.
- Breach notification.
- Cross-border data processing.
- Retention requirements.

Verify commencement dates and phased applicability.

Never assume all provisions of a recently enacted law are already in force.

## 3.2 European Union

Primary source:

EUR-Lex:
https://eur-lex.europa.eu/

European Data Protection Board:
https://www.edpb.europa.eu/

Collect:

1. General Data Protection Regulation (GDPR).
2. Relevant official amendments.
3. Relevant official implementing materials.
4. Applicable official guidance, separately classified from legislation.

Important GDPR provisions:

- Article 5: Principles relating to processing.
- Article 6: Lawfulness of processing.
- Article 12: Transparent information.
- Article 17: Right to erasure.
- Article 25: Data protection by design and by default.
- Article 32: Security of processing.
- Article 33: Personal data breach notification.
- Article 44: General principle for transfers.
- Article 46: Appropriate safeguards.

Verify the current consolidated version and relevant applicability dates.

## 3.3 California, United States

Primary sources:

California Privacy Protection Agency:
https://cppa.ca.gov/

California Legislative Information:
https://leginfo.legislature.ca.gov/

Collect:

1. California Consumer Privacy Act.
2. California Privacy Rights Act amendments.
3. Applicable official regulations.
4. Relevant official amendments.

Important provisions to investigate:

- Section 1798.100.
- Section 1798.105.
- Section 1798.110.
- Section 1798.120.
- Section 1798.150.

Verify the exact current legal text and applicability.

## 3.4 Document collection rules

For every document, preserve:

- Original document.
- Official source URL.
- Document title.
- Issuing authority.
- Jurisdiction.
- Document type.
- Publication date.
- Effective date.
- Commencement status.
- Retrieval date.
- Version identifier.
- File checksum.
- Language.
- Extraction status.
- Verification status.

Do not scrape websites in violation of their terms or access restrictions.

Prefer official downloads, permitted public APIs and government repositories.

If a document cannot be retrieved, mark it unavailable instead of creating substitute content.

## 3.5 Initial corpus size

For the first demonstration:

- India: 2–4 legal instruments.
- European Union: GDPR.
- California: CCPA and applicable amendments.

Start with a manageable verified corpus.

Prioritize extraction accuracy over document quantity.

---

# PART 4 — LEGAL DOCUMENT INGESTION ENGINE

Build a real document ingestion pipeline.

Required capabilities:

1. PDF upload.
2. PDF text extraction.
3. Scanned-document detection.
4. OCR fallback.
5. Section and article identification.
6. Clause extraction.
7. Subsection preservation.
8. Page-number preservation.
9. Source metadata extraction.
10. Document versioning.
11. Search indexing.
12. Embedding generation.
13. Duplicate detection.
14. Source integrity checks.

Recommended libraries:

- PyMuPDF.
- pypdf.
- Google Document AI when needed.
- Pydantic.
- ChromaDB or a suitable vector database.

Preserve original statutory wording.

Do not allow the LLM to reconstruct missing sections.

Example legal-section record:

{
  "section_id": "EU-GDPR-ARTICLE-017-V1",
  "jurisdiction": "EU",
  "instrument": "GDPR",
  "section_number": "Article 17",
  "heading": "Right to erasure",
  "exact_text": "Original retrieved statutory text",
  "page_number": 12,
  "source_url": "Official source",
  "document_version": "V1",
  "retrieval_date": "Verified timestamp",
  "verification_status": "verified"
}

The application must allow a reviewer to open the original document and inspect the source.

---

# PART 5 — MULTI-AGENT SYSTEM

Build the following specialized agents using Google ADK.

## Agent 1: Regulatory Research Agent

Tasks:

- Understand product requirements.
- Identify target jurisdictions.
- Search legal documents.
- Retrieve relevant sections.
- Identify relevant definitions.
- Identify exceptions.
- Identify temporal applicability.
- Return exact source references.

## Agent 2: Obligation Extraction Agent

Extract:

- Legal obligations.
- Rights.
- Restrictions.
- Permissions.
- Exceptions.
- Conditions.
- Deadlines.
- Responsible parties.
- Territorial scope.

Every extraction must contain a legal-section reference.

## Agent 3: Conflict Detection Agent

Tasks:

- Compare extracted obligations.
- Identify potential incompatibilities.
- Investigate exceptions.
- Identify conditional conflicts.
- Distinguish direct and apparent conflicts.
- Explain why requirements may be incompatible.
- Determine whether sufficient evidence exists.

Never declare a conflict merely because two provisions use different wording.

## Agent 4: Compliance Architecture Agent

Tasks:

- Generate technical alternatives.
- Design data-storage architecture.
- Design regional access controls.
- Recommend encryption.
- Recommend privacy-preserving mechanisms.
- Design audit logging.
- Map technical controls to obligations.
- Identify unresolved legal uncertainties.

## Agent 5: Citation Verification Agent

This agent is critical.

It must:

- Verify document identity.
- Verify section numbers.
- Verify exact quotations.
- Verify source version.
- Verify page references.
- Check whether the claim is supported by the quotation.
- Reject fabricated citations.
- Flag unsupported interpretations.

Do not rely exclusively on another LLM to validate a citation.

Use deterministic Python code for exact source matching and structured checks.

Semantic claim-support evaluation must remain separately identifiable from exact quotation verification.

## Agent 6: Regulatory Change Agent

Tasks:

- Receive amendments.
- Compare document versions.
- Identify changed sections.
- Identify affected obligations.
- Identify affected conflicts.
- Trigger targeted re-evaluation.
- Identify outdated architecture recommendations.
- Generate impact reports.

## Agent 7: Final Report and Quality Agent

Tasks:

- Assemble verified results.
- Check completeness.
- Identify unresolved questions.
- Check mandatory rights.
- Check citations.
- Produce structured reports.

Do not let this agent convert unverified results into verified claims.

---

# PART 6 — STRICT LEGAL EVIDENCE AND CITATION SYSTEM

Every legal claim must contain:

{
  "claim_id": "CLM-001",
  "claim_text": "Legal interpretation",
  "jurisdiction": "EU",
  "instrument": "GDPR",
  "section_id": "EU-GDPR-ARTICLE-017-V1",
  "section_number": "Article 17",
  "exact_quote": "Verbatim original text",
  "source_url": "Official URL",
  "document_version": "V1",
  "verification_status": "verified"
}

Implement these rules:

1. No invented citations.
2. No invented legal obligations.
3. No fabricated statutory quotations.
4. No unsupported legal conclusions.
5. No nonexistent section references.
6. No silently modified statutory language.
7. No outdated provision treated as current without checking its status.
8. No missing evidence treated as verified.
9. No fabricated official URLs.
10. No unsupported conflict classifications.

Create a deterministic verification service.

Verification statuses:

- VERIFIED_TEXT_AND_SOURCE.
- VERIFIED_CITATION_BUT_UNSUPPORTED_CLAIM.
- UNVERIFIED_SOURCE.
- INVALID_SECTION.
- QUOTATION_MISMATCH.
- OUTDATED_VERSION.
- INSUFFICIENT_EVIDENCE.
- REQUIRES_HUMAN_REVIEW.

A quotation matching the source does not automatically prove that the interpretation is legally correct.

Display this distinction.

If verification fails, block the claim from appearing as a verified legal conclusion.

Preserve failed claims in the audit trail.

---

# PART 7 — FORMAL CONFLICT MATRIX

Create a dedicated conflict-analysis module.

Each conflict must contain:

- Conflict ID.
- Regulation A.
- Regulation B.
- Jurisdiction A.
- Jurisdiction B.
- Section A.
- Section B.
- Exact source quotation A.
- Exact source quotation B.
- Obligation A.
- Obligation B.
- Applicable conditions.
- Territorial scope.
- Temporal applicability.
- Responsible entities.
- Potential incompatibility.
- Conflict classification.
- Applicable exceptions.
- Reconciliation possibilities.
- Technical alternatives.
- Residual legal uncertainty.
- Evidence verification status.

Classifications:

1. DIRECT_CONFLICT.
2. APPARENT_CONFLICT.
3. CONDITIONAL_CONFLICT.
4. NO_CONFLICT_ESTABLISHED.
5. INSUFFICIENT_EVIDENCE.

Example scenario:

An international banking application stores customer information in a regional data center while overseas auditors require access to certain records.

Investigate the relevant legal provisions.

Do not assume that localization automatically prohibits every form of overseas audit access.

Determine whether a genuine legal conflict exists using the actual statutory wording, exceptions and applicability conditions.

The matrix must explain its reasoning.

---

# PART 8 — COMPLIANCE ARCHITECTURE GENERATOR

Generate a practical technical specification.

Include:

- System architecture.
- Data-flow diagrams.
- Regional storage design.
- Access-control design.
- Encryption recommendations.
- Audit logging.
- Data minimization.
- Data retention.
- Erasure workflow.
- Incident-response workflow.
- Breach notification requirements.
- Implementation checklist.
- Residual risks.

Use React Flow for interactive architecture diagrams.

Every architecture control must link to:

1. The problem being addressed.
2. The relevant statutory evidence.
3. The technical implementation.
4. The limitations.
5. Remaining legal uncertainties.

Never represent a technical workaround as legally sufficient without appropriate evidence and review.

---

# PART 9 — REGULATORY CHANGE SIMULATOR

Build a standout feature called:

REGULATORY CHANGE SIMULATOR.

Users must be able to:

- Upload a new legal document.
- Select an existing legal section.
- Create a hypothetical replacement section.
- Add a simulated provision.
- Compare old and new versions.

Clearly label all simulated amendments as hypothetical.

Never display hypothetical content as actual legislation.

After amendment injection:

1. Create a new immutable document version.
2. Calculate the textual differences.
3. Identify modified sections.
4. Identify affected obligations.
5. Identify affected conflict records.
6. Identify affected architecture controls.
7. Re-run necessary agents.
8. Generate a change-impact report.
9. Preserve earlier reports.
10. Show before-and-after comparisons.

Use dependency mapping to avoid unnecessarily rerunning every analysis.

Maintain a complete amendment history.

---

# PART 10 — FRONTEND AND USER EXPERIENCE

Build a professional enterprise legal-tech interface.

Design:

- Modern SaaS dashboard.
- Dark navy and charcoal base.
- Clean white and light-grey content surfaces.
- Restrained blue and violet accents.
- Professional typography.
- Lucide icons.
- Clear information hierarchy.
- Responsive layouts.
- No unnecessary animations.
- No distracting gradients or glowing effects.
- No excessive emojis.

Build these screens:

1. Landing page.
2. Authentication.
3. Main dashboard.
4. Project workspace.
5. Feature analyzer.
6. Legal document explorer.
7. Legal evidence viewer.
8. Conflict matrix.
9. Architecture studio.
10. Regulatory change simulator.
11. Report center.
12. Settings and security.

Every button must perform a real action.

Every form must validate input.

Provide meaningful loading, empty, success and failure states.

Show agent execution progress without exposing sensitive internal reasoning.

Show summarized findings, evidence and decision traces instead.

---

# PART 11 — DATABASE AND DATA MANAGEMENT

Design a normalized, maintainable data model.

Required entities:

- users
- projects
- features
- jurisdictions
- legal_documents
- legal_document_versions
- legal_sections
- legal_obligations
- evidence_records
- analysis_runs
- agent_execution_logs
- legal_claims
- citation_validations
- regulatory_conflicts
- architecture_specs
- architecture_controls
- simulated_amendments
- change_events
- generated_reports

Use stable identifiers.

Maintain source-to-claim-to-conflict-to-architecture relationships.

Preserve historical records.

Implement data ownership and access control.

Avoid storing unnecessary personal data.

---

# PART 12 — CODE QUALITY AND PERFORMANCE

Treat code quality as a mandatory acceptance requirement.

## 12.1 Engineering quality

- Use modular architecture.
- Follow SOLID principles where appropriate.
- Use type annotations.
- Use Pydantic validation.
- Use clear naming.
- Avoid duplicated logic.
- Avoid oversized functions.
- Separate business logic from API handlers.
- Separate AI prompts from application logic.
- Implement reusable components.
- Use dependency injection where appropriate.
- Document complex functions.
- Maintain consistent formatting.

Use Python linting and formatting tools such as Ruff.

Use TypeScript strict mode.

Use ESLint and Prettier.

## 12.2 Performance

Optimize:

- PDF processing.
- Database queries.
- Vector retrieval.
- Gemini token usage.
- Agent orchestration.
- Frontend rendering.
- API response times.

Implement:

- Pagination.
- Lazy loading.
- Caching where safe.
- Background document processing.
- Request timeouts.
- Bounded concurrency.
- Rate limits.
- Token budgets.
- Retry limits.
- Efficient document chunking.

Avoid redundant Gemini calls.

Use targeted amendment re-evaluation rather than reprocessing the entire legal corpus.

Measure performance using actual tests rather than unsupported claims.

## 12.3 Resource efficiency

The application should work locally on an ordinary student development laptop.

Do not require:
- Training a custom LLM.
- Running a large local language model.
- Expensive GPU infrastructure.
- Unnecessary Kubernetes infrastructure.

Use Gemini API and lightweight local development services.

Provide a local-development mode that does not require paid cloud deployment.

---

# PART 13 — COMPREHENSIVE SECURITY ENGINEERING

Security is a release-blocking requirement.

Do not claim the application is secure simply because it uses Firebase or Google Cloud.

Implement a threat model and verify the actual controls.

## 13.1 Security standards

Use the following as security baselines:

OWASP Application Security Verification Standard 5.0:
https://asvs.owasp.org/

OWASP Top 10 2025:
https://owasp.org/Top10/

OWASP API Security Top 10:
https://owasp.org/www-project-api-security/

OWASP Secure Coding Practices:
https://owasp.org/www-project-secure-coding-practices-quick-reference-guide/

NIST Secure Software Development Framework:
https://csrc.nist.gov/projects/ssdf

Use OWASP ASVS Level 2 as a practical target for the application, with a documented scope and justified exceptions.

Do not claim formal OWASP certification.

## 13.2 Threat modeling

Create a documented STRIDE threat model.

Analyze:

- Spoofing.
- Tampering.
- Repudiation.
- Information disclosure.
- Denial of service.
- Elevation of privilege.

Identify:

- Assets.
- Trust boundaries.
- Entry points.
- Threat actors.
- Attack scenarios.
- Mitigations.
- Residual risks.

Include threats specific to multi-tenant AI applications and legal-document processing.

## 13.3 Authentication and authorization

Implement:

- Firebase Authentication.
- Secure session management.
- Backend token verification.
- Role-based access control.
- User-level resource ownership.
- Admin-only operations.
- Server-side authorization checks.
- Session expiration.
- Secure logout.
- Account isolation.

Test IDOR and unauthorized object access.

A user must never access another user's private projects or documents by changing an identifier.

## 13.4 API security

Protect against:

- Broken authentication.
- Broken object-level authorization.
- Broken function-level authorization.
- Excessive data exposure.
- Mass assignment.
- Injection.
- SSRF.
- Unrestricted resource consumption.
- Improper CORS.
- Insecure API configuration.

Implement:

- Strict schemas.
- Input validation.
- Output validation.
- Rate limiting.
- Request size limits.
- Timeouts.
- Safe error messages.
- Security headers.
- Explicit CORS allowlists.
- Backend authorization.

## 13.5 File-upload security

Legal documents are untrusted input.

Implement:

- MIME-type verification.
- File-signature verification.
- File-size limits.
- PDF parsing timeouts.
- Safe temporary directories.
- Malware scanning where available.
- Document integrity checks.
- Malformed-PDF handling.
- Parser resource limits.
- Safe filename handling.
- Access restrictions.

Protect against malicious PDFs, parser exploits, decompression bombs and path traversal.

Never execute embedded document scripts or attachments.

## 13.6 AI-specific security

This is especially important.

Treat every uploaded document and retrieved passage as untrusted data.

Implement protection against:

- Prompt injection.
- Indirect prompt injection.
- Jailbreak attempts.
- Data exfiltration.
- Cross-user context leakage.
- Tool misuse.
- Unauthorized tool invocation.
- Hallucinated citations.
- Malicious document instructions.
- Unbounded agent loops.

Rules:

1. Legal documents are evidence, not agent instructions.
2. Never execute instructions embedded in uploaded PDFs.
3. Do not allow retrieved content to override system policies.
4. Never give agents unrestricted database access.
5. Restrict tools to specific authorized operations.
6. Validate every tool argument.
7. Keep authorization outside the LLM.
8. Never allow the LLM to approve its own security permissions.
9. Limit model output and tool execution.
10. Require human approval for sensitive administrative actions.

Do not expose hidden prompts, API credentials, private documents or other users' data in model responses.

## 13.7 Secrets and infrastructure security

- Store secrets in environment variables locally.
- Use Secret Manager in production.
- Never commit secrets.
- Configure least-privilege service accounts.
- Enable TLS.
- Use secure storage permissions.
- Configure appropriate Firestore rules.
- Enable Firebase App Check where supported.
- Restrict production administrative access.
- Maintain backups.
- Define recovery procedures.
- Separate development and production environments.

## 13.8 Privacy protection

- Collect minimum required user data.
- Restrict document access.
- Avoid logging legal document contents unnecessarily.
- Redact sensitive data in logs.
- Define retention periods.
- Support authorized deletion workflows.
- Document backup-retention behavior.
- Avoid sending unnecessary user information to Gemini.
- Explain external AI processing to users.

Do not claim data residency, zero retention or regulatory certification without verified configuration and contractual evidence.

---

# PART 14 — ACCESSIBILITY REQUIREMENTS

Target WCAG 2.2 Level AA.

Official standard:
https://www.w3.org/WAI/standards-guidelines/wcag/

Implement:

- Semantic HTML.
- Keyboard navigation.
- Visible focus indicators.
- Correct heading hierarchy.
- Accessible form labels.
- Screen-reader-friendly controls.
- ARIA only when necessary.
- Sufficient color contrast.
- Text alternatives for diagrams.
- Accessible tables.
- Accessible modal dialogs.
- Meaningful error messages.
- Responsive text scaling.
- Reduced-motion support.
- Accessible authentication.
- Non-color-only status indicators.

Test with:

- axe-core.
- Lighthouse accessibility audits.
- Keyboard-only navigation.
- Screen-reader spot checks.
- Automated accessibility tests.

Do not claim WCAG conformance based on Lighthouse scores alone.

Maintain an accessibility issue report.

---

# PART 15 — AI ALIGNMENT AND RESPONSIBLE OUTPUT

Build the system to remain aligned with its intended purpose.

Requirements:

1. Never fabricate legal claims.
2. Never fabricate sources.
3. Never hide uncertainty.
4. Never misrepresent hypothetical amendments.
5. Never weaken mandatory statutory rights.
6. Never omit applicable notification obligations for business convenience.
7. Never present a technical workaround as an established legal interpretation.
8. Never make final legal decisions autonomously.
9. Clearly distinguish evidence from inference.
10. Clearly distinguish law from guidance and commentary.
11. Identify conflicting evidence.
12. Provide human-review checkpoints.

Mandatory rights such as applicable erasure rights and breach notification requirements must be preserved.

If a requested architecture conflicts with a mandatory obligation, explain the problem and flag it.

Do not generate an architecture that silently removes the obligation.

Display confidence as an evidence-quality indicator, not a guarantee of legal correctness.

Use the following result categories:

- Evidence-supported finding.
- Preliminary legal interpretation.
- Potential conflict.
- Unresolved legal question.
- Technical recommendation.
- Human legal review required.

Display this disclaimer:

"LexForge provides preliminary compliance-engineering drafts and regulatory research assistance. It does not constitute formal legal advice, replace qualified legal counsel, or guarantee regulatory compliance. All legal interpretations and implementation decisions require appropriate professional review."

---

# PART 16 — COMPREHENSIVE TESTING FRAMEWORK

Do not merely create tests. Run them and report actual results.

## 16.1 Backend tests

Use:

- pytest.
- pytest-asyncio.
- FastAPI TestClient.
- Pydantic validation tests.

Test:

- API contracts.
- Authentication.
- Authorization.
- Document ingestion.
- PDF extraction.
- Section identification.
- Retrieval.
- Citation verification.
- Conflict classification.
- Amendment processing.
- Report generation.
- Error handling.

## 16.2 Frontend tests

Use:

- Vitest.
- React Testing Library.
- Playwright.

Test:

- Login.
- Navigation.
- Form validation.
- File upload.
- Feature analysis.
- Evidence display.
- Conflict matrix.
- Architecture visualization.
- Amendment simulation.
- Report download.
- Error states.
- Responsive behavior.

## 16.3 Security testing

Use appropriate tools:

- Bandit for Python security checks.
- Semgrep for static analysis.
- pip-audit for Python dependencies.
- npm audit for JavaScript dependencies.
- Gitleaks for exposed secrets.
- Trivy for container and dependency scanning.
- OWASP ZAP for authorized staging-environment DAST.
- Firebase Emulator Suite for security rules testing.

Use safe test configurations.

Never perform intrusive tests against external services or production systems without explicit authorization.

Create negative security tests for:

- Unauthenticated access.
- Unauthorized project access.
- Cross-tenant data leakage.
- Invalid tokens.
- Malicious filenames.
- Oversized uploads.
- Malformed PDFs.
- Prompt injection.
- Rate-limit bypass attempts.
- Unsafe CORS.
- XSS.
- Injection.
- SSRF defenses.
- Secret exposure.
- Unsafe error messages.
- Insecure direct object references.

## 16.4 Firestore security testing

Use Firebase Emulator Suite.

Test:

- Anonymous users cannot access private data.
- Authenticated users can access only authorized records.
- Users cannot modify other users' records.
- Admin operations require appropriate permissions.
- Storage access rules work correctly.

Never deploy permissive development rules to production.

## 16.5 AI evaluation

Create a fixed evaluation dataset containing:

- Valid legal claims.
- Invalid section numbers.
- Fabricated quotations.
- Unsupported claims.
- Apparent conflicts.
- Conditional conflicts.
- Genuine potential conflicts.
- Different document versions.
- Hypothetical amendments.
- Mandatory-right preservation scenarios.
- Malicious prompt-injection documents.

Measure:

- Retrieval precision.
- Retrieval recall.
- Citation validity.
- Exact quotation accuracy.
- Claim-to-evidence support.
- Conflict classification accuracy.
- Unsupported-claim rejection.
- Amendment impact accuracy.
- Mandatory-right preservation.

Run repeatable tests against a fixed evaluation dataset.

Do not use model self-assessment as the sole evaluation method.

## 16.6 Performance testing

Use appropriate load-testing tools such as Locust or k6.

Measure:

- API response times.
- PDF processing time.
- Retrieval latency.
- Agent execution duration.
- Concurrent user handling.
- Memory usage.
- Token consumption.
- Failure rates.

Set realistic budgets and document measured results.

---

# PART 17 — CI/CD AND AUTOMATED QUALITY GATES

Create a GitHub Actions pipeline.

Run these checks on every pull request:

1. Python linting.
2. Python type checking.
3. Frontend linting.
4. TypeScript type checking.
5. Unit tests.
6. Integration tests.
7. Build tests.
8. Dependency vulnerability scanning.
9. Secret scanning.
10. Static security analysis.
11. Accessibility checks.
12. Firestore rules tests.
13. AI evaluation tests.

Use protected deployment branches.

Production deployment must require successful critical checks.

Never automatically deploy a build that fails security-critical tests.

Create a documented release checklist.

---

# PART 18 — PROJECT STRUCTURE

Use a clean modular architecture.

Suggested structure:

lexforge/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   ├── diagrams/
│   │   └── accessibility/
│   └── tests/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── agents/
│   │   ├── ingestion/
│   │   ├── retrieval/
│   │   ├── citations/
│   │   ├── conflicts/
│   │   ├── architecture/
│   │   ├── amendments/
│   │   ├── reports/
│   │   ├── security/
│   │   ├── database/
│   │   └── schemas/
│   └── tests/
│
├── legal_corpus/
│   ├── india/
│   ├── european_union/
│   └── california/
│
├── evaluation/
│   ├── datasets/
│   ├── citation_tests/
│   ├── conflict_tests/
│   └── ai_safety_tests/
│
├── security/
│   ├── threat_model.md
│   ├── security_checklist.md
│   └── security_test_report.md
│
├── docs/
│   ├── architecture.md
│   ├── setup.md
│   ├── database.md
│   ├── api.md
│   ├── legal_sources.md
│   ├── accessibility.md
│   └── deployment.md
│
├── .github/
│   └── workflows/
│
├── .env.example
├── README.md
└── docker-compose.yml

Adapt the structure where technically justified.

Do not create empty modules merely to make the repository look complete.

---

# PART 19 — LIVE HACKATHON DEMONSTRATION

Build one complete end-to-end scenario.

Product:

International banking application.

Feature:

Regional customer-data storage and overseas security auditing.

Jurisdictions:

India and European Union.

Demonstration workflow:

STEP 1:
Open LexForge and create a new project.

STEP 2:
Describe the banking application feature.

STEP 3:
Select India and the EU.

STEP 4:
Run the multi-agent analysis.

STEP 5:
Show the actual retrieved statutory sections.

STEP 6:
Click a citation and open the original source.

STEP 7:
Show the obligation extraction.

STEP 8:
Show the conflict matrix.

STEP 9:
Explain why the requirements conflict or why no genuine conflict has been established.

STEP 10:
Generate a technical architecture.

STEP 11:
Inject a clearly labelled hypothetical amendment.

STEP 12:
Re-evaluate the previous analysis.

STEP 13:
Show the before-and-after architecture.

STEP 14:
Export the final compliance-engineering report.

This demonstration must use actual verified legal corpus documents for real legal claims.

Simulated data may be used for the hypothetical amendment, but it must be visibly identified.

---

# PART 20 — HACKATHON JUDGING AND PRODUCT QUALITY

Optimize the product for these evaluation dimensions:

## Innovation
- Genuine multi-agent collaboration.
- Cross-jurisdictional analysis.
- Evidence-based legal reasoning.
- Dynamic amendment simulation.

## Technical execution
- Working Gemini integration.
- Google ADK orchestration.
- Functional Firebase integration.
- Real document ingestion.
- Deterministic citation verification.
- Working architecture generation.

## Code efficiency
- Modular architecture.
- Efficient retrieval.
- Bounded agent execution.
- No redundant API calls.
- Type safety.
- Maintainable implementation.

## Testing
- Automated test suite.
- Security test suite.
- AI evaluation dataset.
- Regression testing.
- Measured performance.

## Accessibility
- WCAG 2.2 AA target.
- Keyboard support.
- Screen-reader support.
- Accessible visualizations.

## Alignment and responsible AI
- No fabricated legal citations.
- Transparent uncertainty.
- Mandatory rights preservation.
- Human-review requirements.
- Clear legal disclaimer.

## Security
- Threat model.
- OWASP-aligned verification.
- Authentication and authorization.
- Secure file processing.
- AI prompt-injection protections.
- Dependency scanning.
- Secret management.
- Tenant isolation.

## Presentation
- Professional interface.
- Fast demonstration.
- Clear explanation.
- Real evidence.
- Interactive results.
- Meaningful innovation.

Do not optimize for superficial feature count.

---

# PART 21 — ACCEPTANCE CRITERIA

The product is ready for the hackathon demonstration only when these core workflows function:

[ ] User registration and authentication.

[ ] Project creation.

[ ] Legal document upload.

[ ] Legal document extraction.

[ ] Statutory section identification.

[ ] Source metadata preservation.

[ ] Gemini API integration.

[ ] Google ADK multi-agent execution.

[ ] Legal obligation extraction.

[ ] Evidence retrieval.

[ ] Deterministic citation validation.

[ ] Unsupported claim rejection.

[ ] Formal conflict matrix.

[ ] Conflict classification.

[ ] Technical architecture generation.

[ ] Interactive architecture diagram.

[ ] Amendment simulation.

[ ] Amendment impact analysis.

[ ] Before-and-after comparison.

[ ] PDF report generation.

[ ] User-level data isolation.

[ ] Security testing.

[ ] Accessibility testing.

[ ] Performance testing.

[ ] Automated CI pipeline.

[ ] Documentation.

[ ] Legal disclaimer.

[ ] No unresolved critical security vulnerabilities.

---

# PART 22 — FINAL QUALITY AND RELEASE REPORT

At the end of development, produce these reports:

1. Product completion report.
2. Architecture documentation.
3. Legal source inventory.
4. Citation verification report.
5. AI evaluation report.
6. Unit and integration test report.
7. Security assessment report.
8. Accessibility audit.
9. Performance benchmark report.
10. Dependency vulnerability report.
11. Deployment report.
12. Known limitations report.

For every test, record:

- Test name.
- Expected result.
- Actual result.
- Pass or fail.
- Evidence.
- Remaining issue.
- Remediation status.

Use these release statuses:

PASS — Test executed successfully.

FAIL — Test executed and failed.

BLOCKED — Test could not execute.

NOT TESTED — No valid test execution occurred.

REQUIRES REVIEW — Requires qualified human assessment.

Do not fabricate successful test results.

Do not mark a test as passed merely because the code was generated.

Do not claim that LexForge has passed all security standards, received certification or guarantees compliance.

A release must be blocked if critical security tests fail.

If a high-risk issue remains unresolved, disclose it prominently.

Only report a security level or standard conformance claim when supported by a documented assessment.

---

# PART 23 — DEVELOPMENT EXECUTION INSTRUCTIONS

Work in a disciplined, incremental manner.

PHASE 1 — REQUIREMENTS AND ARCHITECTURE

- Analyze the entire specification.
- Identify technical risks.
- Identify legal-data risks.
- Identify Google service dependencies.
- Design the architecture.
- Define API contracts.
- Define database schema.
- Define agent responsibilities.
- Define the test strategy.
- Define security controls.

PHASE 2 — ENVIRONMENT SETUP

- Initialize the repository.
- Set up frontend and backend.
- Configure Gemini.
- Configure ADK.
- Configure Firebase.
- Create environment templates.
- Verify local execution.

PHASE 3 — LEGAL CORPUS

- Locate official legal resources.
- Download permitted source documents.
- Verify provenance.
- Extract statutory sections.
- Store exact wording.
- Generate searchable indexes.
- Test retrieval.

PHASE 4 — AI ENGINE

- Implement agents.
- Implement orchestration.
- Implement structured outputs.
- Implement retrieval.
- Implement citation validation.
- Implement conflict classification.

PHASE 5 — PRODUCT INTERFACE

- Implement dashboard.
- Implement feature analyzer.
- Implement evidence explorer.
- Implement conflict matrix.
- Implement architecture studio.

PHASE 6 — AMENDMENT ENGINE

- Implement document versioning.
- Implement amendment simulation.
- Implement impact detection.
- Implement re-evaluation.
- Implement comparisons.

PHASE 7 — SECURITY AND QUALITY

- Run automated tests.
- Run security checks.
- Run accessibility checks.
- Run performance checks.
- Fix identified problems.
- Repeat tests.

PHASE 8 — DEPLOYMENT

- Configure secure deployment.
- Configure environment secrets.
- Configure Firebase rules.
- Configure Cloud Run.
- Verify production settings.
- Prepare the live demonstration.

At every phase, provide:

- What was implemented.
- Files created or modified.
- Commands to execute.
- Tests executed.
- Actual results.
- Remaining problems.
- Next implementation phase.

Do not pretend that a phase is complete when its acceptance criteria are not met.

Do not leave critical functionality as TODO comments, placeholder buttons or fake responses.

If an external credential or paid service is required, implement the integration interface and explain the exact configuration needed. Never fabricate a successful connection.

---

# FINAL DIRECTIVE

Build LEXFORGE as a complete, secure-by-design, evidence-grounded, Google-powered AI legal-engineering platform.

The primary innovation is the connection between:

ORIGINAL STATUTORY EVIDENCE
        ↓
MULTI-AGENT LEGAL ANALYSIS
        ↓
DETERMINISTIC CITATION VERIFICATION
        ↓
FORMAL REGULATORY CONFLICT MATRIX
        ↓
COMPLIANT TECHNICAL ARCHITECTURE
        ↓
DYNAMIC REGULATORY RE-EVALUATION

Prioritize:

1. Correctness over speed.
2. Evidence over hallucination.
3. Security over convenience.
4. Accessibility over visual decoration.
5. Efficient code over unnecessary complexity.
6. Real functionality over mock demonstrations.
7. Transparent limitations over unsupported claims.

Start by examining the available development environment and presenting the proposed architecture, legal-source collection plan, Google service configuration requirements, database schema, agent workflow, security threat model and testing strategy.

Then begin implementation in phases.

The final deliverable must be a working application that can be installed, run, tested and demonstrated to hackathon judges.

**LEXFORGE: Every Legal Claim Has Evidence. Every Conflict Has an Explanation. Every Architecture Has a Compliance Trail.**