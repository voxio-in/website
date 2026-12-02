# Site map storage, hashing and incremental refresh: plan

Status: **proposal, nothing built**. Written 2026-11-10.

This builds on the mapper in `src/lib/sitemap/mapper/`, which records **places, not values**. The schema change at the end needs the user to run `prisma db push`.

---

## 1. Goals

1. **Store the map.** Save the mapper's output (pages, templates, menus, location index, coverage) in Neon, so the voicebot can answer "where is X" without re-crawling.
2. **Replace the 7-day timer.** The SDK or extension compares hashes on every visit. A match reuses the map; a mismatch updates it globally into a new version, without disturbing sessions already running (§5–6).
3. **Refresh only what changed.** One changed page means re-reading that page, not the whole site. A changed template means re-sampling that template. A full re-map is the last resort.
4. **Smart hashing by kind of change:**
   - **IRCTC:** train times and seat counts change every second. That must **not** count as a change, because the *place* (the "Availability" tab of a train page) didn't change.
   - **University:** a fee changes once a year. The place didn't change, so the map stays valid. But any stored or quoted *value* (₹1,85,000) is now wrong and must be marked stale.
   - **E-commerce:** product IDs and URLs come and go daily. That is a change to the **list of pages in a template**, not to the site's structure.

---

## 2. The key idea: three separate hashes, never one

Every page and section gets three hashes, because "what changed" has three different meanings:

| Hash | What goes into it | Changes when | Example of a change | What we do |
|---|---|---|---|---|
| **Structure hash `S`** | Headings outline, tab/accordion labels, button and form names, the page's content links (normalised to templates), section order. All numbers, dates, times, money, IDs and long tokens are **masked** (`#`). | The page's *places* change: a new "Hostel fees" tab, a renamed section, a removed form. | A university adds a "Scholarships 2027" accordion. | Re-read that page, then diff and update its locations. |
| **Value hash `V`** | The masked-out values themselves (amounts, dates, phone numbers), per section, in order. | A figure changes. | A fee goes from ₹1,85,000 to ₹1,95,000. | The map is still valid. Mark any stored fact from that section **stale**. Re-extract only if that section is "stable" (see volatility below). |
| **Membership hash `M`** (templates only) | The sorted list of member URLs of a template, kept as a count plus a sketch, not exact. | Pages of one kind come and go. | New products, delisted products, new doctor profiles. | Add or remove link-only locations. Re-sample the template only if the *structure* of new members differs. |

**Why this solves the three cases:**

- **IRCTC.** Times and seat counts are masked out of `S`, so `S` is stable and the map is never redone. `V` changes every fetch, so the section is learned as **volatile** (§4). From then on its values are never stored or quoted from the map; she always reads them live from the open page.
- **University.** A fee change leaves `S` the same (the map is correct) and changes `V`. The section is **stable**: its values change rarely. So the stored fee is marked stale and that one section is re-extracted (a few hundred tokens). No re-mapping.
- **E-commerce.**
  - Template keys (`/products/:x`) already absorb IDs.
  - Masking removes SKU, price and stock from `S`.
  - New or removed products only move `M`, which updates a list without fetching anything.
  - If a product page layout changes (a new "Warranty" tab), the template's `S` changes, so 3 pages are re-sampled, not 10,000.

### Masking rules (shared by server and SDK, one module)

Replace each of these with a type token before hashing `S`:
- numbers and money: `₹1,85,000`, `Rs. 500/-`, `1.5 lakh`, `$29/mo` → `#money`;
- times, dates, durations: `14:35`, `10 Nov 2026`, `2h 15m` → `#time` / `#date`;
- IDs: long digit runs, hex, UUIDs, `PNR 4521…`, train numbers inside text → `#id`;
- counts: `23 seats`, `In stock: 4` → `#n`.

Also:
- Text inside a section that varies run to run but isn't a value (rotating banners, "Trending now", testimonials) is detected by **two-fetch comparison** (§4) and dropped from `S`.
- Labels are kept whole ("Fee Structure", "Book Now"). The words are the structure.

The masking module extends what `fingerprintOf` already does in the SDK (`digits→#`) and what `page.ts` does for the content fingerprint. It becomes one shared module so both sides mask the same way.

