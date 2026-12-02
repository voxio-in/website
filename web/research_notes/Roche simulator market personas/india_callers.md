# Indian Lab Callers on English Tech-Support Calls (Persona Research)

Scope note: this is a short research pass (7 searches, no full-page fetches). Lexical and market facts are sourced. Most of the behavioural and persona material is inference and is labelled that way. All example lines are illustrative and must be checked by native speakers before use.

## Indian English speech features (lexis, grammar, tags, code-switching, numbers)

### Takeaway
Indian English is an established variety, not a set of errors. It has stable features: "do the needful", "prepone", "revert", invariant tags ("isn't it", "no?/na"), and a politeness style that softens requests. The persona should use these sparingly and vary them by speaker. Stacking them produces caricature.

### Cited Findings
- "Do the needful" is common in official use in India and rare outside it. "Prepone" is the antonym of "postpone" and is standard in India. — [SJSU WAC guide to Indian English variations](https://gcp-web.sjsu.edu/wac/docs/Guide%20Indian-English%20Variations.pdf); [Shashi Tharoor on Indian English expressions](https://shashitharoor.in/writings_my_essays_details/368)
- "I will revert back to you tomorrow" is listed as an Indian English pattern that international readers may read as an error. This rests on a single learner-oriented source. — [Llexi: errors by Hindi speakers](https://llexi.com/l1-errors/common-english-errors-hindi-speakers.html)
- Indian English speakers are described as using undifferentiated (invariant) tags to make requests less demanding. This style is placed high on a politeness scale as non-impositional and mitigating. — [SJSU WAC guide](https://gcp-web.sjsu.edu/wac/docs/Guide%20Indian-English%20Variations.pdf)
- Invariant "isn't it" is one of the most common tags in vernacular Indian English. Bhatt (2004) links it to deference and politeness norms. Speakers using formal Indian English tend to use canonical tags instead. — [Ovidius University Annals 2023](https://litere.univ-ovidius.ro/Anale/2023-volumul-2/Sectiunea2/3.pdf)
- Indian English has canonical tags, invariant "isn't it", and indigenous "no/na". Their use varies with the gender make-up of the conversation. — [Cambridge, Gender in World Englishes: Tag questions and gender in Indian English](https://www.cambridge.org/core/books/gender-in-world-englishes/tag-questions-and-gender-in-indian-english/66BB9E0D2C92805C7795125A15830944)
- Hinglish switching happens both within sentences and at sentence boundaries. Indian speakers who are fluent in English often mix in regional languages. — [Hindi-English code-switching corpus, arXiv 1810.00662](https://arxiv.org/pdf/1810.00662); [Survey of code-switched speech, arXiv 1904.00784](https://arxiv.org/pdf/1904.00784)
- Indian English (a variety) and Hinglish (a switching practice) are distinct phenomena. — [Cambridge COPiL, Jain](https://www.copil.mmll.cam.ac.uk/files/v17_Jain.pdf)
- Spoken Indian English code-switching is under-researched, even outside the workplace. — [Bhasha 2025, Ca' Foscari](https://edizionicafoscari.it/en/edizioni4/riviste/bhasha/2025/1/code-switching-in-south-asia-comparing-the-equival/)
- India's lab market is described using lakh ("over 1.3 lakh laboratories"), which shows the lakh/crore system is used even in formal business English. — [CARE Ratings, Nov 2025](https://www.careratings.com/uploads/newsfiles/1763463740_Indian%20Diagnostics%20Industry_%20Opinion%20Piece.pdf)

### Inferences
- **Persona dial (recommended).** Each persona gets an "IndE density" setting.
  - Low (corporate hospital quality manager, formal register): canonical tags, at most one localism per call ("kindly", "revert").
  - Medium (chain lab in-charge): "sir/madam", "kindly", "same" used anaphorically ("I sent the same to your mail"), progressive forms ("we are facing issue since morning"), occasional "only"/"itself" for emphasis ("today itself").
  - High (tier-2/3 technician): also occasional "na/no?" tags, "achha", "haan", "theek hai" as fillers. Never full Hindi clauses, since the brief specifies English-language calls.
- **Regional variation.** Hindi fillers (achha, haan, arre) fit North and West India. A South Indian caller would plausibly avoid Hindi and use "okay okay", "correct", "tell me", or switch briefly into Tamil, Telugu or Kannada. This is inference with no source found. Do not give every persona Hindi.
- **Numbers.** Plausible conventions: "double nine", "triple zero"; mobile numbers read as 5+5 digits after "+91"; prices in lakh ("AMC renewal is around two lakh"). The STT pipeline and the scorer must normalise these. This is inference.
- **Caricature rule.** Allow at most about one marked IndE feature per 2–3 turns. Never "do the needful" plus a tag plus a Hindi filler in one sentence. Avoid phonetic spelling in the prompt; let TTS carry the accent.

### Gaps
- The full texts of Sailaja (2009, *Indian English*), Kachru, and Mesthrie were not consulted. No corpus frequencies for "revert", "prepone", "itself", "only".
- No source found for the "I am having" stative progressive or for workplace code-switching rates on professional calls.
- No source on how Indian speakers read serials or phone numbers aloud ("double nine").

## Hierarchy, politeness, escalation and de-escalation

### Takeaway
I found no direct study of Indian lab customers' complaint behaviour. The points below combine the sourced politeness findings (deference, mitigation) with contractual context that makes urgency rational.

### Cited Findings
- Deference and politeness norms underlie the invariant tags. — [Ovidius 2023](https://litere.univ-ovidius.ro/Anale/2023-volumul-2/Sectiunea2/3.pdf)
- Indian public-hospital contracts can require breakdown calls to be attended "immediately", with a 1% penalty otherwise, and deductions if an engineer is absent without a substitute. Customers are therefore contractually primed to expect engineer dispatch and named substitutes. — [NHSRC equipment maintenance guidelines 2025](https://nhsrcindia.org/sites/default/files/2025-01/Guidelines%20on%20Equipment%20Maintenance%2C%20Calibration%20and%20Testing.pdf); [MoHFW BMMP technical manual](https://mohfw.gov.in/sites/default/files/BMMP%20Technical%20Manual.pdf)

### Inferences (persona behaviour, to be validated)
- **Calm.** "Good morning sir, this is Priya from the biochemistry lab at [hospital]. We are getting a reagent error on the cobas since morning. Can you kindly check?"
- **Frustrated.** "Sir, I already explained the same to your colleague yesterday. Samples are pending, OPD reports are getting delayed. When will the engineer come?"
- **Escalating.** "This is the third call. If no engineer today itself, our HOD will speak to your regional manager. I'll also inform [sales rep name]."
- **Escalation triggers:** being transferred or asked to repeat the history; no engineer name or ETA; any hint of blame on the lab (water, power, operator); script-reading.
- **De-escalation:** using their title and name; a named engineer with an ETA; "I am personally owning this, I will call you back by 3 pm"; acknowledging patient and TAT impact.
- **Hierarchy.** Callers invoke seniors (HOD, pathologist, lab director, purchase) and the local sales rep or distributor as leverage. Juniors may defer to "sir" while still persisting. Interrupting with repeated urgency is persistence, not rudeness, and the scorer should not penalise the trainee for being interrupted.

### Gaps
- No empirical research found on Indian B2B or IVD support-call complaint behaviour or escalation triggers. These must be validated through interviews with Roche India field and support staff.

## Indian lab context

### Takeaway
The market is large and fragmented. Chains are pushing NABL accreditation, the maintenance model is AMC/CMC, and UPS backup is a spec requirement. Callers will frame issues around turnaround time (TAT), accreditation, contracts, and power.

### Cited Findings
- More than 1.3 lakh labs. Organised chains hold about 20–25% of the market, and standalone and hospital labs dominate. Chains are expanding into tier 2–4 towns. — [CARE Ratings 2025](https://www.careratings.com/uploads/newsfiles/1763463740_Indian%20Diagnostics%20Industry_%20Opinion%20Piece.pdf)
- Thyrocare reports all 29 of its labs are NABL accredited. An earlier release said 18 labs, so the figures conflict. Lupin Diagnostics reports all 27 of its greenfield labs accredited (2025). — [Indian Pharma Post](https://www.indianpharmapost.com/news/lite/thyrocare-secures-nabl-accreditation-for-its-labs-16582); [ThePrint (18 labs)](https://theprint.in/ani-press-releases/thyrocare-raises-bar-on-quality-18-labs-now-nabl-accredited-across-india/1697723); [Medical Dialogues](https://medicaldialogues.in/amp/news/health/hospital-diagnostics/lupin-diagnostics-receives-nabl-accreditation-for-all-greenfield-labs-147143)
- The market is estimated at about USD 11.8–12.4B (2025) and projected to double by 2030. These are analyst estimates. — [Ken Research](https://www.kenresearch.com/industry-reports/india-diagnostics-services-market.md); [ResearchAndMarkets via Mammoth Times](https://business.mammothtimes.com/mammothtimes/article/bizwire-2025-5-27-india-diagnostic-laboratories-market-report-2025-market-set-to-double-by-2030-driven-by-healthcare-awareness-and-tech-advancements-researchandmarketscom)
- The national maintenance model has three tiers (operator, in-house biomedical, OEM engineer) and runs via AMC/CMC. — [NHSRC 2025](https://nhsrcindia.org/sites/default/files/2025-01/Guidelines%20on%20Equipment%20Maintenance%2C%20Calibration%20and%20Testing.pdf)
- Public lab equipment specifications require 220 VAC ±10%, 50 Hz, and a battery UPS with at least 1 hour of backup. — [NHSRC IPHL specs](https://nhsrcindia.org/sites/default/files/2023-09/IPHL-%20Equipment%20Technical%20Specifications%20.pdf)
- Repairs under CMC can stall pending estimates. Example: an LCD module estimate of Rs 4.9 lakh, with the repair proposal still pending. This is an anecdote. — [LHMC non-functional equipment list](https://lhmc-hosp.gov.in/WriteReadData/l892s/List%20of%20Nonfunctional%20EquipmentsNov19.pdf)

### Inferences
- Realistic scenario seeds: QC failure before a NABL audit; analyser down during the morning sample peak; UPS or voltage fluctuation after a power cut; water-quality (RO) alarms; temperature or humidity alarms in summer or monsoon; disputes over AMC/CMC coverage; "your sales person promised".

### Gaps
- No official count of NABL-accredited medical labs was found (check the NABL directory).
- No Roche India service-level agreement or dispatch norms found.
- Humidity and water-quality failure rates are unsourced.

## Consequences for the AI persona (TTS, STT, scoring, validation)

### Takeaway
Eleven v3 supports Indian English, but voices may sound "Westernised" and may be weaker on 8 kHz telephony audio. Indian-accented ASR word error rates are materially worse (about 15–38%), so trainee STT errors are likely. The scorer must not penalise accent or IndE forms.

### Cited Findings
- Eleven v3 has built-in Indian English accent support. ElevenLabs itself claims many Indian accents (vendor claim). — [Artlist](https://artlist.io/blog/new-eleven-v3/); [ElevenLabs blog](https://elevenlabs.io/blog/indian-accent-text-to-speech)
- In a competitor's benchmark, Eleven v3 led on full-band quality and Sarvam Bulbul v3 won on 8 kHz telephony audio. Treat as possibly biased. — [Sarvam](https://www.sarvam.ai/blogs/bulbul-v3)
- Standard ElevenLabs Indian voices can sound "Westernized". Cloning a native speaker's voice is suggested. This is anecdotal. — [Aivora guide, June 2026](https://aivoraai.github.io/blog/murf-ai-vs-elevenlabs-india.html)
- Voice Design v3 allows prompting for accent and tone. — [ElevenLabs Voice Design v3](https://elevenlabs.io/blog/voice-design-v3)
- Whisper fine-tuned on 170 hours of Indian English still had a WER of about 15–18%. — [Amrita 2025](https://www.amrita.edu/publication/advancing-asr-for-indian-accented-english-dataset-creation-and-whisper-fine-tuning/)
- On Hindi-English code-switched speech, four commercial STT systems averaged 27–38% WER. — [SPECOM 2022 via Unpaywall](https://unpaywall.org/10.1007%2F978-3-031-20980-2_9)
- Indian accents are poorly represented in standard ASR benchmarks. The Svarah benchmark exists for this gap. — [Svarah, arXiv 2305.15760](https://fugumt.com/fugumt/paper_check/2305.15760v1_enmode)

### Inferences
- **First order.** Test Indian voices across North, South and West regions, at telephony bandwidth. Pick the STT on a Svarah-style test using Indian trainees. Add keyword biasing for product terms ("cobas", "Elecsys", "QC", "NABL", "AMC").
- **Second order.** STT errors can make the persona respond badly ("misheard serial number"), so add read-back confirmation loops. The scorer must score from intent and handle low-confidence transcripts, and must not penalise "kindly" or "revert".
- **Third order.** Stereotyped output can alienate Indian trainees and hurt adoption, and risks BR-09. Mitigations:
  - Native-speaker review panel with representation from North, South and West, plus Roche India staff.
  - A ban list of over-used tropes.
  - A density dial per persona.
  - Personas with professional dignity: knowledgeable, process-literate, NABL-aware.
  - Audits of scores across accent groups for bias.

### Gaps
- No independent evaluation of Eleven v3 Indian voices was found.
- No data on LLM-judge bias against Indian English transcripts was found. Treat this as a test to run.
