# Legal source inventory

All statutory text in this repository was retrieved from official or official-reproduction
sources on **2026-12-04** and is stored verbatim in `legal_corpus/`. No AI-generated
summaries are used as statutory evidence.

| ID | Instrument | Jurisdiction | Official source | Corpus file | Sections | Verification |
|---|---|---|---|---|---|---|
| EU-GDPR | Regulation (EU) 2016/679 | EU | https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32016R0679 | `legal_corpus/european_union/gdpr.json` | Art. 17, 32, 33, 44 | verified (text cross-checked against gdpr-info reproduction of OJ text) |
| IN-DPDP-2023 | Digital Personal Data Protection Act, 2023 (Act 22 of 2023) | IN | https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf (India Code: https://www.indiacode.nic.in/handle/123456789/22037) | `legal_corpus/india/dpdp_act_2023.json` | s. 8, 16, 17 | verified (MeitY PDF) |
| US-CA-CCPA | CCPA/CPRA, Civ. Code §§ 1798.100 et seq. | US-CA | https://leginfo.legislature.ca.gov/faces/codes_displayText.xhtml?division=3.&lawCode=CIV&part=4.&title=1.81.5 | `legal_corpus/california/ccpa.json` | §§ 1798.105, 1798.150 | verified (leginfo code text; cross-checked with CPPA statute PDF) |

## Commencement caveats (documented, not assumed)
- **DPDP Act 2023**: phased commencement by notification — sections may not all be operative. Corpus marks `commencement_status: partially_notified`.
- **GDPR**: in force since 2018-05-25; use EUR-Lex consolidated version for formal advice.
- **CCPA/CPRA**: operative with CPRA amendments from 2023-01-01; check CPPA regulations.

## Collection rules applied
- Original wording preserved; no paraphrase inside `exact_text`.
- Missing pages are `null` rather than fabricated.
- Uploaded user PDFs are stored with `verification_status: unverified_upload` and never mixed with verified corpus claims.
- Simulated amendments create new section versions flagged `simulated_hypothetical` and are never displayed as actual legislation.