---

## 3. A hash tree (Merkle) so one check covers the whole site

```
site root  R = h(menus hash, template hashes…, singleton page hashes…)
  ├─ menus hash        (header / footer / mega-menu trees, labels only)
  ├─ template T1 hash  = h(T1 structure S, T1 membership M)
  │     └─ sampled pages' S
  ├─ page /fees  S     = h(section S₁, S₂, …)
  │     └─ section S₁ (+ V₁ kept separately)
  └─ …
```

- Every node stores its hash. When one section changes, only its ancestors are recomputed. Comparing two roots says "same" or "different" in one step, and walking down shows exactly which page or template changed.
- `V` hashes live beside `S` but are **not part of `R`**. Value churn never makes the site look changed.
- Hash function: SHA-256 truncated to 16 bytes, hex-encoded. Fast, and collisions are not a concern at this scale.

---

## 4. Volatility: learned per section, not guessed per site

Each section gets a `volatility` label, learned from how often its `V` changes across fetches:

| Label | Rule | Examples | Values stored? | Re-check |
|---|---|---|---|---|
| `live` | `V` differs between two fetches minutes apart | IRCTC availability, stock, live prices, queue counts | **Never.** She reads them live from the page; the map only says where. | n/a |
| `daily` | `V` changes within days | Notices, tender lists, offers, doctor schedules | Only with a "seen at" time, and she says "as of …". | When a visitor's value hash differs |
| `stable` | `V` unchanged for weeks | Fees, eligibility, policies, contact numbers | Yes, with source and date | When a visitor's value hash differs |

**How it's learned:**
- At first map, every section with values is fetched **twice**, about 2 minutes apart: cheap, because only sections with values are compared and the second fetch reuses the page list. A section that changed is `live`.
- Over time, each `V` change is recorded with a timestamp, and the label moves up or down: three changes in a week means `daily`.
- Site-type hints set the starting label before evidence exists:
  - JSON-LD `Offer`/`availability` or a travel/booking page type starts `live`;
  - `notices`/`tenders` start `daily`;
  - `fees`/`policy` start `stable`.

This keeps the **accuracy rule** in force. A value from a `live` section is never spoken from the map. A `stable` value is spoken only if its `V` matches what's stored, otherwise she reads the page.

---

## 5. The check happens on the client, every visit

The SDK (or the Chrome extension) hashes the page the visitor is on and compares it with the map's hash for that page. **There is no timer, no background crawl and no scheduled re-read.**

```
visitor opens a page
  └─ SDK computes pageS (structure hash, shared masking module, rendered DOM)
  └─ SDK has the map's hash for this page (sent with the session's map, see §6)
       ├─ equal     → nothing is sent; the session uses the map as it is   (≈ every visit)
       └─ different → SDK sends one "changed" report: {site, url, mapVersion, oldS, newS}
                      the session keeps using its map version; nothing waits on the update
```

**Details:**
- **Which hash it compares against.** The map stores, per page, the **client hash**: the structure hash a real browser produced for that page when the map was built or last updated. Client is compared with client, never with the server's raw-HTML hash, because rendered and raw HTML can legitimately differ.
  - For a page no browser has reported yet, the first report simply records its hash (`firstSeen`). That's not a change.
- **Cost on the client:** one hash over text the snapshot already collects, well under 5 ms. No network call when the hashes match.
- **Values never travel and are never stored for `live` sections.** She never quotes a figure from the map for live content: she reads the page in front of her or says she can't see it. For `stable` sections, the SDK also compares the section's value hash. A mismatch is reported the same way and marks that stored value stale in the next version.
- **Logged-in or personal pages** (`personal` / `publicShare` rules) never report. Those pages aren't in the shared map.
- **No background checks.** Sites with no visitors never change in our map, which is fine: nobody is asking about them. The first visitor after a change triggers the update.

## 6. Versions: an update never disturbs sessions already running

**The scenario:**
- 500 people are on the site, all with map **v7**.
- The site changes.
- Visitor 501's SDK reports a changed hash.
- The update builds **v8**, and visitors 501, 502 and everyone after get v8.
- The 500 keep v7 until their call ends.

