# CFO note (read first)

**Every input is an estimate**: there are no real Voxio cost or revenue figures yet (see `cfo-sources.md`). Replace them with real invoices, especially the per-minute AI cost and what the team takes home, then re-run. This is not financial or tax advice; an accountant should check the structure, payroll and GST before money moves. Revenue is before tax (Singapore GST is 9% on top where it applies).

- **The margin:** each trainee-month ($30/term ÷ 4 = $7.50) leaves **$4.19 (56%)** after AI, hosting, fees and the guarantee reserve. At the plan of 40 trainee-months a day (~1,200 active trainees, e.g. 12 cohorts of 100), the profit margin is only **6%**.
- **Break-even: ~1,080 active trainees** (36 a day). That is roughly 10–11 medical/nursing cohorts of 100 paying at the same time.
- **The line to watch: the ramp.** The panel's paid-buy rate is 0%: even the improved offer only won free pilots. With paid customers starting in month 3, year 1 loses **$41,681**, and **$49,011 of cash** is needed before it pays for itself. That is more than a small bootstrapped budget unless the team's pay is covered elsewhere.
- **Three ways to improve:**
  1. **Price $10/trainee-month (= $40/term, still inside the panel's $8–60 range):** margin 6% → **29%**, break-even 36 → **23/day**, cash needed $49K → **$41.8K**.
  2. **Sell bigger cohorts (volume ×1.5):** margin at plan **23%**, cash needed **$42.9K**.
  3. **Cut AI cost per minute** (shorter debrief, cheaper TTS): every $0.70 cut lifts contribution to $4.89 and lowers break-even to ~31/day *(arithmetic from inputs, not a tool run)*.
- **Board money conditions:** not met. Price on outcome ✔ ($30–40/term per trainee, not per minute); cost per customer and route to the first 100: **unknown**; the guarantee is affordable only at the 5% reserve assumed here, so check it against real pilot results.

---

# Unit economics: Voxio roleplay simulator (Programme tier). ESTIMATES: see cfo-sources.md

Every number below comes from the input file. Nothing is looked up or guessed.

## One trainee-month (USD 30/term ÷ 4 months)

| line | per trainee-month (USD 30/term ÷ 4 months) |
| --- | ---: |
| Price | $7.50 |
| Speech-to-text + LLM + TTS (~22 min/trainee-month at ~$0.10/min, estimate) | -$2.20 |
| GPU/avatar + hosting share (estimate) | -$0.50 |
| Payment/bank fees ~3% (estimate) | -$0.23 |
| Guarantee/refund reserve 5% (estimate) | -$0.38 |
| **Contribution** (what each trainee-month (USD 30/term ÷ 4 months) leaves to pay the fixed costs) | **$4.19** (56%) |

## The margin that matters

Fixed costs: $4,500 a month (Founder/team draw (estimate, bootstrapped) $3,000, Base cloud, Neon, telephony numbers, tools (estimate) $800, Scenario authoring & clinical review contractor (estimate) $700).

- **Break-even: 36 trainee-month (USD 30/term ÷ 4 months)s a day.** Below that you lose money every month.
- **Profit margin at your plan** (40 a day): **6%** of every sale, after every cost.

## Year 1, month by month

| month | trainee-month (USD 30/term ÷ 4 months)s a day | revenue | profit | cumulative (after $7,330 startup) |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 0 | $0 | -$4,500 | -$11,830 |
| 2 | 0 | $0 | -$4,500 | -$16,330 |
| 3 | 1 | $158 | -$4,412 | -$20,742 |
| 4 | 1 | $292 | -$4,337 | -$25,079 |
| 5 | 2 | $450 | -$4,249 | -$29,327 |
| 6 | 4 | $900 | -$3,997 | -$33,324 |
| 7 | 7 | $1,508 | -$3,658 | -$36,982 |
| 8 | 10 | $2,250 | -$3,243 | -$40,225 |
| 9 | 13 | $2,992 | -$2,828 | -$43,053 |
| 10 | 17 | $3,758 | -$2,401 | -$45,454 |
| 11 | 20 | $4,500 | -$1,986 | -$47,440 |
| 12 | 23 | $5,242 | -$1,571 | -$49,011 |

- **Year 1 operating profit: -$41,681** on $22,050 of revenue.
- After the $7,330 startup spend: -$49,011.
- Startup money earned back: not within year 1.
- Cash you need before it pays for itself: **$49,011**.

## What if

| scenario | margin at plan | break-even a day | year 1 profit |
| --- | ---: | ---: | ---: |
| Base plan | 6% | 36 | -$41,681 |
| Price -10% | -5% | 44 | -$43,886 |
| Volume -20% | -7% | 36 | -$44,145 |
| Unit costs +15% | -1% | 41 | -$43,141 |

## Red flags

- Year 1 loses money on operations (-$41,681).
- The startup spend is not earned back within year 1.
