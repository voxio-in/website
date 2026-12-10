# Operations: running the Founding Cohort

Prices below are *not* filled in where I haven't checked a public page. Each one is an open question that gets a real number from the vendor's pricing page or invoice, and then the CFO re-runs. `numbers.json` is unchanged.

## The daily/weekly cycle (★ = the customer sees it)
1. Check overnight sessions: errors, silent turns, transcription failures (dashboard logs).
2. ★ Trainees run sessions in the browser at any hour (the live system has to be up 24/7 in exam weeks).
3. ★ Answer sim-lead questions within 4 working hours (email/WhatsApp).
4. Write or adjust scenarios to the rubric → ★ faculty approve.
5. Weekly: ★ cohort dashboard and outcome numbers; review 10 random transcripts for clinical accuracy.
6. Weekly: check AI spend against the CFO's $2.70/trainee-month estimate.

## Suppliers (variable costs and stack)
| input | options (pricing page) | note |
|---|---|---|
| LLM | AWS Bedrock (Claude Haiku, already in use): aws.amazon.com/bedrock/pricing · Anthropic API | needs a region in Singapore (ap-southeast-1) for the data-residency claim; **confirm which models run in that region** |
| Speech-to-text | the current provider in the pipeline · Deepgram · Soniox (deepgram.com/pricing, soniox.com/pricing) | test Singlish, Indian English and Japanese accuracy before the pilot |
| Text-to-speech / voice | the current provider · ElevenLabs · Cartesia (pricing pages) | the per-minute cost is the line to watch for the CFO |
| Realtime/WebRTC | the current setup (LiveKit-based) · LiveKit Cloud (livekit.io/pricing) | — |
| Database | Neon (neon.tech/pricing). **Note: Neon is in ap-southeast-1, which matches the Singapore claim** | where recordings are stored still needs confirming (S3 in Singapore?) |
| Clinical reviewer | a freelance nurse or doctor educator, by quote | $700/month estimate in the CFO |

## People (bootstrapped)
| role | who | pilot month | at plan (~1,200 trainees) |
|---|---|---|---|
| Founder: sales, pilots, sim-lead calls | founder | full time | full time |
| Engineer: pipeline, reliability, on-call in exam weeks | founder/co-founder | full time | full time + on-call |
| Scenario writer + clinical reviewer | contractor | ~10 h/week | ~20 h/week |
| Support | founder | ad hoc | part-time hire (when >5 institutions) |
Wages are a CFO estimate ($3,000/month draw). Employer costs (CPF in SG, PF/ESI in India) go to an accountant.

## Routines
**A. Pilot kick-off (week 0–1):** 1 sign the data agreement and send the IT pack · 2 get the rubric and 3 sample cases · 3 draft 5 scenarios in 3 working days · 4 faculty approve (target <1 hour of their time) · 5 accent check with 5 staff on their own laptops · 6 fix anything under 90% understood · 7 open to the cohort.
**B. A session (automatic):** trainee opens the link → mic check → scenario → debrief → score saved → appears on the dashboard.
**C. Complaint/incident:** reply within 4 h · pull the session log · say what happened in plain words · fix, or refund the session under the guarantee · log it in the risk register.
**D. Week-4 report:** pre/post scores, student ratings next to the actors, usage, 3 transcript excerpts (anonymised) → call with the sim lead → formal quote.
**E. Exam-week readiness:** freeze deploys 48 h before an OSCE · load-test at 2× cohort size · named on-call person.

## Tools
Already built: Voxio dashboard, logs, Neon. Add: invoicing and payments (Stripe or Razorpay; bank transfer is normal for institutions), bookkeeping (Zoho Books / Xero), a shared inbox, uptime monitoring (e.g. Better Stack / UptimeRobot free tier). Check each one's published pricing.

## Licences, data and insurance (confirm each with the authority or a professional; not legal advice)
- Company registration and GST: ACRA https://www.acra.gov.sg (SG entity helps SG public procurement) · IRAS GST https://www.iras.gov.sg · India: MCA / GST portal if invoicing from India.
- **PDPA (Singapore):** https://www.pdpc.gov.sg: a data protection officer, consent from trainees for recordings, retention policy, breach notification. Japan APPI and India DPDP Act 2023 for those markets.
- Public-sector selling: GeBIZ vendor registration https://www.gebiz.gov.sg; government security expectations (IM8) may apply. Ask the buyer.
- Hospital/university security questionnaires: be ready with SOC 2-style answers (no certificate yet; say so honestly).
- Insurance: professional indemnity + cyber liability (quote from a broker).

## Risk register
| risk | likelihood | impact | plan |
|---|---|---|---|
| Voice fails on accents/laptop mics in a pilot | high | high | week-1 accent check; fall back to push-to-talk (already built: "hold to talk") |
| Outage during an OSCE week | med | high | deploy freeze, on-call, status page |
| AI gives clinically wrong feedback | med | high | rubric-bound debrief, weekly transcript review, faculty approval |
| IT/ethics blocks recordings | high | high | the record-off switch; data kept in Singapore; DPA template |
| Pilots don't convert (budget cycle) | high | high | quote timed to the budget; a small paid tier |
| LLM/TTS price rise | med | med | swap providers (the pipeline supports several) |
| Founder is the single point of failure | high | high | written runbooks; contractor backup |
| Competitor copies (SimConverse, Retell template) | med | med | speed on SG references, accent quality |
| Guarantee claims above 5% | low | med | only guarantee after the accent check passes |
| Data-residency claim untrue for some provider | med | high | **audit every sub-processor's region before stating it** |