### How it works

1. **Every session is pinned to one map version.** When a call starts (`/api/site-knowledge` → `forCall`), it gets the current version number and the locations for that version, and keeps them for the whole call.
   - The voicebot's site block, the SDK's page hashes and "where is X" all read that version.
   - Nothing is pushed into a running call. A call never sees the map change halfway through a conversation.
2. **Versions share rows (copy-on-write).** Each map row (page, location, template) has `fromVersion` and `toVersion`. Version *v* is every row with `fromVersion ≤ v < toVersion`, where `toVersion` is null while the row is current.
   - An update closes the changed rows (`toVersion = v+1`) and inserts their replacements (`fromVersion = v+1`).
   - Unchanged rows (almost all of them) are shared by v7 and v8 without copying.
   - A page update touches about 10–30 rows, not 14,000.
3. **Publishing is one atomic step.** The new rows are written first, then `SiteMap.currentVersion` moves from 7 to 8 in the same transaction.
   - A reader sees all of v8 or none of it, never a half-written map.
   - Readers pinned to v7 keep reading v7's rows, which are only *closed*, never deleted.
4. **Old versions are cleaned up later.** A daily job deletes rows with `toVersion ≤ oldest version still in use`. "In use" means any call that started in the last 24 hours (calls record their `mapVersion`).

### Robustness: what goes wrong at scale and how it's handled

