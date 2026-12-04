"""Deterministic obligation extraction templates keyed by verified section ids."""
from __future__ import annotations

from typing import Any

TEMPLATES: dict[str, list[dict[str, Any]]] = {
    "IN-DPDP-SECTION-008-V1": [
        {
            "obligation_type": "obligation",
            "text": "Data Fiduciary must comply with the Act and its rules for any processing done by it or on its behalf by a Data Processor.",
            "responsible_party": "Data Fiduciary",
            "deadline": None,
            "territorial_scope": "India (and extraterritorial per section 3)",
            "conditions": "Irrespective of any agreement to the contrary",
        },
        {
            "obligation_type": "obligation",
            "text": "Data Fiduciary must implement appropriate technical and organisational measures to ensure effective observance of the Act.",
            "responsible_party": "Data Fiduciary",
            "deadline": None,
            "territorial_scope": "India",
            "conditions": None,
        },
        {
            "obligation_type": "obligation",
            "text": "Data Fiduciary must protect personal data in its possession or control with reasonable security safeguards to prevent personal data breach.",
            "responsible_party": "Data Fiduciary",
            "deadline": None,
            "territorial_scope": "India",
            "conditions": "Covers processing by Data Processors on its behalf",
        },
        {
            "obligation_type": "obligation",
            "text": "In the event of a personal data breach, the Data Fiduciary must give the Board and each affected Data Principal intimation of such breach in the prescribed form and manner.",
            "responsible_party": "Data Fiduciary",
            "deadline": "As prescribed by rules",
            "territorial_scope": "India",
            "conditions": "Applies on occurrence of a personal data breach",
        },
        {
            "obligation_type": "obligation",
            "text": "Unless retention is necessary for compliance with law, Data Fiduciary must erase personal data on consent withdrawal or when the specified purpose is no longer served, and must cause its Data Processor to erase such data.",
            "responsible_party": "Data Fiduciary",
            "deadline": "Upon withdrawal / when purpose no longer served",
            "territorial_scope": "India",
            "conditions": "Retention permitted where required by law",
        },
    ],
    "IN-DPDP-SECTION-016-V1": [
        {
            "obligation_type": "restriction",
            "text": "The Central Government may, by notification, restrict transfer of personal data by a Data Fiduciary for processing to notified countries or territories outside India.",
            "responsible_party": "Central Government / Data Fiduciary",
            "deadline": None,
            "territorial_scope": "Outbound transfers from India",
            "conditions": "Operative only upon issue of a notification under section 16(1)",
        },
        {
            "obligation_type": "permission",
            "text": "Section 16 does not restrict laws of India providing a higher degree of protection for or restriction on transfer of personal data outside India.",
            "responsible_party": "Data Fiduciary",
            "deadline": None,
            "territorial_scope": "India",
            "conditions": None,
        },
    ],
    "IN-DPDP-SECTION-017-V1": [
        {
            "obligation_type": "exception",
            "text": "Chapter II obligations (except sections 8(1) and 8(5)), Chapter III and section 16 do not apply where processing is necessary for enforcing any legal right or claim.",
            "responsible_party": "Data Fiduciary",
            "deadline": None,
            "territorial_scope": "India",
            "conditions": "Necessity for enforcing a legal right or claim",
        },
        {
            "obligation_type": "exception",
            "text": "Exemptions apply to processing by courts, tribunals or bodies entrusted by law with judicial, quasi-judicial, regulatory or supervisory functions where necessary for that function.",
            "responsible_party": "Courts / tribunals / statutory bodies",
            "deadline": None,
            "territorial_scope": "India",
            "conditions": "Performance of entrusted function",
        },
        {
            "obligation_type": "exception",
            "text": "Personal data of Data Principals not within India may be processed pursuant to a contract entered into with a person outside India by a person based in India.",
            "responsible_party": "Person based in India",
            "deadline": None,
            "territorial_scope": "India-based contracting party",
            "conditions": "Data Principals not within India; contractual basis",
        },
    ],
    "EU-GDPR-ARTICLE-017-V1": [
        {
            "obligation_type": "right",
            "text": "Data subject has the right to obtain erasure of personal data concerning them without undue delay on any ground in Article 17(1).",
            "responsible_party": "Data subject / Controller",
            "deadline": "Without undue delay",
            "territorial_scope": "EU / extraterritorial per Article 3",
            "conditions": "Grounds in Article 17(1)(a)-(f)",
        },
        {
            "obligation_type": "obligation",
            "text": "Controller must erase personal data without undue delay where an Article 17(1) ground applies, including taking reasonable steps to inform other controllers where data was made public.",
            "responsible_party": "Controller",
            "deadline": "Without undue delay",
            "territorial_scope": "EU / extraterritorial per Article 3",
            "conditions": "Paragraph 2 applies where controller made data public",
        },
        {
            "obligation_type": "exception",
            "text": "Erasure does not apply to the extent processing is necessary for legal claims, compliance with Union or Member State law, archiving/research, or freedom of expression (Article 17(3)).",
            "responsible_party": "Controller",
            "deadline": None,
            "territorial_scope": "EU",
            "conditions": "Article 17(3)(a)-(e)",
        },
    ],
    "EU-GDPR-ARTICLE-032-V1": [
        {
            "obligation_type": "obligation",
            "text": "Controller and processor must implement appropriate technical and organisational measures ensuring a level of security appropriate to the risk, including encryption and pseudonymisation as appropriate.",
            "responsible_party": "Controller and processor",
            "deadline": None,
            "territorial_scope": "EU / extraterritorial per Article 3",
            "conditions": "State of the art, costs, nature and purposes of processing",
        },
        {
            "obligation_type": "obligation",
            "text": "Controller and processor must ensure persons acting under their authority process personal data only on instructions unless required by Union or Member State law.",
            "responsible_party": "Controller and processor",
            "deadline": None,
            "territorial_scope": "EU",
            "conditions": None,
        },
    ],
    "EU-GDPR-ARTICLE-033-V1": [
        {
            "obligation_type": "obligation",
            "text": "Controller must notify the competent supervisory authority of a personal data breach without undue delay and, where feasible, not later than 72 hours after becoming aware, unless the breach is unlikely to result in a risk to rights and freedoms.",
            "responsible_party": "Controller",
            "deadline": "72 hours where feasible",
            "territorial_scope": "EU / extraterritorial per Article 3",
            "conditions": "Risk threshold in Article 33(1)",
        },
        {
            "obligation_type": "obligation",
            "text": "Processor must notify the controller without undue delay after becoming aware of a personal data breach.",
            "responsible_party": "Processor",
            "deadline": "Without undue delay",
            "territorial_scope": "EU",
            "conditions": None,
        },
        {
            "obligation_type": "obligation",
            "text": "Controller must document any personal data breaches, their effects and remedial action taken.",
            "responsible_party": "Controller",
            "deadline": "Ongoing",
            "territorial_scope": "EU",
            "conditions": None,
        },
    ],
    "EU-GDPR-ARTICLE-044-V1": [
        {
            "obligation_type": "restriction",
            "text": "Transfer of personal data to a third country or international organisation may take place only if the conditions laid down in Chapter V are complied with by controller and processor.",
            "responsible_party": "Controller and processor",
            "deadline": None,
            "territorial_scope": "EU outbound transfers",
            "conditions": "Chapter V conditions (Articles 45-49) including onward transfers",
        },
    ],
    "US-CA-CIV-1798.105-V1": [
        {
            "obligation_type": "right",
            "text": "Consumer has the right to request that a business delete personal information about the consumer collected from the consumer.",
            "responsible_party": "Consumer / Business",
            "deadline": "Upon verifiable request",
            "territorial_scope": "California",
            "conditions": "Business scope thresholds under CCPA",
        },
        {
            "obligation_type": "obligation",
            "text": "Business receiving a verifiable deletion request must delete the consumer's personal information, notify service providers and contractors to delete, and notify third parties to whom it sold or shared the information, unless impossible or disproportionate effort.",
            "responsible_party": "Business",
            "deadline": "Upon verifiable request",
            "territorial_scope": "California",
            "conditions": "Exceptions in subdivision (d)",
        },
        {
            "obligation_type": "exception",
            "text": "Deletion is not required where reasonably necessary for contract performance, security and integrity, legal obligation, research, or internal uses aligned with consumer expectations (§ 1798.105(d)).",
            "responsible_party": "Business",
            "deadline": None,
            "territorial_scope": "California",
            "conditions": "Section 1798.105(d)(1)-(8)",
        },
    ],
    "US-CA-CIV-1798.150-V1": [
        {
            "obligation_type": "obligation",
            "text": "Business must implement and maintain reasonable security procedures and practices appropriate to the nature of the information to protect personal information from unauthorized access and disclosure.",
            "responsible_party": "Business",
            "deadline": None,
            "territorial_scope": "California",
            "conditions": "Duty referenced in private right of action",
        },
        {
            "obligation_type": "right",
            "text": "Consumer may institute a civil action for statutory damages of $100-$750 per consumer per incident (or actual damages) where unauthorized access results from violation of the security duty.",
            "responsible_party": "Consumer / Business",
            "deadline": "30 days' written notice before statutory-damages action (with cure)",
            "territorial_scope": "California",
            "conditions": "Nonencrypted, nonredacted personal information as defined",
        },
    ],
}


def obligations_for_section(section_key: str) -> list[dict[str, Any]]:
    return list(TEMPLATES.get(section_key, []))
