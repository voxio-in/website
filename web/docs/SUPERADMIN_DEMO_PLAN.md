# Super-admin: saved settings, site maps, demo sites, evals, and demos on any website

Status: **proposal**. Written 2026-11-15. Decisions from the user: demos by **bookmarklet + demo link**; the panel holds **all agent settings (saved), site maps, a demo-sites list, and an eval runner**.

## What exists today

- `/dashboard/webnav-lab` (admin only): ~25 options for look and behaviour, kept in the admin's browser (`localStorage: vx-lab-look`). They apply only to the mock clinic at `/lab/*`.
- Real-site demos run only from `scripts/webnav-lab/visit.mts` on a developer machine: Playwright opens Chrome, injects the widget bundle, maps the site locally (`.maps/`), and adds the outline to her prompt.
- The mapper (`src/lib/sitemap/mapper/`) runs anywhere Node runs. It renders JS sites only if Playwright/Chromium is installed.
- Server: one long-running Node process (`start.sh --prod`), so background jobs (mapping, evals) can run in-process.

## 1. Demo on any website: bookmarklet + demo link

**Flow.** Super-admin creates a **demo**: site URL + flow + settings preset (+ notes). Voxio gives:
- a **bookmarklet** ("Voxio demo: jecrcuniversity.edu.in") to drag to the bookmarks bar;
- a **demo link** `voxio.in/demo/<token>`: a page with the bookmarklet, the steps, and an "Open the site" button (for prospects or a teammate).

Clicking the bookmarklet on the site loads `voxio.in/demo/agent.js` (the widget bundle + boot) and fetches `GET /api/demo/<token>` (CORS open; token is unguessable and revocable; it returns the flow key, the settings and the site outline from the stored map). The agent then appears on the real site in the presenter's own browser, with their own cookies, no install.

**The one hard limit, and how we handle it.** A bookmarklet lives only as long as the page. On a multi-page site, when she clicks a link the browser loads a new page and the agent is gone, mid-call. Options:
- **(a) Soft navigation (proposed default for demos).** While the demo runs, same-site link clicks and her `navigate` actions are done by fetching the next page and swapping it into the current document (`history.pushState`, head/body replaced, the page's scripts re-run). The agent and the call stay alive. Works on most content sites (universities, hospitals, government, docs). May break on pages whose scripts don't tolerate being re-run (some menus, sliders, single-page apps that manage their own routing; SPAs don't need it).
- **(b) Re-attach.** Let the page load and ask the presenter to click the bookmarklet again; the SDK's resume picks the call back up (already built for installed sites). Fallback when (a) fails on a page.
- **(c) Browser extension.** The only fully robust way (survives every page load, ignores CSP). Not in this phase.

Other limits, shown on the demo page so a demo doesn't surprise anyone: sites whose CSP blocks outside scripts (the bookmarklet reports it), sites that ban the microphone (`Permissions-Policy: microphone=()`), and login-only pages.

## 2. Saved settings (presets)

- Every option on today's lab page moves to a **preset** stored in Neon (`AgentPreset`: name, the settings JSON, owner, updatedAt). The lab page edits presets instead of `localStorage`.
- A preset can be the default for a flow (`flow.runtime.webnavPreset`) and is used by demos.
- One settings schema in code (`src/lib/agent-settings.ts`): type, defaults, validation, and what each option means. The lab UI, the demo boot and the `/lab/*` pages all read from it.

## 3. Site maps in the dashboard

- **Map a site:** enter a URL → a background job runs `mapSite` (+ LLM section phrases) on the server, with live progress (pages read / found, time, cost).
- **Map page:** coverage (fetched, rendered, blocked, skipped and why), menus, templates, a searchable list of places, documents and off-site portals, LLM cost; **Ask the map** ("where is the hostel fee?") using `answerQuestion`; **Remap**.
- Stored as versions (`SiteMapVersion`: site, startedAt, doneAt, status, coverage JSON, cost, the locations as compressed JSON). This is the first, simple step of `docs/MAP_STORAGE_PLAN.md` (hashes and incremental refresh come later).
- Demos and the voicebot read the latest finished version (`/api/site-knowledge` serves the outline from it).

## 4. Demo sites list

- Table: site, flow, preset, map status (age, places), last eval score, notes. Actions: copy bookmarklet, open demo link, remap, run eval, revoke link.

## 5. Eval runner

- **Where-is evals** (map + LLM, no browser; like `complex-eval.ts`): per demo site, a list of questions with the URLs that count as right (or "not on the site"). Run from the dashboard; results show pass/fail per question, the place she'd go, and the cost. Questions can be added from the UI.
- **Voice evals** (`visit.mts --eval`, a real browser and a live call) stay a local script for now; their results can be uploaded to the same table later.

## Schema (needs `prisma db push` by the user)

```prisma
model AgentPreset    { id String @id @default(cuid())  name String  settings Json  ownerUserId String  createdAt DateTime @default(now())  updatedAt DateTime @updatedAt }
model SiteMapVersion { id String @id @default(cuid())  siteId String  status String  startedAt DateTime @default(now())  doneAt DateTime?  progress Json @default("{}")  coverage Json @default("{}")  usd Float @default(0)  locations Bytes?  outline String? }
model Demo           { id String @id @default(cuid())  token String @unique  name String  url String  flowKey String  presetId String?  notes String @default("")  ownerUserId String  revokedAt DateTime?  createdAt DateTime @default(now()) }
model EvalQuestion   { id String @id @default(cuid())  demoId String  text String  expect Json  }
model EvalRun        { id String @id @default(cuid())  demoId String  startedAt DateTime @default(now())  doneAt DateTime?  score Json @default("{}")  rows Json @default("[]")  usd Float @default(0) }
```

## Build order

1. Settings schema + presets (lab reads presets). 2. Map jobs + map page. 3. Demos: list, bookmarklet, demo page, `agent.js` with soft navigation. 4. Eval runner. Each step: `vite build`, tests, and a check in a browser.

## Open

- Chromium on the production server (for JS-heavy sites). Without it the mapper skips rendering and says so.
- The SDK must be published (or the demo bundle built from the local SDK at deploy time).