| Risk | What happens without care | Handling |
|---|---|---|
| **Thundering herd.** After a change, every visitor's hash differs. | 300 reports in a minute and 300 rebuilds. | Reports are **coalesced**: one row per `(site, url, newS)` in `MapReport` counts reporters. The first report starts the update. While it runs, other reports just add to the count and return immediately. Once v8 is live, reports with `oldS` = v8's hash are no longer counted. |
| **Two updates at once** (two pages changed together, or two servers). | Both build v8 from v7, and one overwrites the other. | One updater per site at a time: a Postgres **advisory lock** on the site id (`pg_try_advisory_xact_lock`). The other waits and applies its change on top of v8, producing v9. Updates for the same site are serialized; different sites run in parallel. |
| **A lying or broken client.** Poisoning, a bot, an ad blocker that hides half the page, a translator extension, a logged-in variant. | A bad hash becomes the map, or causes constant churn. | **The client only says "something changed"; it never supplies the new map.** The server fetches the page itself (raw, rendered if the page was rendered before) and builds the update from what *it* sees. If the server's fresh read gives the same structure as v7, the report is dropped as client noise (extension, A/B test, personal banner) and counted against that client. |
| **A/B tests and personalisation.** Half the visitors see variant B. | v8 and v9 flip back and forth. | A page whose hash flips between the same two values more than 3 times in a day is marked **variant**. Both hashes are accepted as "unchanged", and the map keeps the union of their places. No more rebuilds for that page. |
| **A redesign.** Most pages change at once. | Hundreds of page updates. | More than 30% of templates or more than half the menus changed in an hour: the site is queued for one full re-map into v(n+1), built in the background. Sessions keep the old version until it's ready. |
| **The server can't fetch the page** (bot wall, down, login). | No update, and reports keep coming. | The **first** mismatching hash marks the page **"may have changed"** in the next version. No visitor count is needed, because the mark only makes her more careful: she reads that page live instead of trusting the map. The mark **clears itself** when a later visitor's hash matches the map again (it was a one-off: an ad blocker, a variant). Nothing is ever rebuilt from client data. |
| **The update crashes halfway.** | A broken version. | Nothing is visible until the final atomic pointer move. A crashed update leaves only unpublished rows, which the cleanup job deletes. |
| **A burst of cost** (a hostile site changes every minute, or one customer's sites churn). | Endless rebuilds. | Budgets in `MapBudget` (§7), checked before every update: per **site** (default 20 page updates per hour, 200 per day, more for verified owners) and per **user / org** (the account whose flows use the map; no cap by default, set later to cap spend). Past a budget the report is stored as `over-budget`, the page is marked "may have changed" (she reads it live), and the update runs when the budget window resets. |

### Endpoint (new route on the website)

`POST /api/site-map/changed` takes `{flow, url, mapVersion, oldS, newS, sectionV?}`:
- Same CORS and origin rules as `api.site-map.ts`. The flow must be allowed to map this domain (`site-domains` / verified owner / local).
- It returns immediately (`202`). It never makes the visitor wait for the rebuild.
- It records or coalesces the report and starts the update if none is running for this site.

The voicebot's backend needs no new endpoint: it keeps calling `/api/site-knowledge` (`forCall`), which now returns `{mapVersion, pageHashes, locations}`.

## 7. Database: Prisma models (the user runs `db push`)

These replace the old fact-centric tables. `SitePageType`, `SiteNav` and `SiteFact` are **dropped** once the voicebot is switched (agreed).

```prisma
model SiteMap {
  id             String   @id @default(cuid())
  siteId         String   @unique @map("site_id")
  currentVersion Int      @default(1) @map("current_version")
  rootHash       String   @map("root_hash")
  lang           String   @default("")
  coverage       Json
  updating       Boolean  @default(false)
  mappedAt       DateTime @map("mapped_at")      // last full map
  updatedAt      DateTime @updatedAt @map("updated_at")
  site           Site     @relation(fields: [siteId], references: [id], onDelete: Cascade)
  versions       MapVersion[]
  pages          MapPage[]
  templates      MapTemplate[]
  locations      MapLocation[]
  reports        MapReport[]
  @@map("site_maps")
}

/// One row per published version: what changed and why (audit and rollback).
model MapVersion {
  id        String   @id @default(cuid())
  mapId     String   @map("map_id")
  version   Int
  rootHash  String   @map("root_hash")
  menus     Json     // menu trees for this version (small, stored whole)
  reason    String   // full-map | page | template | menus | values | redesign
  changed   Json     // { pages: [...], added: n, removed: n, updated: n }
  createdAt DateTime @default(now()) @map("created_at")
  map       SiteMap  @relation(fields: [mapId], references: [id], onDelete: Cascade)
  @@unique([mapId, version])
  @@map("map_versions")
}

model MapTemplate {
  id          String  @id @default(cuid())
  mapId       String  @map("map_id")
  fromVersion Int     @map("from_version")
  toVersion   Int?    @map("to_version")
  key         String  // /doctors/:x
  pageType    String  @map("page_type")
  structHash  String  @map("struct_hash")
  memberHash  String  @map("member_hash")
  members     Int
  map         SiteMap @relation(fields: [mapId], references: [id], onDelete: Cascade)
  @@index([mapId, key, toVersion])
  @@map("map_templates")
}

model MapPage {
  id           String  @id @default(cuid())
  mapId        String  @map("map_id")
  fromVersion  Int     @map("from_version")
  toVersion    Int?    @map("to_version")
  url          String
  templateKey  String? @map("template_key")
  outcome      String                         // ok | login | shell | duplicate | …
  rendered     Boolean @default(false)
  serverHash   String? @map("server_hash")    // S from the server's own read
  clientHash   String? @map("client_hash")    // S a real browser produced
  altHashes    String[] @map("alt_hashes")    // accepted variant hashes (A/B)
  state        String  @default("ok")         // ok | variant | may-have-changed
  map          SiteMap @relation(fields: [mapId], references: [id], onDelete: Cascade)
  @@index([mapId, url, toVersion])
  @@map("map_pages")
}

model MapLocation {
  id           String   @id @default(cuid())
  mapId        String   @map("map_id")
  fromVersion  Int      @map("from_version")
  toVersion    Int?     @map("to_version")
  key          String   // stable: h(url or template, headingPath, state names)
  kind         String   // section | page | document | offsite
  url          String
  pageType     String   @map("page_type")
  templateKey  String?  @map("template_key")
  navPath      String[] @map("nav_path")
  headingPath  String[] @map("heading_path")
  heading      String
  state        Json
  anchors      Json
  contains     String[]
  actions      Json
  docs         Json
  summary      String
  about        String?
  terms        String
  flags        String[]                        // everyPage, inferred, rendered
  structHash   String   @map("struct_hash")
  valueHash    String?  @map("value_hash")     // stable sections only
  volatility   String   @default("stable")     // live | daily | stable
  map          SiteMap  @relation(fields: [mapId], references: [id], onDelete: Cascade)
  @@index([mapId, toVersion])
  @@index([mapId, key, toVersion])
  @@map("map_locations")
}

/// Change reports from SDKs and extensions, coalesced per (url, new hash).
model MapReport {
  id         String   @id @default(cuid())
  mapId      String   @map("map_id")
  url        String
  oldHash    String   @map("old_hash")
  newHash    String   @map("new_hash")
  version    Int                             // the map version the reporter had
  reporters  Int      @default(1)
  status     String   @default("queued")     // queued | applied | noise | unverified | over-budget
  appliedIn  Int?     @map("applied_in")     // version that included it
  firstAt    DateTime @default(now()) @map("first_at")
  lastAt     DateTime @default(now()) @map("last_at")
  map        SiteMap  @relation(fields: [mapId], references: [id], onDelete: Cascade)
  @@unique([mapId, url, newHash])
  @@map("map_reports")
}

/// Caps on map work. One row per scope; null limits = no cap. Defaults live in code; a row overrides them.
model MapBudget {
  id            String   @id @default(cuid())
  scope         String   // site | user | org
  scopeId       String   @map("scope_id")    // Site.id | User.id | org id
  pageUpdatesHour Int?   @map("page_updates_hour")
  pageUpdatesDay  Int?   @map("page_updates_day")
  fullMapsDay     Int?   @map("full_maps_day")
  usdMonth        Decimal? @map("usd_month") @db.Decimal(10, 4)   // fetch + LLM cost cap
  note          String?
  updatedAt     DateTime @updatedAt @map("updated_at")
  @@unique([scope, scopeId])
  @@map("map_budgets")
}

/// What was spent, per scope and window (hour buckets), so budgets can be checked and shown.
model MapUsage {
  id          String   @id @default(cuid())
  scope       String   // site | user | org
  scopeId     String   @map("scope_id")
  window      DateTime // start of the hour
  pageUpdates Int      @default(0) @map("page_updates")
  fullMaps    Int      @default(0) @map("full_maps")
  fetches     Int      @default(0)
  llmCalls    Int      @default(0) @map("llm_calls")
  usd         Decimal  @default(0) @db.Decimal(10, 6)
  @@unique([scope, scopeId, window])
  @@index([scope, scopeId, window])
  @@map("map_usage")
}
```

**Budget checks:**
- Every update first adds its expected work to `MapUsage` for the site, for the user who owns the flow that reported it, and for that user's org.
- The update runs only if all three are within their `MapBudget` limits (code defaults when there is no row).
- Usage is recorded for every scope even when there is no cap, so caps can be set later from real numbers.

`Site` gets `siteMap SiteMap?`.

**Reading version *v*** is one query per table: `where mapId = ? and fromVersion <= v and (toVersion is null or toVersion > v)`. The website process caches the result per `(mapId, v)` for 10 minutes. A version never changes once published, so the cache never goes stale.

**Size:** 2–15 MB per site for the current version, plus a few hundred closed rows per update until cleanup.

## 8. Stable location keys (so refresh is a diff, not a rewrite)

A location's `key` is `h(url-template-or-url, headingPath, state names)`, not its row order. On a page refresh:
- **Same key, same `S`:** untouched.
- **Same key, new `S`:** updated in place. Its ID is kept, so anything pointing to it (logs, owner notes, SiteTask) stays valid.
- **Key gone:** deleted. **New key:** inserted.
- **A heading renamed** ("Fees" → "Fee Structure") looks like delete plus insert. A rename pass matches deleted to inserted rows on the same page by `S` similarity of 0.8 or more and keeps the old ID.

---

## 9. What changes in the code

| Where | Change |
|---|---|
| New `src/lib/sitemap/mapper/hash.ts` | The masking module, plus `structHash(section)`, `valueHash(section)`, `pageHash`, `templateHash`, `rootHash`. Pure, shared with the SDK by copying (the same file is vendored into `voice-bot-sdk`, with a test that the two copies produce identical output on fixtures). |
| `page.ts` / `map.ts` | Attach `S`/`V` to sections and pages. A second fetch of value-bearing pages for volatility. A `mapPage(url)` entry point for one-page updates. |
| New `src/server/sitemap/mapstore.server.ts` | `saveMap(siteId, map)` (first version), `publish(mapId, change)` (advisory lock, close changed rows, insert new ones, roll up hashes, move `currentVersion` in one transaction), `loadVersion(mapId, v)` (cached per version), cleanup of closed rows. |
| New `src/server/sitemap/update.server.ts` | Handles a change report: coalesce, verify with the server's own read, check variant/noise/budget, build the change (page, template, menus or full re-map) and `publish` it. |
| New route `api.site-map.changed.ts` | `POST /api/site-map/changed` (§6): returns 202 at once and runs `update.server.ts` in the background. |
| SDK `snapshot.ts` / `sitemap.ts` (and the extension) | Compute `pageS` / `sectionV` with the vendored `hash.ts` and compare with the session map's hashes. Send a change report only on mismatch, at most once per page per session, and only when sharing is allowed. |
| `knowledge.server.ts` | `prepare()` maps only when there is no map yet. `forCall()` pins the call to `currentVersion` and returns `{mapVersion, pageHashes, locations}` instead of the old nav and facts. Old tables are removed after the switch. |
| Voicebot `site_knowledge_.py` | The site block says *where* ("Admissions › Fee structure, Hostel tab"). It includes a value only if the location is `stable`, its `valueHash` is current, and the page in front of her doesn't contradict it. `live` values are never included. |

---

## 10. Order of work and tests

1. **`hash.ts` and its tests.** These need fixtures where:
   - IRCTC-like pages differ only in times and seats: same `S`, different `V`;
   - a fee change: same `S`, different `V`;
   - a new accordion: different `S`;
   - product pages with new IDs: same template `S`, different `M`;
   - a rotating banner: dropped after the two-fetch check.
2. **Volatility labelling on the mock sites.** Add a "live" mock (seat counts change per request) and a "fee bump" mock (the fee changes between two maps).
3. **Prisma models.** The user runs `db push`.
4. **`mapstore.server.ts`:** save, publish, load-by-version and cleanup. Tests:
   - map a mock, change one page, publish: only that page's rows and the root change;
   - a reader pinned to v1 still gets v1 after v2 is published;
   - two concurrent publishes give v2 and v3, with nothing lost;
   - a crash before the pointer moves leaves v1 intact.
5. **`update.server.ts` and the `changed` route.** Simulate 300 reports for one change: one rebuild. A/B flip: marked variant after 3 flips. A lying client (server read unchanged): noise. A server that can't fetch the page: "may have changed" after 5 visitors. Budget cut-off.
6. **SDK hash reporting.** Includes a test that the SDK and server copies of `hash.ts` match.
7. **Switch `prepare`/`forCall` and the voicebot block to locations.** Re-run the chat harness (`text-run.mts`) and the 55-question eval.

**Rough size:**
- Steps 1–4: about a day of work.
- Steps 5–7: about a day.
- Running cost after the first map: zero while nothing changes (no requests at all). One page update costs one fetch, plus an LLM call only for new vaguely headed sections.

---

## 10b. Mapping while a call is running (staged publishing)

**Goal:** she answers from whatever has been mapped so far, mapping carries on in parallel, and she switches to each newer map as it lands. A flow setting decides whether she may answer mid-mapping at all.

### Staged versions
- The mapper already fetches important pages first (menus, fees, admissions, contact, pages linked from the menus). It now **publishes as it goes**:
  - **v1** at about 45 s (or after 25 pages), with the menus and the priority pages;
  - then one version **every 45 s**;
  - a **final** version when it finishes.
- Each stage is an ordinary publish (§6). It only adds rows: copy-on-write, so the cost is just the new rows.
- **No deadline cut.** The 170 s deadline goes away for staged maps. The page cap (150, or 500 for verified owners) and the budgets (§6, `MapBudget`) still apply, so a 5-minute site runs its full 5 minutes.
- `MapVersion.reason` = `stage` for stages and `full-map` for the last one. `SiteMap` gets `mapping: {state: running|done, startedAt, stage, eta}`.

### Calls follow the map while it is being built
- The usual rule stays (§6): a call keeps the version it started with. The **only** exception is mapping that is still running: then a call **moves up** to each new stage version. The voicebot reloads every 15 s, as it already does for map-first.
- Once the final version is out, calls pin again as usual.
- Moving up is safe: stages only *add* places, they never move or remove one. So nothing she said earlier becomes wrong.

### What she knows about what is left: an outline of the unmapped parts
Each stage carries a short **`remaining`** list, built from what the mapper already knows but hasn't fetched yet. No LLM is needed:
- **menu sections not yet read:** "Admissions › Scholarships", "Hostels";
- **templates not yet sampled**, with counts: "142 course pages", "38 doctor profiles";
- **documents known but not read:** "12 PDFs under Downloads";
- **a progress estimate:** "about 60% of known pages, about 2 min left".

The voicebot's site block gets one line, for example:
`- explore (map, in progress) : mapped so far: Admissions, Fees, Contact. Still going through: Scholarships, Hostels, 142 course pages (about 2 min).`

### What she says, by case

| The question is about | She… |
|---|---|
| something already mapped | answers from the map as usual |
| a part in the `remaining` list ("hostel fees" while Hostels isn't read yet) | "I'm still going through the Hostels part of the site — about a minute. Want me to open the Hostels page now?" With a yes, she reads that one page on demand (§ fetch on demand). |
| something not in the map and not in `remaining` | "I haven't found that on the site so far — I'm still going through it." She **never** says "it's not on the site" until mapping is done. |
| anything, the first time after a new stage that covers it | answers normally. She may say once, "I've gone through more of the site now". The full "I've gone through the site now" comes only after the final version. |

### The setting (per flow, in `Flow.runtime`)
`map-while-mapping`:
- **`answer`** (default): as above. She answers from the partial map, says what's still in progress, and offers to open a page.
- **`wait`**: she is not usable on site questions until the map is complete. She says once that she's going through the site (with the time estimate) and only helps with the page that's open, asking before each step. This is today's map-first behaviour, but without the 5-minute give-up: she waits as long as mapping runs.
- **`silent`**: like `answer`, but she never mentions mapping. She answers from what's mapped, and for anything not mapped yet she offers to open the page.

The dashboard web-nav lab gets a matching dropdown, and the SDK option `webActions.mapWhileMapping` overrides it, like `explore`.

### Code changes
- `map.ts`: an `onStage(partialMap)` callback, called on the stage timer and at the end. `mapAndPublish` publishes each stage.
- `update.server.ts`: the `remaining` list, built from the inventory, unsampled templates and unread menu nodes.
- `knowledge.server.ts` / `forCall`: return `{mapping: {state, stage, remaining, eta}}`, with the call's version following stages while mapping runs.
- Voicebot `web_context_.py`: reload the version on each stage (it already polls every 15 s) and pass `remaining` and the setting to `site_block`.
- Voicebot `site_knowledge_.py`: new lines `MAP_PARTIAL` (answer), `MAP_WAIT` (wait) and `MAP_PARTIAL_SILENT`, plus the "still going through X" line.
- Chat harness: a scenario that asks at 30 s, 90 s and after the final version, for each setting.

## 11. Decisions

**Answered by the user (2026-11-10):**
1. **The client is the change detector.** The SDK or extension compares hashes on every visit. When they match, the map is reused as it is. When they differ, the map is updated globally into a new version. Running sessions keep their version, and new sessions get the new one. No re-reading on a timer.
2. **She never quotes a `live` value from the map.**
3. **No background crawling or daily checks.** Changes are found only by visitors' hashes. (Read from the user's answer "I answered": the client-side model replaces it.)
4. **Drop `SitePageType` / `SiteNav` / `SiteFact`** after the switch.

5. **Pages the server can't open:** marked "may have changed" on the first mismatching hash, with no visitor count. The mark clears when hashes match again.
6. **Budgets:** per site (20 an hour, 200 a day; more for verified owners), plus a budgets table per user and org (`MapBudget` + `MapUsage`), uncapped for now so caps can be added later.
