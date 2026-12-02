# Liability and privacy/data-protection law for an AI voice agent on websites (India-first, GDPR where EU users appear)

Status: as of 2026-11-08. This is not legal advice. Sources are mostly law-firm or press commentary; primary Gazette text was not fetched successfully (the SAM PDF did not parse). Items marked "[primary text not fetched this session]" cite a well-known statute URL from background knowledge and should be checked.

Modes: (A) Chrome extension installed by the end user, with no site-owner involvement. (B) Native integration requested by the site owner (for example JECRC University).

## 1. Liability for wrong AI answers (Moffatt and later incidents)

### Takeaway
The deployer is treated as the speaker of its chatbot. Moffatt rejected the "chatbot is a separate entity" defence, and disclaimers did not save the airline. In native mode the university is the obvious defendant, and it will push the loss onto Voxio by contract. In extension mode the site owner never made the statement, so liability shifts to Voxio as the operator of the tool, and the "you should have checked the official page" defence works better against Voxio than it would against a site owner.

### Cited Findings
- Moffatt v Air Canada (BC Civil Resolution Tribunal, Feb 2024): Air Canada was held liable for negligent misrepresentation over its chatbot's bereavement-fare answer. The tribunal rejected the argument that the chatbot was a separate entity and found a duty of care to keep representations accurate. The award was about CAD 812. — [Torkin Manes](https://www.torkin.com/insights/publication/bc-tribunal-confirms-companies-remain-liable-for-ai-chatbot-created-information); [Business Law Today](https://businesslawtoday.org/?p=24320)
- CRT decisions are enforceable but do not create a precedent that binds the CRT or other tribunals. Moffatt is persuasive authority only. — [Mondaq / Torkin](https://www.mondaq.com/canada/new-technology/1432798/bc-tribunal-confirms-companies-remain-liable-for-ai-chatbot-created-information)
- A 2026 South African commentary treats Moffatt as persuasive and concludes that the deploying company is likely to bear liability for chatbot statements about its own terms. — [Engineering News, 2026-09-16](https://www.engineeringnews.co.za/article/ai-chatbots-and-corporate-liability-a-south-african-perspective-2026-09-16)
- One incident register says Moffatt is now the standard citation and that no court has gone further. This is a secondary source of low authority. — [CompanyScope AIR-2026-003](https://companyscope.io/register/air-2026-003)
- Cursor (April 2025): the AI support agent "Sam" invented a one-device-per-subscription policy. Users cancelled, and Cursor then labelled AI-generated support replies. — [The Register](https://www.theregister.com/2025/04/18/cursor_ai_support_bot_lies/); [eWeek](https://www.eweek.com/news/cursor-ai-chatbot-hallucination-fake-policy)
- NYC MyCity (March–April 2024): The Markup found the city's bot giving advice that encouraged businesses to break the law. The city kept it online and added "always double-check" disclaimers. A later test still returned a wrong minimum wage. — [The Markup](https://themarkup.org/news/2024/04/02/malfunctioning-nyc-ai-chatbot-still-active-despite-widespread-evidence-its-encouraging-illegal-behavior); [THE CITY](https://www.thecity.nyc/2024/04/02/malfunctioning-nyc-ai-chatbot-still-active-false-information/)
- Chevrolet of Watsonville (December 2023): users prompt-injected the dealer chatbot into "agreeing" to sell a Tahoe for $1. No sale was enforced because the bot had no authority to make deals. — [Jalopnik](https://jalopnik.com/chevrolet-dealer-ai-help-chatbot-goes-rogue-pranksters-1851112556); [HotHardware](https://hothardware.com/news/car-dealerships-chatgpt-goes-awry-when-internet-gets-to-it)

### Inferences
- Disclaimers have limited effect. Moffatt held that a general expectation to check another page did not excuse the bot's answer, and MyCity's disclaimer did not cure its reputational damage. A disclaimer helps most against an unreasonable-reliance argument, and least where the bot appears as the institution's official voice (native mode).
- Extension mode: the site owner made no representation and has no duty for a tool it did not deploy. The claim against Voxio would be negligent misstatement or deficiency in service under Indian consumer law (see section 2), if Voxio charges the user. Voxio also risks passing-off or trademark claims from the site owner if the agent appears to speak "as JECRC".
- Native mode: the university is liable to the student as the deployer. Expect it to demand indemnity from Voxio for answers not grounded in approved content.
- The Chevrolet case shows that apparent authority can be limited by design: the agent should never "confirm" fees, offers or admissions.

### Gaps
- I found no reported 2024–2026 court decision that applied Moffatt to a third-party tool (an extension or overlay) rather than the deployer.
- I found no Indian consumer-forum decision on chatbot misinformation.

## 2. India: consumer protection, dark patterns, UGC, Rajasthan, IT Act s.79, AI labelling

### Takeaway
A university that publishes wrong fee or eligibility information through its own bot faces Consumer Protection Act 2019 exposure (Indian courts have long treated education as a "service", though that point is contested in the case law), UGC disclosure and refund enforcement, and public naming. Voxio in extension mode is probably not an "intermediary" for its own generated answers. Safe harbour under s.79 covers third-party information, not content Voxio's model writes. The February 2026 IT Rules amendment on synthetically generated information (SGI) mainly targets intermediaries that host user content. For a voice agent, the relevant practice is disclosing that the voice is AI.

### Cited Findings
- The CCPA (India's Central Consumer Protection Authority) Dark Patterns Guidelines were notified and in force from 30 Nov 2023. They apply to sellers, advertisers and platforms offering goods and services in India, and list 13 patterns, including false urgency, forced action, interface interference, bait and switch, drip pricing, disguised advertisement, nagging and trick questions. — [SCC Online](https://www.scconline.com/blog/post/2023/12/04/ccpa-notifies-guidelines-for-prevention-and-regulation-of-dark-patterns-2023-legal-news/); [Trilegal](https://trilegal.com/knowledge_repository/guidelines-for-prevention-and-regulation-of-dark-patterns-2023/)
- UGC requires higher education institutions to self-disclose more than 60 parameters on their websites, including fee structure, refund policy, hostel facilities and scholarships. — [Deccan Herald](https://www.deccanherald.com/amp/story/india/ugc-asks-colleges-varsities-to-disclose-fee-structure-refund-policy-among-other-details-on-websites-2722154); [Telangana Today](https://telanganatoday.com/ugc-makes-it-mandatory-for-universities-colleges-to-disclose-fee-structure-refund-policy-on-websites)
- UGC refund policy: a full refund on cancellation by the cut-off date, with a deduction of at most Rs 1,000 later. Sanctions for non-compliance include withdrawal of 2(f)/12(B) status, withholding of grants, cancellation of autonomy and "informing the general public". — [Careers360](https://news.careers360.com/ugc-warns-institutes-withhold-course-recognition-cancel-autonomy-status-for-defying-fee-refund-policy-student-admissions); [India TV](https://www.indiatvnews.com/education/higher-studies/ugc-warns-higher-education-institutions-over-non-compliance-of-fee-refund-policy-details-here-2024-07-09-940994)
- IT (Intermediary Guidelines) Amendment Rules 2026: notified 10 Feb 2026 and in force 20 Feb 2026. They define SGI (Rule 2(1)(wa)), require prominent labels and user declarations, shorten takedown timelines, and drop the draft's 10% watermark rule. Removing SGI does not breach s.79(2) safe harbour. A further MeitY proposal (April 2026) for labels that persist for the whole duration of the content had not been confirmed as final. — [Bar & Bench](https://www.barandbench.com/amp/story/news/law-policy/centre-amends-it-rules-to-regulate-ai-generated-content-takedown-timelines-reduced); [Hogan Lovells](https://www.hoganlovells.com/en/publications/india-introduces-mandatory-labelling-for-ai-and-3hour-takedown-for-illegal-content); [MediaNama](https://www.medianama.com/2026/04/223-meity-ai-label-rules-mandates-continuous-disclosure/); [IFF critique](https://internetfreedom.in/it-intermediary-amendment-rules-2026-contradict-their-purpose/)

### Inferences
- Fee misquote chain: a student relies on a wrong fee or scholarship answer, then complains to the university, a consumer commission or UGC. The university blames the vendor and may pull the product. UGC's "inform the public" sanction attaches to the institution, which makes universities highly sensitive to any off-script fee statement.
- Dark patterns: an agent that pushes "seats filling fast" or nudges form submission could fall under false urgency or forced action. Keep the agent neutral.
- s.79: Voxio in native mode acts as a service provider to the university, not a neutral intermediary for generated speech. Safe-harbour reliance is weak in both modes.

### Gaps
- I found no UGC notice specifically on misleading university advertisements, and no Rajasthan Private Universities Act provision on advertising. Both need direct checks on ugc.ac.in and the Rajasthan government site.
- MeitY's AI advisories of March 2024 (the "under-tested AI" labelling advisory) and later ones were not verified this session.
- I could not confirm whether the Consumer Protection (E-Commerce) Rules 2020 apply to a university admissions site.
- I found no case on whether a voice agent's output counts as SGI under the 2026 amendment.

## 3. DPDP Act 2023 + DPDP Rules 2025

### Takeaway
The DPDP Rules were notified on 13/14 Nov 2025. Most substantive duties (notice, consent, security, breach, children, retention) apply from about 13 May 2027, so they are not yet in force as of Nov 2026, but customers are already contracting for them. Native mode: the university is the Data Fiduciary and Voxio is the Data Processor. Extension mode: Voxio decides the purpose and means of what it records, so Voxio is the Data Fiduciary for the end user's data and for any third-party data it captures. Under-18 applicants trigger verifiable parental consent. The educational-institution exemption is narrow, covers the institution's own educational activities, and probably does not extend to a vendor's extension.

### Cited Findings
- Phasing: Data Protection Board provisions apply immediately, the consent manager framework after 12 months, and broader obligations (breach, children, etc.) after 18 months. — [Biometric Update](https://www.biometricupdate.com/202511/india-notifies-its-sweeping-digital-personal-data-protection-rules)
- One timeline puts Rules 3 and 5–16 in force at 18 months (13 May 2027). — [Mondaq summary](https://www.mondaq.com/india/data-protection/1708164/digital-personal-data-protection-rules-2025-notified); [SAM alert](https://www.amsshardul.com/wp-content/uploads/2025/11/Regulatory-Alert-Enforcement-of-DPDP-Act-and-Notification-of-DPDP-Rules.pdf)
- Under-18s: verifiable parental consent is required. The parent's adulthood is verified through identity checks, existing account details or government digital tokens (DigiLocker). Tracking and behavioural monitoring of children is prohibited unless exempted. — [Biometric Update](https://www.biometricupdate.com/202511/india-notifies-its-sweeping-digital-personal-data-protection-rules)
- Educational institutions are exempt from verifiable parental consent and the tracking ban, but only for processing restricted to their educational activities or the safety of enrolled children. One source calls it a narrow carve-out, not a blanket exemption. — [Mondaq](https://webiis10.mondaq.com/india/data-protection/1706722/legal-update-digital-personal-data-protection-rules-2025); [Bar & Bench (draft-era)](https://www.barandbench.com/view-point/childs-personal-data-and-privacy-analysing-the-draft-dpdp-rules-2025)
- Breach notification: tell the Board "without delay", then send a detailed report within 72 hours. Affected individuals are notified in plain language. There is no risk threshold. — [Biometric Update](https://www.biometricupdate.com/202511/india-notifies-its-sweeping-digital-personal-data-protection-rules); [SCC Online](https://www.scconline.com/blog/post/2025/12/26/digital-personal-data-protection-rules-2025-key-highlights/)
- Retention: specified large platforms (e-commerce, gaming, social media) must erase data after 3 years of inactivity, with 48 hours' notice. All fiduciaries keep processing logs for at least 1 year. — [Biometric Update](https://www.biometricupdate.com/202511/india-notifies-its-sweeping-digital-personal-data-protection-rules)
- Processors: a valid contract is required before engaging a processor (s.8(2)), and the fiduciary remains accountable. — [LawSikho DPA guide](https://lawsikho.com/blog/data-processing-agreement-india-dpdp-act-template-clauses-compliance-guide-2026/)
- Penalties: up to ₹250 crore for inadequate security safeguards, up to ₹200 crore for failing to report a breach. — [Biometric Update](https://www.biometricupdate.com/202511/india-notifies-its-sweeping-digital-personal-data-protection-rules)
- Significant Data Fiduciaries (SDFs) face annual impact assessments and audits, algorithmic risk checks and possible localisation. Cross-border transfer is allowed unless the government restricts it. — [Biometric Update](https://www.biometricupdate.com/202511/india-notifies-its-sweeping-digital-personal-data-protection-rules)

### Inferences
- Voice audio, transcripts and form values (name, phone, email) are personal data. Voice that is processed for identification is not singled out as "sensitive" under DPDP; the Act has no sensitive-data category.
- Extension mode: Voxio is the Fiduciary and needs its own notice and consent, its own parental-consent flow, and its own breach process. Voxio cannot use the university's exemption. With an under-18 audience, the extension must either age-gate or obtain verifiable parental consent before recording.
- Native mode: the university is the Fiduciary, and whether its exemption covers a vendor-run admissions bot is uncertain. Admissions to prospective (not yet enrolled) students may fall outside "educational activities". Voxio as processor needs a DPA, security measures, breach support and deletion on instruction.
- The knowledge base built from public pages holds little personal data, unless pages name staff or students.
- SDF designation is unlikely at Voxio's scale, but it is a government designation and cannot be ruled out.

### Gaps
- I did not read the final Rule 10 and Fourth Schedule wording or the Third Schedule list of classes directly. The Gazette text should be checked.
- No source confirmed whether "notified Nov 13" or "Nov 14" is correct; sources differ by a day.
- The full penalty schedule beyond the security and breach rows was not verified.

## 4. Call recording consent (India) and GDPR/ePrivacy for EU visitors; stored form values

### Takeaway
India has no specific call-recording statute. High courts split on whether one party may record a call without telling the other, and several hold that secret recording violates Article 21 privacy. A product that records a person's own session with an AI should therefore announce the recording clearly. For EU visitors, GDPR applies when the service targets or monitors EU residents. The ePrivacy rule on device storage and access (Art 5(3)) bites on an extension that reads page content.

### Cited Findings
- No single Indian statute governs call recording. Puttaswamy grounds privacy in Article 21. — [BNB Legal](https://bnblegal.com/article/call-recording-legal-in-india/)
- Recording without consent was held a privacy breach by the Delhi High Court (Sanjay Pandey v ED), the Telangana High Court (spousal recording) and the Chhattisgarh High Court. The Andhra Pradesh High Court (Nagaphanender Rayala, 2007) allowed a person to record their own conversation. — [Verdictum](https://www.verdictum.in/telangana-high-court/recording-calls-without-consent-spouse-breach-privacy-article-21-1617565); [TaxGuru](https://taxguru.in/corporate-law/secret-phone-call-recording-violates-privacy-chhattisgarh-hc.html); [LiveLaw](https://www.livelaw.in/phone-tapping-and-recording-of-a-phone-conversation-by-a-private-party-issues-relating-to-legality-and-admissibility)
- GDPR Art 3(2) (targeting or monitoring EU residents), Art 8 (child consent age 13–16 set per member state), and Art 28 (processor contracts) [primary text not fetched this session]. — [EUR-Lex GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj)
- ePrivacy Directive Art 5(3): storing or accessing information on a user's device requires consent unless strictly necessary [primary text not fetched this session]. — [EUR-Lex ePrivacy](https://eur-lex.europa.eu/eli/dir/2002/58/oj)

### Inferences
- An explicit spoken and visual notice ("This conversation is recorded and handled by Voxio AI") plus opt-in works in both modes and also covers the AI-disclosure expectation.
- Form values: capture only what the user asks the agent to fill. Do not record keystrokes or fields the agent did not touch. Mask passwords, payment details and ID numbers. In extension mode Voxio also sees whatever is on the page, including third parties' data, which widens its Fiduciary footprint.
- EU users are rare on an Indian admissions site. Extension users anywhere are a different matter: if Voxio offers the extension to EU residents, GDPR applies directly to Voxio.

### Gaps
- No source on the EU AI Act Art 50 transparency timing (applies Aug 2026) was verified this session.

## 5. Second- and third-order effects; contract terms native customers will demand

### Takeaway
One fee misquote can escalate from a student complaint to a consumer commission or UGC grievance, then a public notice or media story, and finally to the university terminating the contract and claiming indemnity. Native customers will therefore demand answer control, grounding, logs and a DPA.

### Cited Findings
- The UGC sanction ladder includes public notice and loss of 2(f)/12(B) status. — [Careers360](https://news.careers360.com/ugc-warns-institutes-withhold-course-recognition-cancel-autonomy-status-for-defying-fee-refund-policy-student-admissions)
- Deployers respond to bot errors by labelling AI output (Cursor) or adding disclaimers (MyCity). — [eWeek](https://www.eweek.com/news/cursor-ai-chatbot-hallucination-fake-policy); [The Markup](https://themarkup.org/news/2024/04/02/malfunctioning-nyc-ai-chatbot-still-active-despite-widespread-evidence-its-encouraging-illegal-behavior)

### Inferences (likely contract asks, not sourced)
- A DPA under DPDP s.8(2): processing only on instructions, security measures, help with breach reporting within 72 hours, deletion and return at contract end, sub-processor list (LLM, TTS and STT vendors), data location.
- Indemnity for answers not grounded in approved sources, capped at some multiple of fees. Voxio will seek carve-outs for content the customer approved.
- Answer approval: fees, eligibility, scholarship and deadline answers come only from a customer-approved knowledge base, with source links, an "as of" date and a handoff to a human.
- Audit logs of what was said, kept for at least 1 year, which lines up with the DPDP log-retention rule.
- Parental-consent and age-gate flows, or a contractual statement of who carries that duty.

### Gaps
- No public sample of an Indian edtech or university AI-vendor contract was found.

## Summary table

| Obligation | Extension mode (A) | Native mode (B) | Product design implication |
|---|---|---|---|
| Liability for wrong answers | Voxio (site owner made no statement). Possible passing-off claim from the site | University first, recovered from Voxio via indemnity | Ground answers in the source page and cite it; never "confirm" fees or offers; "verify on official page" link |
| Consumer law / UGC disclosure | Voxio may be a service provider to the user under CPA 2019 | University (UGC sanctions and public notice) | Fees and refunds read verbatim from the official disclosure page, with an as-of date |
| Dark patterns (CCPA 2023, in force) | Voxio | University + Voxio | No urgency or nudging scripts; neutral form submission |
| AI disclosure / SGI labelling (IT Rules 2026, in force) | Voxio | University (deployer) + Voxio | Spoken and visual "AI assistant" label at the start of every session |
| DPDP role | Voxio = Data Fiduciary | University = Fiduciary; Voxio = Processor (s.8(2) contract) | Separate privacy notices; DPA template ready |
| Notice and consent (from ~May 2027) | Voxio's own notice and consent | University's notice; Voxio serves it | Consent screen before the mic opens; per-purpose toggles |
| Under-18 verifiable parental consent | Voxio; no education exemption | University; exemption narrow and uncertain for prospective applicants | Age question + parental-consent flow (DigiLocker token) or no recording for minors |
| Call recording consent | Voxio | University + Voxio | Announce recording; let the user opt out of recording while still using the agent |
| Breach notification (72h detailed report, from ~May 2027) | Voxio to the Board and users | University reports; Voxio notifies the university fast | Incident runbook; per-tenant breach contacts |
| Retention and deletion | Voxio sets periods | University instructs; Voxio deletes | Configurable retention; delete-on-request API; 1-year logs |
| Form-value storage | Voxio sees all page data | Scoped by contract | Store only fields the agent filled; mask sensitive fields |
| Cross-border transfer | Allowed unless restricted; disclose vendors | Same; customers may demand India hosting | Option to host in an India region; sub-processor list |
| GDPR/ePrivacy (EU users) | Applies directly if EU residents are offered the extension | Mostly N/A for Indian universities | Geo-aware consent; GDPR Art 8 child ages |
| Penalties | Up to ₹250 cr on Voxio | Fiduciary penalties on the university; contractual pass-through to Voxio | Security controls and audit trail are the key mitigation |
