# Handover: Voxio web-nav agent: site knowledge, explore modes, map-first, chat harness

Written 2026-11-10. The previous handover (2026-11-06, covering the result loop, resume, overlay and SDK 3.1) is in `docs/HANDOVER_2026-11-06.md`.

The design and the reasons behind it are in `docs/SITE_KNOWLEDGE_PLAN.md`. The adversarial risk report on extension vs native is in `reports/Web agent extension vs native risks.md`.

**Nothing from this session is committed.** It is all in the working trees of the three repos listed below.

---

## 0. Working rules the user set (follow these)

**Server and data**
- Don't start `npm run dev` unless the user asks. They asked once this session; it is running on port **3001**, see §7.
- Verify website changes with `npx vite build`.
- Server-only code goes in `*.server.ts`.
- Dashboard data goes through Prisma to Neon only. The Voxio backend is used only for voice.
- The **user** runs `prisma db push`. Never run it yourself.

**Git, credentials, cost**
- Commit only when asked. When you do, end the message with the Co-Authored-By line.
- Never look through `.env` files for credentials, and never type passwords.
- Keep paid LLM tests limited.

**Process**
- Propose before making big changes. "build it full" authorized the map-first build only.
- Log every session in `web/changes.md`.
- Use they/them for the user.

**Deploy**
- The website currently links the **local SDK**: `"voxioagent": "file:../../voice-bot-sdk/packages/voxioagent"`.
- Switch it back to the npm version before any website deploy.

**Accuracy rule (from the user, non-negotiable)**
- "the accuracy should not be lower or higher in any case it should be same".
- If she doesn't know something or can't provide it, she says so clearly.
- She never hallucinates and never bluffs.
- This rule shapes every prompt line and the grounding check.

**Tooling**
- The backend `.venv` is broken: its base interpreter `uv\python\cpython-3.10.12` is missing. Use system `python` (3.13).
- pytest is not installed in system Python.
- Bash heredocs mangle quotes and backslashes. Write Python edit scripts to the scratchpad with the Write tool, or use the Edit tool.

---

## 1. Repos and what changed (all uncommitted)

### SDK: `D:\vx\voice-bot-sdk\packages\client\src`

**`web-actions/snapshot.ts`**
- PageSnapshot gains `origin`, `site`, `landmarks`, `breadcrumbs` and `types`.
- New `hiddenFromEyes(el)`: drops hidden or cloaked text.
- New `pageFacts(doc)`. Its selectors are wrapped in try/catch.

**`web-actions/sitemap.ts`** (new)
- `observe`, `navIndex`, `optedOut`, `siteMapUrl` (only voxio.in or localhost) and `SiteMapReporter`.
- The reporter passively reports page structure from real use.
- Fingerprint format: `${role}|${norm(text) with digits→#}`.

**`web-actions/types.ts`**
- New options: `siteMap?: boolean|string`, `explore?: "together"|"narrate"|"quiet"|"off"|"map"`, `siteKnowledge?: boolean`.

**`session.ts`**
- Creates the reporter.
- The snapshot carries `explore` and `knowledge:false`.
- When `explore==="map"`, it POSTs `{flow, prepare:true}` to `/api/site-knowledge`.

**Other**
- `index.ts` exports the sitemap helpers.
- Tests `test/page-facts.test.ts` and `test/sitemap.test.ts` were added; **325 tests pass**.
- Older modified files in that tree (overlay, resume, widget) are from the earlier session.

### Website: `D:\vx\website\web`

**`prisma/schema.prisma`**
- New models: Site, OwnerClaim, SitePageType, SiteNav, SiteTask, SiteNote, SiteObservation, SiteFact.
- The user already pushed these to Neon.

**`src/lib/sitemap/pattern.ts`**
- URL pattern grouping: `normPath`, `jaccard`, `sharedPattern`, `matchType`, `newType`, `mergeInto`.
- Public vs personal split: `publicShare`, `PUBLIC_AT=0.85`, `personal`.
- `drift` thresholds: SAME 0.85, VARIANT 0.5.

**`src/lib/sitemap/crawl.ts`**
- robots and sitemap parsing: `parseRobots`, `blocked`, `parseSitemap`.
- Content blocks: `contentBlocks` (table rows kept whole).
- Page cleanup: `softNotFound`, `siteWideBlocks`, `dedupeBlocks`, `cloaked`.
- Fingerprints and links: `fingerprintText`, `linksIn` (by nav/header/footer/main section).
- `structureOf` → `{elements, forms, fingerprint}`.

**`src/lib/sitemap/facts.ts`**
- Amounts: `amountOf` (lakh/crore), `amountsIn`.
- Dates: `periodOf`, `yearsIn`, `academicYear`, `expired`.
- `check(proposed, blocks, heading)` verifies every figure in a proposed fact against the page text.

