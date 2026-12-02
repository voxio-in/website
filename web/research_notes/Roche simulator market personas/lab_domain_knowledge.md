# Clinical-lab domain knowledge for cobas pure support-call simulation

Sources: Roche web pages, QC literature, job postings, plus two local files: `_source_cobas_pure_troubleshooting.txt` (TS doc) and `_source_AU_SSU_transcript.tsv` (AU call). Anything without a source is labelled as an inference.

## 1. What cobas pure is, who uses it, and how its users talk

### Takeaway
cobas pure is a compact system (about 2 m²) with a sample supply unit (SSU) plus up to two analytical units: c 303 (chemistry + ISE) and e 402 (immunoassay). Roche aims it at space-limited commercial and public labs, and points larger labs to cobas pro.

### Cited Findings
- Configuration: SSU plus up to 2 analytical units (c 303 and/or e 402). — [Roche cobas pure page](https://diagnostics.roche.com/global/en/products/systems/cobas-pure-integrated-solutions.html)
- Throughput: c 303 does up to 450 photometric/h and up to 450 ISE/h, or 750/h mixed. e 402 does up to 120/h. The system maximum is 870/h. — [Roche](https://diagnostics.roche.com/global/en/products/systems/cobas-pure-integrated-solutions.html); [Lab Med multisite evaluation](https://www.degruyterbrill.com/document/doi/10.1515/labmed-2022-0137/html)
- Menu: more than 215 parameters (the Roche video says more than 230; the two figures conflict). That is more than 110 chemistry applications and more than 100 immunoassays. e 402 has 9-minute STAT and 18-minute routine immunoassays. — [Roche](https://diagnostics.roche.com/global/en/products/systems/cobas-pure-integrated-solutions.html)
- Reagents: 42 cooled positions on c 303 and 28 on e 402. On-board stability is up to 6 months for cobas c pack green and 4 months for cobas e pack green. Reagents go straight from the fridge onto the analyzer. Calibration is automated with cobas AutoCal. — same
- SSU: continuous loading of up to 50 samples, integrated barcode reader, dedicated STAT port. Daily operator maintenance is about 5 minutes. — same
- Footprint: about 2 m² / 21 sq ft. CAP Today lists 54 sq ft, a figure that conflicts with this (it may describe a different configuration). — [search summary of Roche and CAP Today](https://www.captodayonline.com/product/roche-diagnostics-6/)
- Terms from the TS doc: Standby vs routine/operation ("System needs to be in Standby"), Maintenance screen, "User Maintenance", Air Purge, Reagent Prime, Reagent Flow Prime, Sample Probe wash, Reset / Reset Transport Lines, "Sync with cobas link", Barcode init., racks with rack ID + cup position, S probe / R probe, incubation bath, cell blank, CleanCell, ISE (Na/K/Cl), IS / DIL / reference solution, degasser. — TS doc
- Alarm format: `module-group-subcategory`, e.g. 43-603-0000YY. The prefix gives the module: 41/42 = SSU/system, 43 = c 303, 44 = e 402. The subcategory carries a reagent position, a rack ID + cup position (43-601: XXXXXY), cell numbers (43-042) or a comm line (41-996). — TS doc
- cobas link is the connected PC that downloads reagent-lot parameters from the Roche server (TSN/DMZ). A download "can take from a few minutes to a few hours". Host/LIS connectivity is HL7. — TS doc (41-737, 41-996)

### Inferences
- Real callers say "the pure", "the c303 / e402", "the SSU", "chem side / immuno side", "packs", "racks", "the alarm says 43-603", and read the subcategory out loud. They know the Maintenance-screen names but not the PCB names.
- Typical sites are small/medium hospital labs, private labs and satellite or after-hours labs, often with a single analyzer. Downtime therefore hurts more there (see section 4).

### Gaps
- Exact on-screen menu tree beyond what the TS doc shows. No public operator manual was retrieved.

## 2. Lab roles and what each is allowed to do

### Takeaway
Operators (scientists, technologists, technicians) run the analyzer, do daily/weekly maintenance, QC and the screen-level troubleshooting. Roche field service engineers (FSEs) do adjustments, part and PCB swaps and service-software work.

### Cited Findings
- The TS doc separates customer actions from FSE actions. Examples:
  - "Probe replacement/Pressure Sensor Check should be performed by FSE" (43-603).
  - S-probe replacement "only permitted for FSEs ... because vertical adjustment needs to be performed afterwards", unless the customer is a trained "customer technician" with tools (43-205).
  - R-probe cleaning "only with experienced customers" (43-603).
  - extconnect restart needs a "service Token" (41-126).
  — TS doc
- Escalation path when corrective action fails: supervisor, then service engineer, then laboratory director. — [QC troubleshooting summary](https://ltac.medtraining.org/ltac/docs/custom/2207/92290_15-171-V1-QC10100-Quality-Control-Troubleshooting..pdf)

### Inferences (general lab practice; not Roche-specific)
- **Medical laboratory scientist/technologist:** interprets QC, decides whether to release or hold results, does troubleshooting and documents it. Most callers will be in this role.
- **Technician/assistant:** loads samples and reagents and does basic maintenance. May not be able to judge patient impact and will say "I'll ask my senior".
- **Lab manager/supervisor:** cares about turnaround time (TAT), when the engineer arrives, contract terms and escalation. Calls when a fault recurs.
- **Pathologist/director:** rarely calls. Owns the clinical decision to recall results.
- Persona job titles differ by market. NZ uses "medical laboratory scientist" and "technician". India uses "lab technician" and "lab in-charge". In Thailand, "medical technologist" is a licensed profession. These titles are general knowledge and were not sourced here.

### Gaps
- No Roche document defining customer maintenance levels was found publicly.

## 3. QC: what a failure means and how to triage it

### Takeaway
"QC out" means control results broke the lab's rules, usually Westgard rules on a Levey-Jennings chart. The lab stops reporting that assay, fixes and re-verifies, then reviews patient results back to the last acceptable QC.

### Cited Findings
- 1-2s is a warning. 1-3s, 2-2s, R-4s, 4-1s and 10x are rejection rules. On a rejection, stop reporting the affected assay. — [Westgard lesson](https://westgard.com/lessons/basic-qc-practices/lesson18.html); [CLP 7 best practices](https://clpmag.com/lab-essentials/quality-systems/quality-control-programs/the-7-best-practices-to-recover-from-an-out-of-control-event/)
- After fixing the cause, rerun QC. Then repeat or verify patient samples once the method is shown to be in control. Document every failure and corrective action. — [QC troubleshooting PDF](https://ltac.medtraining.org/ltac/docs/custom/2207/92290_15-171-V1-QC10100-Quality-Control-Troubleshooting..pdf)
- ISO 15189, as quoted by Westgard: all patient results from the unacceptable run and since the last acceptable run must be evaluated. CLSI C24 Ed4 recommends "bracketed" reporting between two in-control QC events. — [Westgard](https://mail.westgard.com/questions/patient-retesting-rationalizations.html); [CLSI C24](https://clsi.org/shop/standards/c24/)
- A common practitioner shortcut is to retest the last ~10 patients and compare. — [Westgard](https://mail.westgard.com/questions/patient-retesting-rationalizations.html)
- Codes in the TS doc that directly threaten result validity:
  - 43-389 ISE noise
  - 43-042 abnormal cell blank (photometer)
  - 44-345 abnormal low signal (MC < 400 counts)
  - 43-601 sample aspiration: "tests ... may be canceled"
  - 43-603 reagent aspiration
  - 44-112 reagent jacket temperature out of range
  - 41-757 / 41-737 lot parameters missing, so the pack cannot be used
  — TS doc

### Inferences: what a good agent asks, and what the scorer should check for
- Which analyte, which QC level (low/high), and by how much (e.g. +3SD; a single violation or a trend/shift).
- When it was last in range, and how many patients were reported since.
- Calibration status: was it recalibrated recently, and is there a new reagent or control lot?
- Whether the lab already did the standard steps: reran QC, opened a new control vial, recalibrated.
- Any alarms present, e.g. cell blank or ISE noise.
- Whether one module is affected or several.

What "patient impact" means concretely: results already released to clinicians may be wrong (e.g. a falsely high potassium leads to unnecessary treatment). The lab may need to recall or correct those results and notify clinicians. A good agent records this and escalates priority. The decision to recall belongs to the lab, not to Roche.

Common causes: reagent pack (lot, open stability), control material (expired or poorly reconstituted), calibration, hardware (lamp, probe, ISE electrode). QC and calibration questions often go to an application specialist rather than an FSE. That routing is an inference.

### Gaps
- Roche-specific QC packaging (e.g. PreciControl) and the cobas QC screen were not researched.

## 4. Downtime

### Takeaway
A stopped cobas pure is often a site's only chemistry/immuno line. Triage should start with clinical exposure: urgent/ED samples, a backup analyzer, send-out options, and how long the site can cope.

### Cited Findings
- Codes that stop the analyzer or a module (from the TS doc):
  - 41-203 RAID repair, about 25 min
  - 43-200 system error (needs restart, possibly a PC replacement)
  - 42-306 rack rotor stop
  - 43-130 / 43-029 incubation bath water problems
  - 43-222 reagent disk, 43-208 reagent pipetter
  - e 402 mechanical faults: 44-300, 44-310, 44-111, 44-001
  - 44-112: needs a breaker reboot and a 5-hour wait
- Communication faults (41-996 host offline, 41-126 cobas link) usually leave the analyzer running, but results stop flowing to the LIS, so staff transcribe them by hand. — TS doc

### Inferences: triage questions
- Is the whole system down, one module, or only some tests?
- Is there a backup analyzer, a sister site or a send-out option?
- Are there ED/ICU STAT samples waiting, and how many?
- Can they use the other module, or report manually?
- Since when has it been down, and is the fault intermittent or permanent?
- Has the alarm recurred, and is there an existing case number?

If immunoassay (troponin) is down at a single-analyzer hospital, that is top priority.

## 5. Roche service model and local conditions

### Takeaway
Customers log cases by phone or online. Each case gets a case number and is handled by the Roche Customer Support Centre (RCSC). Remote support comes first, then an FSE is dispatched. Roche is building a centralised APAC RCSC hub in Kuala Lumpur.

### Cited Findings
- Online and phone cases go into the same queue. Urgent cases are escalated by calling the RCSC and quoting the case number. — [Roche DiaLog one-pager (search summary)](https://diagnostics.roche.com/content/dam/diagnostics/hk/en/dialog/approved/2%20Roche%20DiaLog%20Online%20Support_One_Pager_final.pdf)
- Remote service is a cloud-based monitoring system. Remote engineers screen-share with operators, and a remote fix often avoids a visit; an FSE who does come "arrives more prepared". — [Roche remote service](https://diagnostics.roche.com/se/sv/c/remote-service.html); [Roche UK technical services](https://diagnostics.roche.com/gb/en/services/technical-services.html)
- APAC RCSC: job postings describe "Roche Diagnostics' first-ever centralized customer service operation in the Asia-Pacific region", based in Kuala Lumpur, with an AI-driven predictive model. These are ads, not an official launch announcement. — [Built In posting](https://builtin.com/job/apac-rcsc-lead/9763411); [Petaling Jaya posting](https://resumegeni.com/jobs/apac-rcsc-service-specialist-application-specialist-at-roche-petaling-jaya-202606-113964). In 2015 Roche opened a Singapore APAC HQ with second-line technical support. — [Asian Scientist](https://www.asianscientist.com/2015/08/pharma/roche-diagnostics-apac-hq-singapore/)
- Environment as a root cause: 43-029 says to check water pressure (about 0.65 bar), humidity and lab temperature. 44-112 says to check the air filter and fan. 41-203 RAID repair and the POWER_FAILURE_INFO file point to power events. — TS doc
- Response times: no published FSE response-time figure was found. German terms of business say response times are set by contract. — [RDD AGB](https://a.storyblok.com/f/94122/x/8497b54426/agb-rdd_serviceleistungen_e_01-09-2025_final.pdf)

### Inferences
- Local issues are general knowledge, not sourced here:
  - India: unstable mains power and UPS problems, and RO water quality.
  - Thailand: humidity and heat.
  - NZ: smaller regional labs a long way from FSEs.
- Agent terms to expect: "log a job/case", "case number", "remote session", "dispatch an engineer", "FSE".

### Gaps
- Contractual service-level times per market, and what the NZ/India/Thailand service desks are actually called.

## 6. Code-by-code grounding (from the TS doc)

Column meanings:
- **Stop?** Downtime: Y = stops the analyzer or module, P = partial (some tests or samples fail), N = keeps running.
- **Results?** Risk to result reliability.
- **Fix level:** C = customer, C→E = customer first and FSE if it persists, E = engineer only.

| Code | Module | Message | Stop? | Results? | Fix level |
|---|---|---|---|---|---|
| 42-046 | SSU/c303 ISE | Full degasser trap tank | P (ISE) | Low | C: Maintenance > User Maintenance > Empty Degasser Vessel. E: degasser exchange if frequent |
| 41-203 | SSU PC | Under RAID repair | Y (~25 min) | No | E: Intel RST, killAll.bat, CU log file delete, power cycle. Customer can only wait |
| 43-389 | c303 ISE | Noise error | P (ISE) | **Yes** (Na/K/Cl) | C→E: clean sipper and waste nipple, exchange ISE reagents/electrode, check hoses |
| 41-757 | c303 | Reagent registration: no parameter | P (that pack) | No (pack is blocked) | C: Sync with cobas link. A known false alarm, which can be cleared |
| 41-996 | SSU | Host communication offline | N (results don't reach LIS) | Transcription risk | E/IT: HL7 trace logs, LIS vendor |
| 43-200 | c303 | System error | Y | No | C: restart. E: reinstall software or replace CU PC |
| 42-306(-002300) | SSU | Rack rotor interference with e402 STU | Y (transport) | No | C: Reset / Reset Transport Lines, clean transport line. E: recalibrate rack transport |
| 41-101 | SSU | XML file access error | Varies | No | C: restart, check cobas link sync. E: XML schema/memory |
| 41-126-000207 | SSU | cobas link communication error | N | No | E: network check, extconnect.exe restart with service token |
| 43-603 | c303 | Abnormal aspiration (reagent pipetter); subcode = reagent position | P | **Yes** (affected tests) | C: re-pierce or replace R pack, air purge. Experienced users may clean the R probe. E: probe or pressure sensor |
| 43-130(-000006) | c303 | Exchange incubation bath water failed | Y | Yes (photometry) | C: check water reservoir/supply. E: valves SV21/SV24, pumps, level sensor, light path |
| 43-029 | c303 | Water level decrease | Y | Yes | C: check water pressure 0.65 bar, humidity and temperature. E: sensor, valves, degasser, drain, decontamination |
| 43-205 | c303 | Sample pipetter (dirty/bent/clogged) | Y/P | **Yes** | C: clean S probe with alcohol, clean with 0.2 mm wire via Replace probe, Sample Probe wash. E: bent/misadjusted probe, vertical adjustment |
| 43-434 | c303 ISE | Air in ISE reagent flow path | P (ISE) | Yes | C: check bottle volumes, clean weight filters, Reagent Prime, tighten connectors. E: LSS, degasser, boards |
| 43-042 | c303 | Abnormal cell blank (twice); subcode = cells | P/Y | **Yes** (photometric) | C→E: reaction cells, bath cleaning, cell cleaner volume. E: lamp, heat filter |
| 43-208 | c303 | Reagent pipetter | Y | No | E: horizontal adjustment via SSW, PCB connectors |
| 43-601 | c303 | Abnormal aspiration (sample); subcode = rack + cup | P (that sample) | **Yes** (that sample; tests may be cancelled) | C: check sample (clot, bubbles), probe, air purge. E: pressure sensor PCB |
| 43-222-000013 | c303 | Reagent disk position | Y | No | E: rotor adjustment, sensors, belt, motor |
| 44-300-000083/84 | e402 | Tip & cup gripper abnormal descent | Y | No | C→E: clean gripper finger and sensors (possibly). E: carrier adjustment, PCBs |
| 44-111 | e402 | Sample transfer unit | Y | No | E: sensor M33-L4, motor, PCBs |
| 44-184-000001 | e402 | Reagent probe pressure | Y/P | Yes | C: air purge, check leaks, bubbles, water tap. E: probe, seal, sensor, PCBs |
| 44-310 | e402 | Pre-wash/DU gripper | Y | No | C→E: clean finger and sensors. E: assembly, PCBs |
| 44-112-000001 | e402 | Reagent jacket temperature | Y (5-hour reboot wait) | **Yes** (reagent integrity) | C: air filter, breaker reboot. E: fan, peltier, jacket |
| 44-003-000057 | e402 | Reservoir: no LLD at CleanCell | Y | No | C: CleanCell bottle, clean sipper, Reagent Flow Prime. E: reservoir adjustment, LLD PCB, nozzle |
| 41-737 | e402 | Reagent registration: no parameter | P | No | C/E: check lot download on cobas link (may take hours), reconnect |
| 44-101-000003 | e402 | Rack barcode reading error | P | No (risk of sample ID mix-up) | C: replace damaged rack, Barcode init., clean reader window (sharp edges) |
| 44-345-000001 | e402 | Abnormal low signal (MC < 400) | P | **Yes** | E mostly: pinch tube, sipper, MC, PMT. C: check the correct system reagent |
| 44-001-000029 | e402 | Microbeads mixer | Y | No | E: paddle, sensor, adjustment, PCBs |

Notes on the table:
- "Stop?" and "Results?" are my inferences from the alarm descriptions; the TS doc does not label them.
- The TS doc is an internal Roche/field-service document. It is not customer-facing, and personas should not quote its part numbers.

## 7. Realism cues from the AU SSU call

- The caller opens with their hospital and site. They are calling back after an earlier call dropped mid-conversation, and an engineer had been on the line.
- The caller's problem is "barcode reading issues". It has been going on for more than a week and is intermittent ("only some of them"). Tubes come from several wards and label printers, which rules out a single printer. It affects both instruments.
- The caller wants an engineer "next week" and asks for a call before the visit.
- The agent's flow:
  1. Asks how far the earlier call got.
  2. Asks for serial numbers, which the caller reads digit by digit with phonetics ("d for debit", "e for x"); the agent confirms "that's the SSU".
  3. Looks up history ("opened on the 6th of August, 3 days ago").
  4. Takes name and phone number, plus a second number.
  5. Probes whether the fault is intermittent and how widespread.
  6. Gives a hypothesis ("maybe a camera issue").
  7. Commits: "log a job", "someone hopefully Monday", "leave it with me".
- Speech is noisy: fillers, repetition, misheard names (the caller's name is given as "lady"/"Lily"/"Anna"), cross-talk, and an ASR mis-transcription of "barcode reader" as "back of reading".
- What the agent did not do: give a case number, ask how many samples are affected or whether manual entry is available, or offer a remote session. A scorer could flag each of these.
