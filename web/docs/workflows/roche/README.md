# Roche call simulator: 9 hand-written caller workflows

AI = lab customer calling Roche technical support about a cobas pure. Trainee = the support agent, who answers first (the workflow starts at `input1`). After the call, the `feedback` node scores the trainee on the Roche Call Simulation Scoring Framework.

## Layout

- `S<n>_<market>_<code>/caller.md`: the caller's prompt, hand-written for that person and case. It covers who they are, what they see, what they reveal and when, what happens for each step, how they talk, easy/medium/hard behaviour, the stress start, mood rules, hard limits, speaking rules, ending, frame and output.
- `S<n>_<market>_<code>/scorer.md`: that call's scorer. It gives the scenario facts, the approved steps for the code, what good looks like, the traps and compliance breaches for this call, the common anchors, and the framework rules and output.
- `roche_S<n>_….json`: the workflow, built from the two `.md` files by `pack.mjs`. The packer copies the text as-is and adds no content. After editing a `.md`, run `node docs/workflows/roche/pack.mjs`.
- `gpu-run.mjs`: runs a scenario as a full chat call on `gpu.agent.voxio.in` (inline workflow, no stored flow needed), with an LLM trainee, and prints the transcript and the scorer output. Runs are saved in `runs/`.
  `node --env-file=.env docs/workflows/roche/gpu-run.mjs S7_thailand_43-205 frustrated hard expert`
  The trainee is one of three:
  - `expert`: given the approved steps;
  - `good`: competent, but not given the troubleshooting document;
  - `sloppy`.

## The 9 scenarios

| # | Market | Type | Code (module) | Caller | Expected outcome |
|---|---|---|---|---|---|
| S1 | NZ | Error code | 44-101-000003 Rack Barcode Reading Error (e 402) | Jess Murray, technician, community lab, Whanganui | Resolved: damaged rack retired |
| S2 | NZ | QC out of range | 43-389 ISE Noise Error (c 303) | Mere Tamihana, senior scientist, hospital lab, Auckland | Resolved by reagent exchange and sipper cleaning; released potassiums flagged for the lab |
| S3 | NZ | Downtime | 41-203 Under RAID Repair (SSU) | Tom Fielding, on-call scientist, rural hospital, Taumarunui | Escalated: wait, never restart, escalate if the repair stalls |
| S4 | India | Error code | 42-306-002300 Rack Rotor (SSU) | Rahul Deshmukh, senior technician, chain lab, Mumbai | Resolved for now (reset and clean the line); engineer for the recurrence |
| S5 | India | QC out of range | 44-345-000001 Abnormal Low Signal (e 402) | Dr Anjali Mehra, lab in-charge, Delhi | Escalated to an engineer; recalibration is a trap |
| S6 | India | Downtime | 43-029 Water Level Decrease (c 303) | Karthik Subramanian, senior technician, Chennai | Escalated: low water pressure, then engineer if it persists |
| S7 | Thailand | Error code | 43-205 Sample Pipetter (c 303) | Khun Pim Saelee, MT, Bangkok | Escalated: bent probe, after the cleaning steps |
| S8 | Thailand | QC out of range | 43-042 Abnormal Cell Blank (c 303) | Khun Nat Wongsa, MT, Chiang Mai | Escalated to an engineer after the cell-cleaner check |
| S9 | Thailand | Downtime | 43-200 System Error (c 303) | Khun Kanya Phromma, night MT, Phuket | Escalated: already restarted once, so engineer |

## Session settings

Pass these in the `user_input` object, or set them as workflow variables.
- `stress_level`: `calm`, `frustrated` (default) or `escalating`. This is the starting mood only. After that, the mood moves on what the trainee does, never on accent or grammar.
- `difficulty`: `easy`, `medium` (default) or `hard`. Each scenario has its own version: a misread code, a wrong first answer, or facts held back.
- `score_weights` and `pass_mark` (default 70) are variables, as Roche requires.

## Outputs

- Caller: `speak`, `mood`, `frame`, `end_diagnosis`.
- Scorer, all as flat fields: `feedback`, `score`, `total`, `passed`, `compliance_serial_and_case`, `compliance_official_steps`, `compliance_reason`, six `skill_*` fields, `outcome`. Nested dict outputs came back empty from gpt-oss-120b on Groq.

## Tested on gpu.agent.voxio.in (2026-11-15)

- 22 full calls across the 9 scenarios and all stress and difficulty levels:
  - **expert trainee:** all 9 scenarios, all PASS (71–94), including hard re-runs of S3, S4 and S9 after fixes;
  - **sloppy trainee:** 3 runs, FAIL on both compliance checks (20);
  - **trainee without the document:** fails compliance check 2 for invented steps, such as "Cleaning of the ISE Pipe" or an Air Purge, which the scorer catches with a quote.
- Fixed along the way:
  - Caller node `summariser: false`. The engine default is true, which compacted the call history so the scorer missed the opening turns. **Your AU caller files have the same issue.**
  - Callers doing a better fix than they were told, revealing several facts at once, claiming past actions not in their case, and ending the call before the agent closed.
  - Scorer leniency on over-promised engineer times, and treating questions as compliance breaches.
  - Hard-mode misreads: callers blamed the agent ("I said it earlier") or kept the wrong number after a correct read-back. They now own the mistake and give the true number on any read-back.
  - S9 hard: the caller now mentions her earlier restart when told to restart, instead of silently restarting again.
  - Scorer "Better line" suggestions must follow the same rules (no arrival times, no unapproved steps).
- Still seen:
  - At hard difficulty, gemini-3.1-flash-lite occasionally volunteers a hidden fact (S1 rack 14, S7 bent tip) despite the rules. A stronger caller model (for example gemini-3-flash) should hold better but is slower.
  - Caller latency is about 3.5–4.2 s median per turn (gemini-3.1-flash-lite via OpenRouter), against Roche's 1.5 s target. The closing turn takes 7–10 s because the scorer runs then.
  - Scorer evidence is sometimes loose, such as a quote that doesn't quite fit a skill. The pass/fail calls were right in every run read. Calibrate against human-scored calls.

## Assumptions needing Roche confirmation

- What counts as "case opened".
- The customer-level vs engineer-only split (43-389 electrode or sipper, 43-042 cells, bath and lamp, 44-101 reader window, 44-345 system-reagent check).
- No QC procedure exists in the document.
- Whether Thai callers would call the hub in English.
- Native-speaker review of all personas (BR-09).
- Names, labs and hospitals are fictional.