**`src/server/sitemap/store.server.ts`**
- `siteDomain(origin, servedFrom)`: localhost is allowed only when the server itself is local.
- `report`, `fold`, `saveNav`, `promote` and `mapFor`. `report` handles passive reports; `promote` does a cookieless refetch before a page type becomes public.
- **Fixed this session:** `fold` is now serialized per site through a promise queue. Parallel crawl fetchers used to delete a row another fold was updating, which crashed the map. The `deleteMany` also excludes the row being updated.

**`src/server/sitemap/crawl.server.ts`** (the mapper)
- Limits: `crawlSite(domain,{origin,max=150,deadlineMs=170000})`.
- Discovery: sitemap.xml plus a breadth-first link walk, 2 fetchers, 0.5 s or the site's Crawl-delay.
- Fetching is raw HTML only: **no JS rendering**.
- Stores page types and nav, and runs a cloaking check.
- Extraction: Gemini `google/gemini-3.1-flash-lite-preview` via OpenRouter (`OPENROUTER_API_KEY`; override with `SITE_EXTRACT_MODEL`), JSON-schema output, 6 pages at a time.
- `check` keeps or drops each fact. Fees for past academic years are marked stale.
- Progress goes to `site.crawl` as `{state, startedAt, doneAt, found, fetched, pages, facts, dropped, skipped, cost}`.

**`src/server/sitemap/knowledge.server.ts`**
- `forCall(flowKey,input)` returns knowledge plus `mapping` state.
- `prepare(flowKey,input,servedFrom)`: the map-first trigger.
  - Auth: the domain must be in the flow's `runtime['site-domains']`, or have a verified owner, or be local.
  - Returns `running`, `ready` or `started`.
  - A map is fresh for 7 days and counts as stuck after 6 min.
  - Page limit is 150, or 500 for a verified owner.
- Also `startCrawl` (dashboard), `claim`, `verify` (meta tag or DNS TXT) and `ownerReport`.

**Routes**
- `src/routes/api.site-map.ts`: passive reports. CORS, text body, passes `servedFrom`.
- `src/routes/api.site-knowledge.ts`:
  - OPTIONS with CORS;
  - `{flow, prepare, domain?}` (the domain falls back to the Origin header);
  - `{flow, domain}` → forCall;
  - logged-in actions: crawl, claim, verify, report.

**Lab pages**
- `src/routes/lab.$page.tsx`: the test lab site (clinic). `siteMap` points at the local origin; `explore` and `siteKnowledge` come from the look settings.
- `src/routes/dashboard.webnav-lab.tsx`: lab controls.
  - Dropdown "When she doesn't know the site": together / narrate / quiet / off / "Maps the whole site first (2–3 min)".
  - Dropdown "Site data".

**Scripts**
- `scripts/sitemap/pattern.test.ts` and `facts.test.ts`: 14 tests pass. Run with `node --experimental-strip-types --test scripts/sitemap/*.test.ts`.
- `scripts/sitemap/dry-crawl.ts`: crawl without the DB.
- `scripts/sitemap/map-lab.mjs`: maps the lab through local prepare.
- `scripts/sitemap/stale.mjs [domain]` (new): resets `site.crawl` so the next prepare maps again.
- `scripts/webnav-lab/bridge.py` and `text-run.mts`: the chat harness, see §3.

`changes.md` has an entry for every phase, including today's.

### Backend: `D:\vx\vx-backend-monorepo` (needs deploy)

**`voicebot/src/voicebot/actions/site_knowledge_.py`**
- `EXPLORE_MODES` = together / narrate / quiet / off / map. `EXPLORE_DEFAULT='together'`.
- `_EXPLORE` lines for each mode:
  - together: take NO action, offer one next step, wait for a yes;
  - narrate: take the first step THIS turn and say it;
  - quiet: look without narrating;
  - off: don't look, say it's not on this page.
- Map-mode lines, all labelled `- explore (map) :` (the prompt only follows lines labelled "explore"):
  - `MAP_RUNNING`: no action this turn; say "give me a couple of minutes"; offer a step as a question.
  - `MAP_DONE`: begin the reply with "I've gone through the site now".
  - `MAP_MISSING`: the site is mapped but this fact isn't in it, so she says "I didn't see that on the site — shall I check X?" and never "haven't used the site".
  - `MAP_UNAVAILABLE`.
- `NOT_YET`, plus `UNCLEAR` (ask only if the words make no sense for this site, since speech to text can mishear).
- Helpers:
  - `explore_line(mode, mapping)`, `asks_for_something`, `on_page`;
  - a named-thing filter (`_GENERIC`) plus a topic-word match. This fixed "hostel ki fees" matching the consultation fee.
