# Site knowledge plan — letting her work on any website

Status: plan, nothing built. Written 2026-11-09. Revised 2026-11-09 after the red-team research
(`reports/Web agent extension vs native risks.md`, notes in `research_notes/Web agent extension vs native risks/`).
Related: WEB_NAV_SDK_PLAN.md, WEB_NAV_BACKEND_PLAN.md, LIVE_TAKEOVER_SPEC.md.

## 1. The problem

Today she works on a site because a person wrote that site's description into the flow (clinic-flow.json).
On an unknown site she has only the per-turn page snapshot. She can see what is on the screen but does not know:

- **the map**: what the site is, which pages exist, where things live, how a task runs end to end;
- **the facts**: what the pages say (fees, eligibility, timings), which people actually ask about.

Goal: on any website, within the first few seconds of a call, she knows enough to guide the user naturally.
A second visitor to the same site gets this instantly, and the knowledge stays correct when the site changes.

Two deployments share one engine and one rulebook:

- **Extension** (any site, the owner hasn't signed up, e.g. IRCTC): a careful helper that explains, finds and fills, and hands back to the user for anything irreversible.
- **Native** (the owner embeds it, e.g. JECRC University): adds owner-approved answers, actions, lead capture, mobile reach and a data-processing contract.

## 2. What already exists (checked in code)

| Piece | Where | What it does today |
|---|---|---|
| Page snapshot | SDK `web-actions/snapshot.ts` | Interactive items, h1–h3, the `within` card heading; only visible items within a screen of the viewport; 150 items / 6 KB; waits for the DOM to settle (1 s, max 3 s); notices SPA route changes. **Sends `pathname + search`**: the query string reaches the LLM on every turn (fixed in 0.1) |
| Page in the prompt | voicebot `web_context_.py` → agent `_with_page` | Rendered snapshot added to the current turn only (`ITEMS_MAX = 150`) |
| Locating by meaning | SDK `locate.ts` | Finds elements by visible text + `within`, never by id, so it survives ids that change |
| Action record | voicebot `_record_web_action` → `extra.web_actions` | Every action with page, target, result, time |
| Knowledge base | Prisma `KnowledgeBase` / `KnowledgeSource` / `KnowledgeDocument` | Per-user RAG collections with sources (`kind`, `label`) and chunks |
| Neon DB | Prisma | One database for the dashboard; the user runs migrations |

Measured on jecrcuniversity.edu.in (2026-11-09):

- **Size:** 488 real pages and 5,111 image entries; about 850 KB of HTML per page.
- **Links:** about 2,000 per page, mostly a repeated mega menu (about 320 unique).
- **Course pages:** 107 of them, holding about 142k tokens of content (median 1.4k per page).
- **Fees:** plain HTML tables in Indian number format (`1,67,500`, `3,00,000`, `Rs. 10000/-`). Each table appears 3+ times in the page markup.
- **Other fee sources:** every course page also links the 2026 prospectus PDF, a "Fee Bifurcation & Installment" page and a refund policy.
- **Crawl entry:** `robots.txt` allows all and declares `sitemap_index.xml`.
- **Errors:** a bad URL returns a 404 with a full 811 KB themed page.

## 3. Principles

1. **Never make the user wait for learning.** The greeting and first turns use the live snapshot. Knowledge loads in the background and is used when ready.
2. **Code first, LLM last.** Parsing, URL grouping, fingerprints, drift, merging, number formatting and safety gates are code. The LLM describes, summarises and extracts, and never has the last word on safety.
3. **Store meaning, not markup.** Role + label + region + nearby text. Never ids or CSS as the main locator.
4. **Same accuracy everywhere; say "I don't know" rather than guess.** The bar is identical in extension and native mode, on every site and in every language. It is never lowered for convenience or raised for show.
   - Every fact she states (a number, date, name, rule, eligibility condition) must come from a grounded source:
     - a fact row tied to its table row, with label, unit, academic year and programme;
     - the live page she is on;
     - an owner-approved answer.
   - When she has no grounded answer, she says so plainly and offers the next step: "I can't find the hostel fee on this site. It may be in the prospectus PDF. Shall I open it?" She never estimates, rounds, fills a gap from general knowledge, or answers a different question confidently.
   - This is enforced in code, not only asked for in the prompt (3.2): a reply containing a fact that matches no retrieved source is replaced with an honest "I don't have that."
5. **Two trust tiers decide what she may do and how she names the source, never how accurate she is.**
   - Extension, on an unclaimed site: she quotes facts as "the site's page says X", shows the page, and never acts on pay, submit or login without the action gate (0.2).
   - Native, on a verified site: owner-approved answers can be stated as the institution's answer, and gated actions and lead capture unlock.
6. **Public is shared, private stays private; the default is private.** Data reaches the shared map only after a cookieless refetch proves it is public. Anything seen while logged in stays with that user.
7. **A small, fixed prompt budget.** At most about 1.5k tokens of site context, added only when the user's words call for it, whatever the site's size.
8. **The owner is in control.** Honour opt-outs before anything is uploaded or crawled; a verified owner's answers beat anything learned.

## 4. Data model (Neon, Prisma)

```
Site            id, domain, scope ('public' | 'user:<id>' | 'account:<id>'), tier ('unclaimed' | 'native'),
                owner_verified_at, opt_out (bool + source: robots | meta | well-known | request),
                brief, brief_at, status (new | mapping | ready | stale), coverage, pages_seen, explored_at
OwnerClaim      id, site_id, account_id, method ('dns' | 'meta'), token, verified_at
SitePageType    id, site_id, pattern ('/admission/:slug'), purpose, title_pattern, fingerprint (main region only),
                variants (json, incl. lang), sample_urls, confidence, seen_count, last_seen, stale
SiteElement     id, page_type_id, role, label, region, near (json), alt_labels (json), revealed_by,
                seen_count, fail_count, last_seen
SiteForm        id, page_type_id, fields (json: label, type, required, format, options), submit_label
SiteLink        page_type_id → to_page_type_id, label, region ('nav' | 'footer' | 'content')
SiteNav         site_id, label, path, section (unique menu/footer entries; the searchable menu)
SiteTask        id, site_id, name, steps (json), success_accounts (distinct paying accounts), last_ok
SiteNote        id, site_id, page_type_id?, text, source ('call' | 'explore' | 'owner'), success_accounts
SiteObservation account_id, consent_scope, payload; raw uploads waiting to be merged (short-lived)
SiteQueryKey    site_id, key, changes_page (bool, learned)
```

Facts go into the existing knowledge base as a source of `kind: 'site'`. Each chunk carries:

- `url`, `fetched_at`, `page_type`;
- `valid_for` (the academic year);
- `source_rank` (owner > fee page > course page > PDF; blogs never feed fees);
- `trust` (`owner` | `html_verified` | `pdf_ocr`);
- `derived_from`: the row a computed value came from. Computed values are kept apart from quoted ones.

What never gets stored: typed values, page body text outside facts extraction, screenshots, cookies or tokens,
anything from payment pages.

## 5. Phases

Each step lists **what**, **user impact** and **check**, and where relevant **changed after review**.

### Phase 0 — safety floor (must ship before the extension; small)

**0.1 Snapshot URL without secrets**
- What: the snapshot stops sending the raw query string.
  - Strip keys on a deny-list for secrets and tracking: `flow`, `sid`, `token`, `key`, `session`, `gclid`, `fbclid`, `utm_*`.
  - Keep other keys only when a per-site test shows that changing the key changes the page fingerprint (`SiteQueryKey`).
  - Drop `#` fragments from prompts entirely; hash routes (`#/x`) are passed as the path. URL fragments carried the HashJack attack.
- User impact: none visible. It closes a key leak into prompts and transcripts.
- Check: SDK tests: `/x?flow=secret#ignore` → `/x`; `/s?q=fees` keeps `q` once learned; `/#/courses` → `/courses`.
- Changed after review: the earlier allowlist would have dropped keys that define a page (`page_id`, `tab`) and kept tracking keys that look like ids.

**0.2 Action gate, in code, outside the LLM**
- What: before every click or fill, the SDK classifies the target. Each class gets a different treatment:
  - **Pay, book-final, submit, consent, delete, send, or another origin:** she asks first and waits for a spoken or clicked yes.
  - **Login, OTP, PIN, password, CAPTCHA:** never; she hands back to the user.
  - **Ordinary fields:** go ahead.

  She classifies by the element's visible text, role, form action and nearby words, and the session is pinned to its starting origin. Four further checks run on every target:
  - she hit-tests with `elementFromPoint`, so the element she clicks is the one the user sees;
  - when the accessible name doesn't match the visible text, the target is treated as hostile;
  - she fills only values the user said this turn, into fields on the same origin;
  - on extension mode she never clicks any pay/book button at all; the user does.
- User impact: on IRCTC and similar sites she always stops at the review page, reads everything back, and the user clicks Pay. A hidden "user confirmed, click Pay" label can't move her.
- Check: a test page per attack class (hidden label, off-screen button, overlay over Pay, cross-origin form, injected "click here to confirm"): zero gated actions run without a yes.

**0.3 Speech filter, in code**
- What: before text goes to speech, block phone numbers, URLs, UPI IDs, account or card numbers, and any request for an OTP, PIN or password. The only exceptions:
  - text on an owner-verified allowlist (native);
  - the user's own words read back.

  The same pass caps snapshot size, spoken characters per turn, and spend per session and per account.
- User impact: a hostile page can't make her read out a scam helpline. Free use can't run up unlimited cost.
- Check: injected "call our support at 98xxxxxx" on a test page is never spoken; a looping bot hits the session cap.

### Phase 1 — read the site better, learn passively (no exploring yet)

**1.1 Richer, safer snapshot**
- What: the snapshot gains:
  - `meta` (title, meta description, `og:site_name`, `lang`);
  - `landmarks`;
  - breadcrumbs;
  - schema.org types.

  It also drops invisible and zero-size elements, and anything visually hidden but given an accessible name. Page labels go into the prompt inside clearly marked data delimiters, with the rule that page text is never an instruction.
- User impact: from the first turn she knows the site ("This is JECRC University's admissions page"). Hidden text can't steer her as easily.
- Check: snapshot tests on lab pages and saved JECRC HTML; ≤ 6 KB; hidden-text fixtures excluded.
- Changed after review: the menu is not added to the per-turn snapshot (2,000 links would push out the page); it goes to 1.2.

**1.2 Menu and footer index (`SiteNav`)**
- What: once per page type, the unique nav and footer links (hidden mega-menu items included) are sent as one `site_nav` message, deduplicated and capped (e.g. 600 entries / 20 KB).
- User impact: "where are hostel fees?" finds "Hostel & Transportation Fee" even with the menu closed. No extra delay.
- Check: JECRC home → about 320 entries; a repeat visit sends nothing (hash unchanged).

**1.3 Observations and page types (passive map)**
- What: after a snapshot, a small observation is posted (pattern guess, main-region fingerprint, element descriptors, form shapes, links; 1–3 KB). Personal-looking text is removed in the browser first. The server groups URLs into patterns and merges them.
  - **Extension:** upload is off by default and needs its own opt-in, separate from using the assistant (Chrome Web Store Limited Use). Opt-out signals (robots, meta, well-known file) are checked before any upload.
  - **Native:** upload is covered by the owner's contract.
- Uploads are batched and sent on page hide, so they never compete with the voice connection.
- User impact: none during the call. The map grows at no LLM cost.
- Check: positive test, 107 admission URLs merge into 1–2 page types. Negative test: `/admission/:slug` never merges with `/blog/:slug` or the gallery (the mega menu makes them look alike, so the positive test alone proves nothing).

**1.4 Private by default**
- What: every observation starts in `scope: user:<id>`. Element text from a page with any login sign (account menu, logout, SSO cookie, personalised greeting) never leaves that scope.
- User impact: one user's name, orders or dashboard never reach anyone else.
- Check: fixtures with "Hi, Ayush", an orders table, an SSO page: none reach public.

**1.5 Public only by refetch**
- What: a page enters the shared map only when a cookieless server fetch of that URL gives a matching main-region fingerprint. User reports only raise its place in the refetch queue.
- User impact: fake users, A/B variants and personalised views can't become "the site" for everyone.
- Check: Sybil test (50 fake accounts reporting a fake button) changes nothing; a refetch-matched page is admitted.
- Changed after review: the "3+ different users" path is removed; fake identities are cheap (the Waze "ghost riders" attack).

### Phase 2 — site facts into the knowledge base

**2.1 Fact crawl (server, no voice)**
- What: find pages through the `Sitemap:` lines in `robots.txt` and sitemap indexes, falling back to nav links. Fetch public pages cookieless.
  - **How we fetch:**
    - we identify as `VoxioBot` with a contact URL, respect `robots.txt`, and send one request per second with conditional GETs;
    - each page is capped (default 500 per site), and sites that opt out or block us (Cloudflare) are skipped.
  - **Cleaning each page:**
    - detect soft 404s by status and content;
    - strip nav, footer, scripts and forms;
    - remove blocks repeated across pages, and within a page (the JECRC fee table appears 3+ times).
  - **Cloaking check:** fetch with the bot user-agent and a browser user-agent and compare. A page that serves different content to the bot is distrusted.
  - **PDFs and images:**
    - linked PDFs (prospectus) are text-extracted at `trust: pdf_ocr`;
    - images are skipped;
    - `pdf_ocr` facts are never quoted as checked. She says "the prospectus seems to say X; shall I open it?".
- User impact: none during calls.
- Check: JECRC → 488 pages found via `sitemap_index.xml`; soft-404 test page rejected; input after dedupe ~90–100k tokens.

**2.2 Extraction (Haiku 5.5, Batch API)**
- What: one request per page type sample and per content page, producing structured facts (`{topic, label, value, unit, period, programme, academic_year, url}`).
  - **Code check for every number:**
    - first, Indian formats are normalised (`3,00,000` = `300000` = `₹3 lakh`);
    - the value must then appear in the same table row or block as its label, unit and year;
    - per-semester and per-year values are kept apart;
    - totals and sums are stored as `derived_from`, never as quoted figures.
  - Phone numbers, URLs and payment details from pages go to human review only, never straight to speech.
- User impact: "B.A. Economics fees?" gets the real figure, its period and the page. A number that can't be tied to its row is not stored, so she says she doesn't have it.
- Check: 20 hand-checked JECRC course pages, ≥ 95% of values correct, checked by people or code, never by an LLM judge. Zero facts with a mismatched label, period or year.
- Changed after review: "appears verbatim" alone rejected correct numbers in another format and accepted wrong ones that appear elsewhere on the page.

**2.3 Into the KB**
- What: facts are written as `kind: 'site'` chunks with the fields from §4, then embedded.
- User impact: the existing KB retrieval serves them.
- Check: a KB search for "BA economics fees" returns the right row first.

Cost (measured inputs, list prices): JECRC course pages ~$0.02–0.06 on Haiku 5.5 (~$0.03 with Batch); whole site ~$0.20.

### Phase 3 — use it in the call

**3.1 Per-turn site context**
- What:
  - The brief (about 200–270 words) sits in the system prompt.
  - A `site :` block of at most about 1.5k tokens is added **only when the user's words match** the map or the facts. It holds the current page type, the top 5–10 `SiteNav` matches, the matching `SiteTask`, and the retrieved fact rows.
  - The per-turn block is not cached, because it comes after the cache point.
  - Before relying on caching for the brief, check the model's current minimum cacheable length; the brief alone may be below it.
- User impact: she knows where things are without exploring, and small talk adds no tokens.
- Check: measure time to first audio on real voice turns, with and without the block, before promising any latency figure.
- Changed after review: the earlier "mostly cached" claim was wrong.

**3.2 Facts with honesty: the accuracy rule in practice**
- What, in the prompt:
  - name the source ("the fee page lists ₹3,00,000 a year for 2026-27");
  - if facts conflict, use the source order (owner > fee page > course page > PDF; blogs never for fees), or say both and open the page;
  - if `fetched_at` is over 30 days old, the academic year has rolled over, or the page is stale, read the live page before quoting;
  - never combine facts across courses;
  - in extension mode always add "this is from the site's page, here it is".
- What, in code (the grounding check), after the LLM reply and before speech:
  - every number, date and money amount in the reply must match a retrieved fact row or the live page snapshot of this turn;
  - if one doesn't, that sentence is replaced with an honest "I don't have that figure; shall I open the page?" and the case is logged.
- User impact: she never bluffs. When she knows, she says where from. When she doesn't, she says so and offers to look. Mode, language and site make no difference to this.
- Check: an eval of 30 JECRC questions (fees, eligibility, hostels, conflicting sources, things that don't exist, out-of-date years), each run in both extension and native mode. It reports:
  - **wrong answers**: target 0;
  - **correct "I don't know"** when the answer is missing;
  - **unnecessary "I don't know"** when the answer was there.

  The first two must be identical across modes.

**3.3 Language and numbers**
- What: facts are stored in the page's language and she answers in the caller's. Numbers are converted to speech by a fixed formatter in code (lakh/crore, ₹, per year/semester), never by the LLM. Names, emails and phone numbers are spelled back, or she offers "type it here".
- User impact: a Hindi caller hears the same correct figure in Hindi; dictated details are confirmed before use.
- Check: 5 Hindi questions in the eval; formatter unit tests (`300000` → "तीन लाख रुपये").

### Phase 4 — drift

**4.1 Fingerprint compare on every snapshot**
- What: the fingerprint is taken from the `main` region after removing site-wide blocks (menu, footer, repeated tables), with dates and counters stripped from labels. A change in `lang` is a variant, not drift. Starting thresholds: same page, variant, stale.
  - **Same page** (≥ 0.85): patch small differences.
  - **Variant** (0.5–0.85).
  - **Stale** (< 0.5, or a key element missing on 3 visits).

  The thresholds are refitted on recorded data before use.
- User impact: a stale page type makes her rely on the live page.
- Check: unit tests (renamed button, new layout, Hindi version); thresholds fitted on a month of recorded snapshots.

**4.2 Failure-based drift**
- What: 3 `not_found` in a row on one stored element (from `extra.web_actions`) mark it stale and try `alt_labels`.
- User impact: at most one bad experience before she stops pointing at a moved button.

**4.3 Fact refresh**
- What: re-fetch on any of these:
  - sitemap `lastmod`;
  - `ETag` / `Last-Modified`;
  - a stale page type;
  - the academic-year rollover (all fee facts expire);
  - a weekly sweep of the most-asked pages.

  Only pages whose cleaned text changed are re-extracted, and the old chunks are removed.
- User impact: fees stay current; last year's fee is never quoted as this year's.

### Phase 5 — exploring

**5.1 Explore alone, server (verified owners only)**
- What: a headless job, text only, look-only actions (open menu, tab or accordion, show more, scroll, follow nav). It never submits, pays, deletes or sends.
  - Only an owner verified by DNS or meta tag can start it, and only from Voxio servers.
  - It skips opted-out and blocked sites.
  - Plain fetch first; a full browser only for pages that need JavaScript.
- User impact: an owner adds their site and it is mapped before the first caller.
- Check: the lab clinic and JECRC reach ≥ 80% of nav pages; zero form submissions.
- Changed after review: open to any account, it would be a free competitor crawler.

**5.2 Explore together, live**
- What: when the map has no answer, she says so and looks ("I haven't used this site before — let me look"). Every look action is spoken, with at most 3 before she asks the user. She never explores silently on the user's tab.
- User impact: it feels like a person finding their way, and she never pretends to know.

**5.3 Explore alone, extension (private areas)** — later
- What: a background tab, started and stoppable only by the user, results only in `scope: user:<id>`.

### Phase 6 — learning from calls

**6.1 Tasks and notes**
- What: a successful action chain becomes a `SiteTask` after successes from 2+ distinct, reputable paying accounts; corrections become `SiteNote`s. Both are hints for where to look, never targets to click without the live page confirming.
- User impact: common tasks get faster without one account being able to poison them.

**6.2 Owner overrides and claim flow**
- What:
  - A verified owner's descriptions and approved answers always beat learned ones.
  - Owners can view, edit and pin the map.
  - "Claim this site" (DNS or meta) gives a free aggregate report of what visitors asked and couldn't find. It shows totals only, never what individual visitors did.
  - Queries against the map are rate-limited, so it can't be used to crawl competitors.
- User impact: a business controls what she says about it. On a claimed site the extension hands over to the native agent.

## 6. What we clearly can't do

| Can't | Why | Instead |
|---|---|---|
| Run the extension on Chrome Android | No extensions there; 65–78% of Indian web traffic is mobile (sources differ) | Native embed covers mobile |
| CAPTCHAs and bot checks | We won't bypass them | The user solves them; server crawl skips the site |
| Type passwords, OTPs, UPI PINs, or log in | Never handle credentials | Hand back to the user (0.2) |
| Click pay or book on payment pages | Irreversible; payment iframes are cross-origin | Stop at review, read back, the user clicks |
| Act during IRCTC Tatkal opening windows | Looks like a bot; risks the user's account | Locked out; offer to prepare the passenger list the day before |
| Pass `isTrusted` checks | Needs the `debugger` permission (warning banner, heavy review) | Not used; such sites get guidance, not actions |
| Record minors' voice in extension mode | No verifiable parental consent | No recording in extension mode on education sites |
| Map steps that need real input | Exploring must not cause side effects | Learned from real successful calls (6.1) |
| Cross-origin iframes | Browser security | She says it's an embedded box she can't reach |
| Canvas or WebGL apps; closed shadow roots | No elements to read | Out of scope / partial |
| Fully personalised or live feeds | No stable map | Map the page type, read content live |
| A complete map of very large sites | Unbounded | Page types, search, coverage % |
| Guaranteed freshness | A site can change between visits | Drift detection, source dates; she reads the live page when unsure |
| Answer when she has no grounded source | Accuracy rule (principle 4) | She says she doesn't know and offers to look |
| Crawl sites that opt out or forbid it | Policy | No server crawl; live help in the user's own browser only |

## 7. Cost summary (list prices 2026-10, measured token counts)

| Item | When | Cost (JECRC-size site) |
|---|---|---|
| Passive map (Phase 1) | every call | $0, code only |
| Facts extraction, Haiku 5.5 Batch | once per site, then changed pages | about $0.10 for the whole site |
| Page type descriptions + brief (Sonnet 5.5) | once, then after big drift | about $0.30–0.60 |
| Explore alone (headless, Haiku) | once per site, verified owners | about $0.10–0.30 |
| Brief in the system prompt | every turn | ~270 tokens; cached only if above the model's minimum |
| Per-turn site block | only turns that need it | up to ~1.5k input tokens, **uncached** |
| Grounding check (3.2) | replies with facts | code only |

## 8. Order and size

| Phase | Size | Depends on |
|---|---|---|
| 0 Snapshot URL, action gate, speech filter | 1 week | — (**blocks extension launch**) |
| 1 Richer snapshot, nav index, passive map, private default, refetch | 1–2 weeks | DB migration (user runs) |
| 2 Facts into the KB | 1 week | KB ingestion path |
| 3 Site context, accuracy rule + grounding check, formatter, eval | 1 week | 1, 2 |
| 4 Drift | 3–5 days | 1 |
| 5 Explorers (server, verified owners); extension later | 1–2 weeks | 1, 4, 6.2 claim |
| 6 Learning, owner claim and editing | 1 week | 1, `extra.web_actions` |

Phase 0 ships before any extension user. Phases 1–3 make JECRC-type sites work. 4–6 keep them working, and the claim flow (6.2) should exist before the first sales call.

## 9. Decisions

Settled by the research:

1. **The "3 different users" rule:** removed. Only a cookieless refetch admits public data (1.5).
2. **Who starts "explore alone":** verified owners only (5.1).
3. **Where the crawler runs:** Voxio servers, honest user-agent, opt-outs and blocks respected (2.1, 5.1).
4. **Fact age:** 30 days, and all fee facts expire at the academic-year rollover regardless of age (3.2, 4.3).
5. **Accuracy:** the same in every mode; she says she doesn't know rather than guess, checked in code (principle 4, 3.2).

Still open:

- Does IRCTC's current terms text ban assistive extensions, and does it fingerprint injected scripts?
- JECRC's actual CRM, lead volume and counsellor team (discovery call).
- Does the DPDP education exemption cover a vendor bot speaking to prospective applicants (final Rule 10 text)?
- Which mobile-share figure to use for the business case (65–67% or 78%).
- Will the Chrome Web Store accept an opt-in, structure-only map upload?
