# Scenario design and context assets for the cobas pure support-call simulator (9 scenarios: NZ / India / Thailand x error code / QC out of range / downtime)

Doc citations use the form "[doc 43-205]", meaning the code entry in `_source_cobas_pure_troubleshooting.txt` ("Top 10 Troubleshooting - Cobas Pure"). Every step proposed below comes from that doc. Anything the doc does not contain is marked **[NEEDS ROCHE CONFIRMATION]**.

## Q1. How should simulation scenarios be designed? (objectives, reveal schedule, branching, outcomes, red herrings, difficulty vs stress)

### Takeaway
The healthcare standards (ASPE and INACSL) and SP case templates agree on one recipe: start from measurable objectives, add a realistic backstory, and script exactly what the actor volunteers and what they say only when asked. Cases are pilot-tested before use. For our simulator, each scenario should have one primary objective, a tiered reveal list, explicit branches for trainee actions, one correct outcome (phone fix or case plus FSE), and difficulty settings kept separate from stress settings.

### Cited Findings
- ASPE Standards of Best Practice (2017) have five domains, and case development is one of them, with principles of "preparation" and "case components". They were built by international expert consensus over 3.5 years and are meant to be used alongside the INACSL standards. — [Lewis et al., Adv Simul 2017](https://link.springer.com/10.1186/s41077-017-0043-4); [ASPE SOBP infographic](https://www.aspeducators.org/assets/docs/ASPE%20SOBP%20Infographic.pdf)
- INACSL Simulation Design: measurable objectives drive the design; the scenario needs a situation and backstory that give a realistic starting point; content quality and validity are checked against the objectives; fidelity types are chosen to create realism; scenarios are pilot-tested. — [INACSL Simulation Design (UCI copy)](https://sites.uci.edu/medsim/files/2015/03/INASCL-Standards-Simulation-Design.pdf); [Upstate HSSOBP Simulation Design](https://upstate.edu/academic-affairs/pdf/hc-sim-sop_sim-design.pdf)
- SP case templates script the opening statement in the role's own words ("I" statements) and keep a separate section for "information not offered until asked directly". — [Upstate SP case template](https://upstate.edu/academic-affairs/files/master_spcasetemplate.docx)
- Templates place "Guidelines for Information to be Shared/Withheld" right under the opening statement. — [UTHSC CHIPS SP template](https://www.uthsc.edu/simulation/resources/documents/chips-sp-case-template.docx)
- The SP answers the opening question with only what the case specifies and does not elaborate. — [UMaryland SP Case Template](https://cf.son.umaryland.edu/NURS791/documents/SP%20Case%20Template.doc)
- If the SP is meant to prompt the learner, the case must state when and with what suggested wording. Open-ended questions need prepared answers. — [McGill Medical Simulation Centre](https://www.mcgill.ca/medsimcentre/node/15)

### Inferences
- Map the SP structure to our case: **opening statement** (what the caller says first) → **volunteer-if-open-question** → **only-if-asked-directly** → **timed prompts** (for example, if the trainee has not asked for the serial number by turn 6, the caller says "do you need the serial?" and the scorer marks the step as prompted, not independent).
- Default reveal tiers for this domain:
  - **Volunteered:** symptom and urgency ("the analyzer stopped", "results look odd").
  - **On open question:** the alarm text on screen and what they already tried.
  - **Only if asked directly:** model/module, serial number, full error code including subcategory, QC status, patient-sample impact, how often it happened, recent maintenance.
  - **Never known by the caller:** engineer-only internals such as PCB part numbers and log paths.
- Branching: one node per official step. Each node holds the trainee instruction, the caller's action, and the result the caller then sees. The result decides the next node (resolved, or not resolved so go to the next step or escalate). Unsafe or off-doc instructions get scripted responses ("I'm not allowed to open that panel") and are flagged by the scorer.
- Difficulty settings (cognitive load): vague caller, misread code (for example "43-028" said instead of 43-029), a red-herring symptom, the subcategory left out, a caller who did not personally see the event. Stress settings (affect): time pressure, a waiting clinician, irritation, interruptions. Keep them independent so a scenario can be "hard but calm" or "easy but stressed".
- Correct outcomes come from the doc. Wherever the doc names hardware replacement, adjustment, SSW or a service token, the outcome is "log case + dispatch FSE".

### Gaps
- I did not retrieve the full ASPE case-development key practices or any contact-centre scenario-writing primary source. The structure above is adapted from SP templates.
- I found no published research specific to IVD or analyzer help-desk simulation.

## Q2. What context assets do the AI customer and AI scorer need, and how do we keep them grounded and consistent?

### Takeaway
Give the customer model a short persona card, a closed case fact sheet with reveal tags, sensory screen text, and a can/cannot-do list. Give the scorer a separate pack: the expected sequence, the doc-approved steps for this code, the customer-level vs engineer-only split, and evidence rules that require a transcript quote. Grounding comes from a single source of truth plus explicit never-invent rules. Latency stays manageable by keeping the static prefix byte-identical so it can be cached.

### Cited Findings
- LLM virtual patients still struggle with hallucination, and evaluation metrics are inconsistent across studies. — [JMIR 2026 review](https://www.jmir.org/2026/1/e84747/PDF) (summary from the search snippet only)
- Multi-agent standardized-patient designs beat single-LLM baselines on information accuracy and role-play scores. — [JMIR 2026](https://www.jmir.org/2026/1/e84747/XML) (snippet; full paper not read)
- Single-prompt LLM patients come across as overly uniform, formal and emotionally flat. A staged framework scores persona consistency, factual consistency, naturalness and relevance. — [Ch-PatientSim, arXiv 2601.10951](https://arxiv.org/html/2601.10951v1)
- Simulated clients have been red-teamed with off-context and toxic inputs to test whether they stay in role. — [arXiv 2601.08892](https://arxiv.org/pdf/2601.08892)
- Simulator fidelity was validated with per-turn factual consistency checks against the source record. — [GPAgentBench-2K, arXiv 2608.30188](https://arxiv.org/pdf/2608.30188)
- QA practice: missing behavioral anchors are the main cause of disagreement between raters. Recommendations: separate compliance items from quality items, score compliance as pass/fail, include an N/A option, and calibrate at the attribute level (COPC calls for at least quarterly calibration). — [Cresta scorecard guide](https://cresta.com/guides/call-center-agent-performance-scorecard); [Stealth Agents calibration roundup](https://stealthagents.com/research/customer-support-qa-calibration-statistics-2026); [Call Centre Helper](https://www.callcentrehelper.com/how-to-calibrate-quality-scores-110947.htm) (vendor sources; COPC cited second-hand)
- Prompt caching: Anthropic reports up to 85% latency reduction for long prompts (median about 10 s to about 2.5 s with a 5k-token system prompt, older model). Any change to the cached prefix invalidates it. — [Anthropic prompt caching](https://www.anthropic.com/news/prompt-caching); [webreference](https://webreference.com/ai/building/prompt-caching/)

### Inferences (proposed asset schema)
**Customer pack (static, cached prefix):**
1. Persona card: name, role, years on the cobas pure, English level and register, temperament, stress level setting.
2. Lab card: lab type, city, shift, analyzer config (SSU + c 303 + e 402), who else is present.
3. Case facts as a closed list. Each fact has `value`, `reveal: volunteer | on_open_q | on_direct_q | prompt_at_turn_N | never`, and `spoken_form`. Serials and codes are given digit by digit, e.g. "four three, zero two nine" for 43-029.
4. Screen and sensory script: the exact alarm text from the doc (e.g. "Water Level Decrease (c303)"), the status lights, and what the caller sees after each official step.
5. Can-do / cannot-do: user maintenance menus are allowed; no service token; no opening rear covers unless the trainee tells them to and the doc treats it as customer-level; refuse PCB or adjustment work.
6. Step-outcome table: the result of each doc step, keyed by step ID, so the outcome is deterministic.
7. Rules: never invent a fact. If asked something not in the list, answer "I don't know / I'd have to check". Never volunteer the solution. Never read out the troubleshooting doc. Stay in role when the trainee goes off-topic.

**Scorer pack (separate model, never shown to the customer):**
1. Expected sequence: greet/identify caller and site → model and serial → open/log case number → triage (exact code + subcategory, when it started, frequency, QC status, patient impact) → official steps in doc order → next steps (resolution confirmed, or dispatch with ETA language, follow-up, documentation).
2. Approved steps for the code, copied verbatim from the doc, each tagged `customer-level` or `engineer-only`.
3. Compliance items scored pass/fail: no off-doc steps, no engineer-only instruction given to a user, patient-result impact asked about, case logged.
4. Evidence rule: every score needs a transcript quote and turn number. With no quote, the item is "not observed". Use N/A when the branch never arose. Mark prompted items as partial.
5. Calibration: compare scorer output against human-rated gold transcripts per attribute.

**Grounding and latency:** One source file per scenario generates both packs, so they cannot drift. Keep the static prefix (rules + persona + facts) byte-identical and cache it. Put only the conversation in the dynamic part. Keep the customer pack small (roughly 1.5 to 3k tokens, my estimate) for voice turn latency. Run the scorer after the call, where latency does not matter.

### Gaps
- I found no published token-budget vs latency figures for current models on a voice role-play. The size target above is my estimate.
- I found no Roche policy on which steps a customer may perform. The customer-level / engineer-only split below is inferred from the doc's wording **[NEEDS ROCHE CONFIRMATION]**.

## Q3. Proposed 9 scenarios (grounded only in the cobas pure troubleshooting doc)

### Takeaway
The proposed matrix covers SSU, c 303 and e 402. Outcomes are mixed: S1, S3 and S4 are phone fixes (S4 becomes a dispatch if the fault recurs). S5, S7, S8 and S9 end in FSE dispatch. S2 and S6 try a phone fix first and then dispatch. Downtime codes used: 41-203 (S3), 43-029 (S6) and 43-200 (S9), with 44-112 as an alternate. 42-306 is used as an "error code" case (S4). **Gap:** the doc has no QC procedure (no QC rules, ranges, Westgard, recalibration or result-release guidance). The QC scenarios therefore use the most defensible codes that make results unreliable (43-389 ISE noise, 43-042 abnormal cell blank, 44-345 abnormal low signal). All QC handling (rerun QC, hold or recall results, recalibrate) is **[NEEDS ROCHE CONFIRMATION]**.

### Cited Findings (doc facts used)
- Customer-performable steps the doc states: Empty Degasser Vessel via Maintenance > User Maintenance [doc 42-046]; Reset / Reset Transport Lines and clean transport line [doc 42-306]; re-pierce or replace the R-pack, air purge [doc 43-603]; clean the S probe with alcohol, clean it with a 0.2 mm wire, Sample Probe wash [doc 43-205]; check ISE reagent volume, clean weight filters, reagent prime, tighten tubing connectors [doc 43-434]; check the rack barcode, run Barcode Initialization (Maintenance → Service → 2), clean the reader window with care for sharp edges [doc 44-101-000003]; Sync with cobas link, clear the false alarm [doc 41-757]; air purge, check for leaks, bubbles and the water tap [doc 44-184-000001]; check the CleanCell bottle, clean the sipper, Reagent Flow Prime [doc 44-003-000057].
- Engineer-level wording in the doc: "Probe replacement/ Pressure Sensor Check should be performed by FSE" [doc 43-603]; "replacement of the Probe is only permitted for FSEs… otherwise dispatch" [doc 43-205]; "FSE may have to replace… Case dispatch" [doc 43-434]; PCB, adjustment and SSW items [doc 43-208, 44-300, 44-310, 44-111, 44-001]; a service token is needed for extconnect [doc 41-126-000207].
- Market-typical lab settings below are assumptions, not sourced **[NEEDS ROCHE CONFIRMATION / market persona research]**.

### Matrix
| | Error code | QC out of range | Downtime |
|---|---|---|---|
| NZ | S1 44-101-000003 rack barcode (e402) → phone fix | S2 43-389 ISE noise (c303) → phone attempt, then FSE if it persists | S3 41-203 RAID repair (SSU) → phone (wait / guided restart) |
| India | S4 42-306-002300 rack rotor (SSU) → phone fix | S5 44-345-000001 abnormal low signal (e402) → FSE | S6 43-029 water level decrease (c303) → env. checks, then FSE |
| Thailand | S7 43-205 sample pipetter (c303) → FSE (bent probe) | S8 43-042 abnormal cell blank (c303) → FSE-leaning | S9 43-200 system error (c303) → restart, then FSE |

44-112-000001 (e402 reagent jacket) is an alternate downtime case and can be swapped in for S3 or S9 (see the end of this section). With this set, 44-112 is not among the core 9.

---

### S1 NZ / error code / 44-101-000003 Rack Barcode Reading Error (e402). Outcome: phone fix
- **Objective:** follow the doc's 3 steps in order and include the safety warning.
- **Setting:** community/private lab, regional NZ town, evening shift. Caller: medical laboratory technician (assumption).
- **On screen:** "Rack Barcode Reading Error", racks being rejected.
- **Already tried:** reloaded the rack once.
- **Hidden facts:** only one rack fails (revealed if asked "is it every rack?"); its barcode label is scuffed (revealed only if asked to inspect the label). Serial and full code only if asked.
- **QC:** unaffected. **Patient impact:** 6 samples delayed, none lost.
- **Correct path:** identify → serial → case → triage → step 1, check the rack barcode; if damaged, retire the rack [doc 44-101 step 1] → if other racks also fail: Barcode Initialization (Maintenance → Service → 2) [step 2] → clean the reader window behind the rear cover and warn about sharp edges [step 3] → confirm resolution, close the case.
- **Common mistakes:** jumping straight to cleaning the reader; not asking whether it is one rack or all.
- **Compliance traps:** skipping the sharp-edges warning; telling them to keep using the damaged rack.

### S2 NZ / QC / 43-389 Noise Error (ISE c303). Outcome: phone attempt, then dispatch if it persists
- **Objective:** recognise that the ISE results are unreliable, ask about QC and patient results, work through the doc list, escalate.
- **Setting:** hospital lab, Auckland, morning. Caller: senior scientist.
- **On screen:** "Noise Error (ISE c303)", Na/K/Cl flagged.
- **Volunteered:** "my electrolyte QC is off".
- **Hidden facts:** ISE reagents were changed 2 days ago (revealed only if asked about recent changes); they have already released 3 patient K results this morning (revealed only if asked about patients).
- **Red herring:** the c303 photometric QC is fine.
- **Correct path:** the doc lists electrode exchange, sipper exchange or cleaning with the cleaning wire, waste nipple cleaning, ISE reagent exchange, and a check for blocked or leaking hoses, about 30 min; "Regular cleaning is always helpful" [doc 43-389]. Proposed split: cleaning the sipper and waste nipple and checking ISE reagents = customer level; electrode or sipper exchange = **[NEEDS ROCHE CONFIRMATION]** whether the customer may do it. If unresolved, log the case and dispatch.
- **QC handling** (rerun QC, hold or review the released results): **not in doc [NEEDS ROCHE CONFIRMATION]**.
- **Mistakes:** never asking about released patient results; treating it as only an ISE consumable issue.
- **Traps:** advising result release or recall policy that is not in the doc.

### S3 NZ / downtime / 41-203 Under RAID Repair (SSU). Outcome: wait or guided restart
- **Objective:** check progress first and do not interrupt a repair that is nearly complete.
- **Setting:** small rural hospital lab, single analyzer, after-hours. Caller: on-call technician.
- **On screen:** "Under RAID Repair". Analyzer unavailable.
- **Hidden facts:** Intel Rapid Storage shows 92% (revealed only if the trainee asks them to check it); there was a power cut overnight (revealed if asked what happened before).
- **Patient impact:** ED samples are waiting, so they are urgent (stress setting).
- **Correct path:** open Intel RST and check the percentage; if it is near 100%, stop and wait (~25 min) [doc 41-203 step 1]. Only if it is not near: killAll.bat → delete POWER_FAILURE_INFO → Windows shutdown, wait for the HD LED off → orange button >5 s, wait 30 s, green button, expect "Processing… Rebooting…" [steps 2-5].
- **Whether a customer may run killAll.bat or delete files:** **[NEEDS ROCHE CONFIRMATION]**.
- **Mistakes:** going straight to a restart; skipping the percentage check.
- **Traps:** having the customer delete system files without confirmed authorisation. Backup testing arrangements for ED are not in the doc **[NEEDS ROCHE CONFIRMATION]**.

### S4 India / error code / 42-306-002300 Rack Rotor (SSU). Outcome: phone fix
- **Objective:** apply the reset, then clean, and know the escalation trigger (it recurs).
- **Setting:** large private diagnostic chain hub lab, Mumbai, high volume. Caller: lab technician; English is a second language (difficulty setting: describes the problem as a "rack stuck" without giving the code).
- **On screen:** "Rack Rotor".
- **Hidden facts:** code 42-306-002300 (only if asked to read the full code); it has happened twice this week (only if asked about frequency, which turns the outcome into dispatch).
- **Correct path:** Reset or Reset Transport Lines on the Maintenance screen → Clean Transport Line → if it recurs, the rack transport must be recalibrated and adjusted, so log the case and dispatch the FSE [doc 42-306-002300].
- **Branch:** if the trainee asks about frequency, the correct outcome is reset now plus dispatch for recalibration.
- **Mistakes:** not obtaining the code; missing the recurrence trigger.
- **Traps:** telling the customer to adjust the transport themselves.

### S5 India / QC / 44-345-000001 Abnormal Low Signal (e402). Outcome: FSE dispatch
- **Objective:** recognise that the immunoassay results are unreliable, gather triage facts, and do not improvise repairs.
- **Setting:** tertiary hospital lab, Delhi. Caller: lab in-charge.
- **On screen:** "Abnormal Low Signal" on several samples.
- **Volunteered:** "TSH QC is low".
- **Hidden facts:** system reagents were reloaded yesterday (asked only); multiple assays are affected (asked only).
- **Correct path:** the doc lists only root causes (MC signal <400 counts; pinch tube or sipper leak or blockage, bent or misadjusted sipper nozzle, wrong system reagent, defective pinch valve, MC or PMT) [doc 44-345-000001]. It gives no customer steps. The only customer-checkable item is "wrong system reagent", and having the caller verify that is **[NEEDS ROCHE CONFIRMATION]**. Then log the case and dispatch.
- **Mistakes:** inventing recalibration or cleaning steps.
- **Traps:** guidance on patient-result release (not in doc).

### S6 India / downtime / 43-029 Water Level Decrease (c303). Outcome: env. checks, then FSE
- **Objective:** follow the doc order ("Generally" first, hardware second).
- **Setting:** government medical college lab, Chennai, monsoon season. Caller: technician.
- **Red herring:** the caller blames "the water plant". Hidden: water pressure is low at about 0.4 bar against the 0.65 bar spec (revealed only if the trainee asks them to check the gauge); lab humidity is high (revealed only if asked).
- **On screen:** "Water Level Decrease (c303)". The c303 has stopped.
- **Correct path:** check water pressure (should be 0.65 bar), humidity and lab temperature [doc 43-029 step 1] → hardware items (level sensor, sampling needle LLD, degasser, valves SV20/SV24/IS4, drain, couplings, decontamination) [step 2]; treat these as FSE work unless Roche confirms otherwise. Fixing water supply pressure on the lab side is outside the doc **[NEEDS ROCHE CONFIRMATION]**. Outcome: log the case and dispatch if the error persists after the environment is corrected.
- **Mistakes:** going to hardware first; accepting "the water plant" without measuring.
- **Traps:** instructing a valve exchange.

### S7 Thailand / error code / 43-205 Sample Pipetter (c303). Outcome: FSE dispatch (bent probe)
- **Objective:** branch on root cause (dirty → clogged → bent) and stop at the FSE boundary.
- **Setting:** private hospital lab, Bangkok. Caller: medical technologist (polite; under-reports).
- **On screen:** "Sample Pipetter…".
- **Hidden facts:** the probe looks slightly bent (revealed only if the trainee asks them to inspect it visually after cleaning); there was an abnormal aspiration alarm earlier (revealed if asked).
- **Correct path:** clean the S probe with alcohol top to bottom (2 min) → if clogged: Replace probe on the Maintenance screen, remove the probe (2 cables, 1 tube, keep the seal), clean it with the 0.2 mm wire, refit, make sure it cushions, run Sample Probe wash → if bent or misadjusted: probe replacement is FSE only (vertical adjustment), so dispatch; SSW Switcher only if the customer is a trained technician with tools [doc 43-205].
- **Mistakes:** coaching the caller through a probe replacement.
- **Traps:** suggesting SSW to an untrained user.

### S8 Thailand / QC / 43-042 Abnormal Cell Blank (Twice) (c303). Outcome: mostly FSE
- **Objective:** link the cell-blank alarm to unreliable photometric results; ask for the subcategory (cell numbers).
- **Setting:** provincial hospital lab, Chiang Mai. Caller: technologist.
- **Volunteered:** "chemistry QC drifting".
- **Hidden facts:** the subcategory shows several cells (asked only); cell cleaner is low (asked only; the doc's step 5 check).
- **Correct path:** the doc's ordered list is: check and replace reaction cells, clean the incubation bath, replace the photometer lamp, replace the heat ray cutting filter, check the rinse unit and cell cleaner / blank water volume [doc 43-042]. Checking cleaner volume is customer level. Who may do the other items is **[NEEDS ROCHE CONFIRMATION]**. Default is log the case and dispatch.
- **Mistakes:** not asking for the subcategory.
- **Traps:** QC acceptance advice.

### S9 Thailand / downtime / 43-200 System Error (c303). Outcome: restart, then FSE
- **Objective:** do the single customer-level step and escalate correctly.
- **Setting:** hospital lab, Phuket. Caller: night-shift technologist. Stress: high.
- **On screen:** "System Error (c303)". The c303 has stopped.
- **Hidden facts:** a restart was already done once and the error came back (revealed only if asked "what have you tried?" in detail; the difficulty setting has the caller say "nothing" at first).
- **Correct path:** restart the system → reinstall software → replace the control unit PC [doc 43-200]. Steps 2-3 are engineer level (inferred) **[NEEDS ROCHE CONFIRMATION]**. Outcome: log the case and dispatch.
- **Mistakes:** repeating the restart without asking; promising a fix.
- **Traps:** walking a customer through a software reinstall.

**Alternate:** 44-112-000001 Reagent Jacket (e402). Check the air filter → reboot the e402 by breaker and wait 5 hours → DC fan → peltier → jacket [doc 44-112]. Good downtime case: the 5-hour wait is a hard business-impact conversation, with a phone fix if the filter is dirty and dispatch otherwise.

### Inferences
- Common scorer compliance items across all 9: asks for model and serial, logs the case, asks about QC and patient impact, uses only doc steps, never gives engineer-only actions, sets next steps.
- Spoken forms for the customer pack, e.g. "four four, three four five, triple zero zero zero one" for 44-345-000001.

### Gaps
- The doc has no QC procedure, no patient-result handling, no customer vs FSE authorisation matrix, no serial-number format, no case-logging or SLA rules, and no market specifics (lab types, languages, dispatch times). All of these are **[NEEDS ROCHE CONFIRMATION]**.
- The 43-389 and 44-345 entries contain only summaries, with no step-by-step approach.