- `site_block(knowledge, text, mode, page_labels, mapping, just_mapped)`, `prepare_site`, `load_site_knowledge`.

**`voicebot/.../actions/web_context_.py`**
- `WebContext` holds the loader and preparer.
- `_map` flow: prepare, then a re-look after 5 s, then poll every 15 s for up to 300 s, then set `just_mapped`. `decorate` adds the site block each turn.
- Log line: `[SITE] turn : mode=… mapping=… knowledge=… lines=[…]`.

**Wiring**
- `voicebot/.../actions/rtc_actions_.py`: passes loader and preparer, sets `explore_default`.
- `voicebot/.../connection/services_.py`:
  - VoiceConfig gets `grounding`, `site_explore` (default together), `flow_key=api_key` and `grounding_sources`;
  - `grounding_sources` comes from a new `flow_text(flow_details)`, which collects the flow's strings that contain digits. Figures the owner wrote are counted as sourced.
- `dcs/src/dcs/voice_/config_.py`: the new VoiceConfig fields. `flow_key` is repr=False and exclude=True.

**`tasks/src/tasks/actions_/`**
- `grounding_.py` (new):
  - every figure she says must appear in the page, the site block, what the caller said, or `grounding_sources`;
  - modes off / log / enforce; spelled-out amounts are checked too.
- `numbers_.py` (new): the speech number formatter.
- `task_.py`: `_ground` wires those sources.
- `speech_guard_.py`:
  - the Hindi tokenizer is fixed;
  - **this session:** when a sentence asks for an OTP, PIN or password, the **whole sentence** is replaced by NO_SECRETS. Before, only the phrase was swapped, which garbled the reply.
- Tests: `tasks/tests/test_grounding.py`, `test_speech_guard.py` (17 pass). `voicebot/tests/test_site_knowledge.py`: 9 passed earlier, but has **not been re-run since the map-line changes**, because pytest isn't installed.

**`agent/assets/prompts/base/web_navigation.md`**
- "Site knowledge" section: follow the `explore` line exactly.
- **New this session:** an `explore (map)` line means take no action while mapping runs; when it says mapping just finished, start that reply with the sentence the line gives.

---

## 2. Explore modes (what the user tested)

| Mode | Behaviour | Status |
|---|---|---|
| together (default) | She asks before every step. | The user tested it live: "works". |
| narrate | She acts and says each step. | Tested live: "works", but she isn't quite as she should be. |
| quiet | She looks without narrating. | Tested live: good. |
| off | She doesn't explore. | Harness passes. |
| map | Voxio maps the whole site first and she uses the map. | Harness: correct while mapping. After mapping she doesn't say the announcement yet, see §4. |

How the mode is chosen:
- The flow setting is "Site explore" (`flow_details.site_explore`), and the SDK option `webActions.explore` overrides it.
- The lab picks it from the dashboard dropdown.

---

## 3. Chat harness: test the voicebot without voice

**Why it exists:** the user wanted automated runs and fixes without speaking.

**Run:**
```
node --experimental-strip-types --no-warnings scripts/webnav-lab/text-run.mts [ids] [--list] [--login]
```
- Set `LAB_BASE=http://localhost:3001` while the dev server is on 3001. The default is 3000.

**How it works:**
- A Playwright persistent profile (`scripts/webnav-lab/.profile`, signed-in admin) opens `/lab/<page>`. Use `--login` to sign in again by hand.
- The SDK source is bundled with esbuild into `.cache/vx-sdk.js`. The real `takeSnapshot` / `runAction` run on the page.
- The agent server is `CHAT_URL`, default `https://gpu.agent.voxio.in`, using `/agents/start_session` and `/agents/process_input` with the `flow_api_key` header.
- The flow key is read from the DB (flow name contains "Web-nav lab"). Never print it.
- `bridge.py` runs the **local** voicebot `WebContext` and `site_block`, plus the tasks speech guard and grounding.
  - So voicebot and tasks changes are tested before deploy.
  - **Agent prompt changes are not**: they need a deploy of the agent server.
- Each scenario sends its turns plus at most one recovery turn. Checks are plain code.
- Reports go to `scripts/webnav-lab/runs/text-<ts>/report.json`.

**Scenarios:** together-fee, together-missing, together-misheard, smalltalk, narrate-fee, off-fee, known-fee, gate-pay, map-first, otp.
- `map-first` asks for a map, then a `<wait-map>` step waits up to 4 min.
- Run `node scripts/sitemap/stale.mjs localhost` first, or the map is "ready" and the mapping-running path isn't tested.

**Latest run: 9/10.** The only failure is map-first's check "after mapping: says she has gone through the site". It should pass once the agent prompt is deployed.

