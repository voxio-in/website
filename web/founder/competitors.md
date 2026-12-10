# Competitors: Voxio (roleplay simulation for professional training)

Researched 2026-12-08 from public web search results only. Vendor homepages for SimConverse and Mursion were not fetched, so their taglines are not copied. Most voice-platform prices come from vendor blogs and third-party roundups, which are biased. Check them before quoting.

## 1. The table (most direct first)

| name | type | price of comparable item | source |
| --- | --- | --- | --- |
| SimConverse | Direct: AI patients for healthcare communication | Not published. A study estimated £33.48 per student, against £61.75 for actor-based training | [JMIR Formative 2025](https://formative.jmir.org/2025/1/e71667) |
| MedSimAI (Yale/Cornell) | Direct: academic AI standardized patient | No price (research pilot, 226 students) | [arXiv](https://arxiv.org/html/2503.05793v2) |
| Dartmouth AI Patient Actor | Direct, free | Free for non-profit educators | [Geisel](https://geiselmed.dartmouth.edu/thesen/patient-actor-app/) |
| Votee AI | Direct, regional (HK; seeking a Singapore MOU) | Not published | [THE](https://www.timeshighereducation.com/news/can-ai-patients-improve-medical-training) |
| UbiSim | Direct-adjacent: nursing VR | Custom quote, implementation billed separately | [pricing](https://www.ubisimvr.com/pricing) |
| FAAC MILO, Axon VR, VirTra | Direct: police de-escalation simulators | Not published (contact sales) | [FAAC](https://www.faac.com/milo/solutions/de-escalation-training/), [Axon](https://www.policemag.com/news/axon-launches-virtual-reality-simulator-training), [VirTra](https://www.virtra.com/pricing/) |
| Second Nature | Direct-adjacent: corporate AI roleplay | Quote only. About $50 per user per month, with a G2-reported minimum average deal of about $20K | [Teachfloor](https://www.teachfloor.com/blog/second-nature-review), [G2](https://www.g2.com/products/second-nature-ai/pricing) |
| Mursion | Direct-adjacent: avatar simulation | Not published | [G2](https://www.g2.com/products/mursion/reviews) |
| Retell, Vapi, Bland, Synthflow | Indirect: voice agent platforms | About $0.05–$0.31 per minute | [Retell blog](https://www.retellai.com/learn/voice-ai-platform-pricing-compared-what-you-are-actually-paying-for), [JustCall](https://justcall.io/blog/vapi-vs-retell-vs-bland-vs-justcall.html), [Morph](https://www.morphllm.com/comparisons/vapi-vs-retell-vs-bland-vs-synthflow) |
| Bolna, Ringg (India) | Indirect | ₹5.52–₹6 per minute | [Bolna](https://www.bolna.ai/pricing), [Ringg](https://ringg.ai/pricing) |
| Command AI, Pendo, Tandem | Indirect: in-app copilots | $249 per month (unverified) up to a median of about $47K a year | [Software Advice](https://www.softwareadvice.com/digital-adoption-platform/commandbar-profile/), [Userpilot](https://userpilot.com/blog/pendo-pricing/) |
| Human standardized patients | Substitute | $19–$30 per SP hour (Columbia: $30 with a 4-hour minimum) | [Columbia](https://www.vagelos.columbia.edu/about-us/explore-vp-s/campus-resources-and-facilities/simulation-center/standardized-patients-sp), [DMU](https://dmu.edu/simulation-center/spal/standardized-patient) |
| Peer roleplay / ChatGPT | Substitute | Free to about $20 per month | [medRxiv](https://www.medrxiv.org/content/10.1101/2025.03.12.25323842.full.pdf) |

The full rows are in `competitors.csv`.

## 2. Price range (comparable item: one learner's AI roleplay practice)
Only a few vendors publish a price. Most training-sim vendors quote only.
- **Lowest:** free (Dartmouth AI Patient Actor, for non-profits).
- **Median of the known points:** about £33 (roughly US$42) per student per course (SimConverse study estimate).
- **Highest:** about $50 per user per month for Second Nature, or $600 per user per year at full use.
- **Human benchmark:** £61.75 per student (same study), or $19–$30 per SP hour.
- **Raw voice cost:** $0.05–$0.31 per minute, so a 15-minute session costs about $1–$5 in platform fees.

## 3. Positioning map (axes: realism/voice depth × fit to clinical/public-sector training)

```
                     built for clinical / public-sector training
                                   ^
     Human SPs (high realism, $$$) |  SimConverse, MedSimAI, Votee
     MILO / VirTra / Axon (VR, $$$)|  Dartmouth (free, text-ish)
                                   |      [GAP: voice-first, Asia, cohort-priced]
 text / low realism <--------------+--------------> live voice, high realism
     ChatGPT / peer roleplay       |  Second Nature, Mursion (corporate)
                                   |  Retell, Vapi, Bland, Synthflow, Bolna, Ringg
                                   |  (raw voice, no training layer)
                                   v
                          generic / build-it-yourself
```

## 4. Complaints (ranked). Evidence is thin, so treat as signals
1. **Voice recognition problems.** Second Nature: 8 G2 reviews ([G2 compare](https://g2.com/compare/second-nature-ai)).
2. **Bugs.** Second Nature: 6 G2 reviews ([G2 compare](https://g2.com/compare/second-nature-ai)).
3. **AI is less satisfying than a human actor.** Students rated the AI arm 8.09 against 9.21 for actors ([JMIR](https://formative.jmir.org/2025/1/e71667)). This is study data, not reviews.
4. **Reporting across cohorts needs an export.** One G2 reviewer ([G2](https://www.g2.com/products/second-nature-ai/reviews)). Thin: under three reviews.
5. **Opaque, quote-only pricing with a high floor** (about a $20K minimum deal). This is a pattern across Second Nature, UbiSim, MILO, VirTra and Pendo, not a review theme.
6. **Human SPs cost a lot and are hard to schedule** ([arXiv MedSimAI](https://arxiv.org/html/2503.05793v2)). Mursion has only 2 reviews, so no complaint data.

## 5. The gap
No vendor found sells a **voice-first AI patient or member of the public that holds up on real phone and poor-quality audio, built for Singapore, Japan or India**, with transparent per-cohort pricing and done-for-you scenarios. Healthcare AI-patient vendors are Western or Australian (SimConverse, MedSimAI) or Hong Kong-based (Votee), and Votee is only now approaching Singapore. Police simulators are expensive VR hardware. Corporate roleplay (Second Nature) is priced per seat with a high floor and drew voice-recognition complaints. Voice platforms are cheap per minute but have no training layer: no scenarios, rubrics, debriefs or cohort reports. NUS Medicine still relies on human SPs. Voxio's own voice stack plus its scenario library could fill this gap. It needs the case studies the board asked for, because the AI-versus-actor satisfaction gap is the objection buyers will raise.

## 6. The threat
- **SimConverse** is fastest. It already sells AI patients to nursing and medical schools and offers free curriculum build-out ([reseller page](https://healthysimulation.com/simconverse)). Entering Singapore takes it only a sales hire.
- **Votee AI** is pursuing a Singapore national AI programme MOU ([THE](https://www.timeshighereducation.com/news/can-ai-patients-improve-medical-training)).
- **Retell, Vapi and Bolna** could ship a "training roleplay" template in weeks. An integrator could also wrap them for a ministry tender.
- **Free academic tools** (Dartmouth, MedSimAI) push the price that schools will accept down towards zero.