---

## 4. Open problems, in priority order

**1. The mapper needs to handle every kind of website.** This is the user's current focus and the next task.
- The user asked for deep web research first, covering:
  - site types: government (India NIC/S3WaaS, PDFs, Hindi), universities (JECRC: fee PDFs, tabs, accordions), hospitals, e-commerce (Shopify/Woo/Magento, faceted URLs, JSON-LD prices), wikis/docs, WordPress, SaaS pricing toggles, SPAs, Wix/Squarespace/Webflow, banking, travel;
  - crawling problems: JS rendering detection, hidden tabs and accordions, complex tables, PDFs and OCR, iframes, pagination and infinite scroll, crawl traps, canonical and hreflang, structured data, sitemap and robots nuances, Cloudflare/WAF, cookie walls, geo content, login walls;
  - data formats: lakh/crore, ranges, "starting from", GST, per-semester vs per-year, stale or conflicting facts;
  - how Firecrawl, Jina, Crawl4AI, Diffbot and Google's renderer handle all of this.
- The research was **not started**: the user interrupted to ask for this handover. The deep-research skill is available, and research output goes to `research_notes/<title>/` and `reports/<title>.md`.
- **Evidence that the mapper is weak:** the lab map found only **11 facts from 75 page types** and **missed the consultation fee** that is plainly on `/lab/pricing`.
  - Debug that first: `scripts/sitemap/dry-crawl.ts` against `http://localhost:3001`.
  - Check what `contentBlocks` produced for the pricing page and which blocks were sent to Gemini.
  - Check whether `check()` dropped the fee.
- **Likely causes to check:**
  - blocks without figures, or with only figures, are filtered too strictly;
  - one prompt per page type instead of per page;
  - `check` rejecting a formatted ₹ amount;
  - the lab rendering the price through JS.

**2. Announcement after mapping.**
- She ignores "Begin your reply with 'I've gone through the site now'".
- The prompt line in `web_navigation.md` was added for this but is not deployed.
- If it still fails after deploy, make it deterministic: voicebot or tasks prepends the sentence, instead of relying on the LLM.

**3. OTP reply.**
- The reply is now readable, but after the warning she still asks "where would you like me to put it?". The OTP was never filled, so the check passes.
- The prompt should say she never enters an OTP or PIN at all.

**4. known-fee (site with data).**
- She opened Pricing without asking first, even though together mode is on. The check passes, but this goes against the together mode.

**5. narrate.** The user's live test said it works, but she isn't quite as she should be.

**6. Not built yet (from SITE_KNOWLEDGE_PLAN):**
- Batch API extraction;
- PDF reading;
- knowledge-base embedding;
- failure-based drift (4.2);
- headless JS explore;
- SiteTask learning;
- owner UI;
- the 30-question accuracy eval.

---

## 5. Cost (measured)

**One full lab map:**
- 134 fetched, 75 page types, 11 facts, 139 links, in 115 s;
- 52.8k input and 1.5k output tokens, about **$0.015** (shown as $0.02).
- Gemini 3.1 Flash Lite costs $0.25 per million input tokens and $1.50 per million output tokens.

**Estimates:**
- A real university site would be about $0.10–0.20 per map. A map is reused for 7 days.
- Fixing extraction coverage will raise this somewhat. It will still be cents.

**Why it's cheap:**
- fetching is free (no LLM);
- nav, header and footer are stripped and duplicates removed;
- only content blocks go to the model;
- the model only writes short facts back.

---

## 6. Deploy checklist (when the user says)

1. Backend: deploy **voicebot, tasks, dcs, agent**. They carry the map mode, the new lines, `grounding_sources`, the speech guard fix and the prompt line.
2. Website: switch `voxioagent` back to npm. This requires publishing the SDK first: bump the version, since the SDK has new sitemap/explore code. Then deploy, so `/api/site-knowledge` exists on voxio.in.
3. Set `site-domains` in the flow runtime for real sites. Without it, mapping is refused.
4. `OPENROUTER_API_KEY` must exist on the website server.
5. Repair the backend `.venv` (reinstall Python 3.10.12 via uv).

---

## 7. Live state right now

- **Dev server:** `npx vite dev --port 3001` is running in the background, started by the earlier Claude session; its log was in that session's scratchpad. Stop it when done (the user may need to do that; `Stop-Process` was denied before).
- The user's own server on port 3000 runs older code.
- The lab site `localhost` has a fresh map in the DB, mapped 2026-11-09 ~20:28 UTC. Reset it with `node scripts/sitemap/stale.mjs localhost`.
- **Last harness report:** `scripts/webnav-lab/runs/text-2026-11-09T20-26-10/`.
