# Web navigation fixes: SDK plan

As of 2026-11-05. Second phase, after the backend (`WEB_NAV_BACKEND_PLAN.md`, done and reviewed). This plan makes the browser side send what the backend now expects, and fixes the client-side issues (1, 2, 3, 5, 6, 7, 8, 9).

Repo: `D:\vx\voice-bot-sdk` (pnpm workspace). Nothing here is changed yet.

| Package | Files that change |
|---|---|
| `packages/client` | `src/session.ts`, `src/web-actions/{runner,handlers,locate,types}.ts`, new `src/web-actions/{snapshot,overlay,resume}.ts` |
| `packages/widget` | `src/session-element.ts`, `src/chat/chat-logic.ts`, `src/strings.ts` |
| `packages/voxioagent` | re-exports only; version bump to 3.1.0 |

Everything stays inside the embed script. The host site adds nothing.

---

## 0. Contract with the backend (already live server-side)

| Direction | Message | Fields | SDK today |
|---|---|---|---|
| browser → voicebot | `web_action_ack` | `id`, `status`, `reason`, `candidates`, `detail` | sends `id`, `status` only (`session.ts:667`, `runner.ts`) |
| browser → voicebot | `web_action_pending` | `id` | not sent |
| browser → voicebot | `navigating` | `id` | not sent |
| browser → voicebot | `page_snapshot` | `url`, `title`, `items[{label, role, within}]`, `truncated` | not sent |
| SDK → `/rtc/offer/audio` | `resume: true`, `resume_token`, `session_id` | | not sent |
| `/rtc/offer/audio` → SDK | `resume_token`, `resumed` | | ignored (`session.ts:463`) |

All new fields are optional on the server, so each step below can ship on its own.

---

## 1. Richer results (issue 2). Size S

Today every handler returns `"ok" | "error"` (`types.ts` `WebActionStatus`), so the server can't tell "not found" from "disabled".

### 1a. `types.ts`
- Add `WebActionResult = { status: "ok" | "error"; reason?: Reason; candidates?: string[]; detail?: string }`.
- `Reason = "not_found" | "ambiguous" | "disabled" | "blocked_origin" | "timeout" | "needs_confirmation" | "unknown_action" | "no_effect"`.
- `WebActionHandler` may return `WebActionStatus | WebActionResult`. A bare string still works, so custom handlers from customers don't break.

### 1b. `handlers.ts`
| Handler | Today | Change |
|---|---|---|
| all `locate` misses | `return "error"` | `{status:"error", reason:"not_found", candidates: nearest(root, a.target)}` |
| `clickAction` disabled (line ~113) | `"error"` | `reason:"disabled"` |
| `navigateHandler` origin not allowed | `"error"` | `reason:"blocked_origin"` |
| `performAction` no handler | `"error"` | `reason:"unknown_action"` |
| `fill` select/option miss | `"error"` | `reason:"not_found"`, candidates = option texts |

### 1c. `locate.ts`
- New `nearest(root, target, n = 8): string[]`: the top-scoring visible interactive names (any score > 0), deduped. These become `candidates`.
- Candidates send page labels to the server just like the snapshot, so apply the same privacy rules (section 4): skip anything inside `[data-voxio-ignore]`, password fields and `cc-*` autocomplete fields. Share one `excluded(el)` helper.

### 1d. `runner.ts` / `session.ts`
- `AckSender` sends the whole result: `{type:"web_action_ack", id, ...result}`.
- `session.ts:667` (manual `webAction` event path): accept a result object too.
- **Keep the event backward-compatible.** `webActionResult` is `[WebActionMessage, WebActionStatus]` (`session.ts:133`), and the widget listens with `(msg, status)` (`session-element.ts:326`). Add the full result as a **third** argument, `[msg, status, result]`, rather than replacing `status`. Otherwise 3.1.0 is a breaking release.

---

## 2. Stricter matching (issue 3). Size M

All in `locate.ts`.

1. **Whole words, in all three checks.** `score()` today tries `startsWith`, `endsWith` and `includes` on normalised strings. "facebook" ends with "book", so it scores 85 through `endsWith` before `includes` is even reached. Apply the word-boundary rule to **all three**:
   - starts with: `(n + " ").startsWith(t + " ")`;
   - ends with: `(" " + n).endsWith(" " + t)`;
   - contains: `(" " + n + " ").includes(" " + t + " ")`.

   Keep the plain substring checks only for scripts without spaces (Japanese, Chinese: detect with `\p{Script=Han}|\p{Script=Hiragana}|\p{Script=Katakana}`).
2. **Score paraphrases properly, then raise the bar.** Today a word-overlap match scores at most 50 (`hits / want.length * 50`), so "book table" vs "Book a table" scores 50. A bar of 70 alone would break every paraphrase. So first:
   - **all** the agent's words present in the name (any order, filler words like "a", "the" and "of" ignored): **75**, minus a length penalty **capped at 5**, so it never drops below 70. Example: "free quote" inside "Get your free quote for home insurance today" must still clear the click bar;
   - partial overlap: stays `hits / want.length * 50`, so at most 50.

   Then pass a minimum from the kind:
   - `click` and `control` (fill, focus): **70**;
   - `look` (scroll_to, highlight): stays 30.
3. **Ambiguity.** In `pick()`, keep the top two. If `best.s - second.s < 10` and neither contains the other, return `ambiguous` with both names instead of an element. `findOnce` returns `{el} | {ambiguous: [a, b]}`. Handlers turn that into `reason:"ambiguous"`, `candidates:[a, b]`.
4. **Prefer real controls.** Add +10 for `button`, `a[href]`, `input`, `select`, `[role=button|link|tab|menuitem]` over text nodes with the same score. The `TEXTY` fallback is already second; also give it −10.
5. **Risky clicks: money and destruction only.** In `clickAction`, if the element's name contains a risky word or phrase, require an exact name (below). Risky phrases: pay, buy, purchase, place order, delete, remove, cancel subscription, plus the Hindi equivalents in `strings.ts`.
   - **Don't use a `\b` regex:** `\b` only treats ASCII letters as word characters, so a Hindi pattern like `/\b(भुगतान|हटाएं)\b/` never matches and Hindi buttons would skip the check.
   - Instead, use the same normalise-and-split-on-spaces approach as the scoring: `norm(name)` padded with spaces contains `" " + norm(phrase) + " "`. This works for every script that uses spaces.

   - **Fix `norm()` for Hindi first.** `norm()` replaces `[^\p{L}\p{N}]+` with a space. Devanagari vowel signs (ु, ा, ें) are marks (`\p{M}`), so "भुगतान" becomes "भ गत न", a word split into fragments. Matching stays consistent because both sides break the same way, but word counts in scoring (the "all words present" rule, filler words) become wrong for Hindi. Keep marks: `/[^\p{L}\p{M}\p{N}]+/gu`, and strip only the Latin accents (`̀-ͯ`) as today.

   When a risky phrase is found, require an **exact name**: `norm(nameOf(el)) === norm(target)`. Don't check the score: the +10 for real controls (step 4) can lift a near-match of 90 to 100. Leave `submit`, `send` and `confirm` out: they cover nearly every ordinary form ("Send message", "Submit enquiry"). If it's not exact, return `reason:"needs_confirmation"`. The agent prompt already asks first; this is the backstop.

Tests: extend `packages/client/test/web-actions.test.ts` with "Book" vs "Facebook", "book table" vs "Book a table" (must pass), two "Book" buttons in different cards, "Delete" requiring an exact match, and "Send message" working without one, a Hindi risky button (e.g. "भुगतान करें") requiring an exact match, "free quote" clicking "Get your free quote for home insurance today", "Delete" not passing as "Delete all" via the control bonus, and "Facebook" never matching "book" through starts with, ends with or contains.

---

## 3. "One moment" signal (issue 6). Size S

- `locate()` gets an `onSlow` callback. At **1500 ms** without a match it calls it once.
- `runner.ts` `drain()` passes `onSlow = () => send({type:"web_action_pending", id})`.
- The server speaks the line and extends the wait by 4 s, so raise the SDK's own find timeout to match. `findTimeoutMs` default 4000 → **8000** when a `pending` was sent, capped by `action.timeout`.
- **Smarter waiting:** right after a `navigate` or a click that changed `location.pathname`, wait for `document.readyState === "complete"` plus 300 ms with no DOM mutations (a `MutationObserver`) before the first search. Cap it at the action's timeout.

---

## 4. Page snapshot (foundation A). Size M

New `src/web-actions/snapshot.ts`.

### What it collects
- `url`: `location.pathname + location.search` (no host, no hash).
- `title`: `document.title`.
- `items`: visible, in-viewport-or-near interactive elements (`INTERACTIVE` from `locate.ts`) plus headings `h1–h3`.
  - `label`: `nameOf(el)`, trimmed to 80 characters.
  - `role`: `button | link | input | select | checkbox | tab | heading | …`.
  - `within`: the nearest card/row/dialog heading, via the same logic as `scopeFor`, reversed.
- Caps: **150 items**, **6 KB** JSON. Set `truncated: true` when cut.

### Privacy (must have)
- Never include **values** of inputs, only their labels.
- Skip `input[type=password]`, anything with `autocomplete` of `cc-*`, and elements inside `[data-voxio-ignore]`.
- Hosts can exclude regions with `data-voxio-ignore`.
- **Labels can still be personal.** Leaving out values doesn't cover headings like "Hi Ayush" or order numbers, and those reach the server. The README must tell site owners to put `data-voxio-ignore` on account areas, order details and anything showing a name.

### When to send
- On session `connected`.
- After each action completes.
- After URL changes: patch `history.pushState`/`replaceState` and listen to `popstate`, so SPAs are covered. SPAs often patch these too, so:
  - the wrapper always calls the version that was there before (the site's own);
  - on stop, restore that version only if ours is still the installed one. If something patched over ours, leave it, and make ours a no-op through a flag.
- On DOM changes, debounced to **1 s** and only when the item list actually changed (compare a hash).
- Never more than once per second.

### Wiring
- `session.ts`: `private snapshot?: SnapshotWatcher`, started when the data channel opens and `webActions.enabled !== false`, stopped in `end()`.
- New option `webActions.snapshot?: boolean` (default true).

---

## 5. Navigation and resume (issue 1, foundation C). Size L

### 5a. Soft navigation first (`handlers.ts` `navigateHandler`)
On an ordinary multi-page site, clicking the link *is* a full page load, so resume state must be saved before the click, not after.

**Same origin only.** The other origin's page can't read this tab's sessionStorage. So for a target on another origin (allowed through `allowedOrigins`), skip saving resume state and the `pagehide` hook: send the normal `ok` ack and let the call end with the page. The README must say a call can't continue onto another domain.

1. **Always first:** save resume state with `expected: true` (5b), and register a one-time `pagehide` listener that sends `{type:"navigating", id}`. The server counts that as the ack.
2. Look for an `a[href]` on the page whose resolved URL equals the target. **Skip** links with `target="_blank"` or `download`.
3. If found, `.click()` it. Wait up to 1.5 s:
   - the page unloads (multi-page site): `pagehide` has sent `navigating`; nothing else to do;
   - `location.href` changed with no unload (SPA router): remove the `pagehide` listener, clear `expected`, and send the normal `ok` ack.
4. No link, or nothing changed: `location.assign()`. `pagehide` sends `navigating`.
5. Handlers need `send`, so `WebActionContext` gets `send(payload)` and `actionId`.

`navigating` is sent from `pagehide` while the data channel is still open. It's best-effort. If it's lost, the server times out the action, but the resume itself still works: it only needs the saved token.

### 5b. Resume state (new `src/web-actions/resume.ts`)
- **sessionStorage** key `voxio_resume`: `{session_id, resume_token, at, base_url, flow}`.
  sessionStorage is per-tab and same-origin, which fits: a navigate is same-origin by default (`allowedOrigins`).
- **New code:** `session.ts:463` ignores `answer.resume_token` today. Read it there and keep it on the session (`this.resumeToken`).
- The token is single-use and the server issues a new one on every answer. Rewrite sessionStorage on **every offer answer**, so an *unexpected* reload (user presses F5) can also resume. Mark `expected: true` when it's our `navigate`.
- **Duplicate tab:** Chrome's "Duplicate tab" copies sessionStorage, so both tabs try to resume. One gets the call; the other's token is already used, so it gets `resumed: false` and quietly starts a new conversation. That's acceptable; add a test for it.
- Clear it on `end()` with reason `user` (the visitor hung up) and when it's older than `resume-grace` (30 s).

### 5c. Rejoining (`session.ts` `negotiate`)
- If resume state exists and is fresh, add `resume: true` and `resume_token` to the offer body.
- Read `answer.resumed`:
  - `true`: emit `resumed`; don't play a greeting locally.
  - `false`: emit `resumeFailed`; the widget shows "Started a new conversation".
- The server also needs normal auth when the resume fails, so keep sending the auth headers.

### 5d. Auto-start on the next page (`widget/src/session-element.ts`)
- On load, if `voxio_resume` is fresh and `expected` or under 30 s old, **start the voice session automatically** in resume mode, without a click.
- **On by default**, with an opt-out: `webActions.autoResume: false`. Continuing across pages is the point of the feature.
- **Auth:** the SDK only sends the flow key, so rejoining needs no fresh login token.
- **Consent:** when the site has the widget's consent step turned on (`session-element.ts`), store `consented: true` in `voxio_resume`, and skip the dialog on auto-resume. Otherwise it would pop up mid-call on the new page.
- **Browser limits (risk):**
  - the mic: `getUserMedia` succeeds without a click only if permission was already granted for the origin. It was, on the previous page, unless it was a one-time grant (Safari/Firefox can do this);
  - agent audio autoplay: Chrome allows it while the page captures the mic, but Safari can block it. Detect a blocked `play()` and show a "Tap to continue" pill that resumes on tap.
- Show a "Reconnecting…" state in the widget during this.

### 5e. Don't end the session on unload
- Voice: the client doesn't call delete on unload, and the server grace period handles it. Check that `end()` isn't fired from a `pagehide` path; there is none today.
- Chat (`widget/src/chat/chat-logic.ts:134,152`): `beforeunload` → `deleteSession()` and `initSession()` → `removeItem(HISTORY)`.
  - On `beforeunload`, skip `deleteSession()` when `voxio_resume.expected` is set.
  - In `initSession()`, keep the history when resuming; remove it only on a fresh start.
  - Chat has no server grace; the agent keeps the session in Redis anyway, so skipping the delete is enough.

### 5f. Unexpected drop vs reload
- `onConnectionState` (`session.ts:524`) already reconnects on `failed`. Make `reconnect` send `resume: true` with the **latest** token (`this.resumeToken`, the one from the most recent answer), so it attaches to the same server session instead of starting a new one.

---

## 6. Visible control (issue 5). Size M

New `src/web-actions/overlay.ts`. One shadow-DOM host appended to `document.documentElement` with `z-index: 2147483647` and `pointer-events: none` (except the bar), so host CSS can't reach it and it never blocks the page.

| Part | Behaviour |
|---|---|
| **Agent cursor** | Glides from its last spot to the target (`getBoundingClientRect`), 350 ms, pauses 300 ms, then a ripple on click. Respect `prefers-reduced-motion`: jump with no glide. |
| **Bar** | "Assistant is guiding you · Stop" while any action is queued or running. Shows "Finding 'Book'…" after `pending`. |
| **Stop** | Clears the runner queue, sends `{type:"web_action_ack", id, status:"error", reason:"stopped"}` for the running one, and emits `stop` so the session can send an interrupt (same as barge-in). Add `"stopped"` to the backend's reasons list. |
| **Take-over** | A real user `wheel`/`pointerdown`/`keydown` while actions are pending pauses the runner and shows "Carry on?" (Yes / Stop). Count only `event.isTrusted` events: `click` and `fill_field` dispatch synthetic events, which must not pause the runner mid-action. |
| **Undo** | `fill_field` stores the previous value per element (last 10). Expose `session.undoLastFill()`. A server message to trigger it can come later. |

Options: `webActions.overlay?: boolean` (default true), `webActions.cursor?: boolean` (default true).

**Theming:** the cursor, bar and highlight ring use the existing primary colour and dark/light settings from `theme.ts`. No new theme options.

**Strings:** the bar's texts go in `strings.ts` for `en` and `hi` (the only locales; about four strings). Japanese needs a full `ja` locale for all widget text, which is a separate piece of work.

---

## 7. Highlights that are always visible (issue 9). Size S

Replace the outline-on-element (`HIGHLIGHT_CSS`, `flash()`) with the overlay:
- Draw a rounded ring in the overlay layer at the element's rect. Follow `scroll`/`resize` with `requestAnimationFrame` while it shows. This can't be clipped by `overflow:hidden` or covered by the host's z-index.
- **Sticky headers:** before `scrollIntoView`, find `position: fixed|sticky` elements at the top of the viewport and use their height as `scroll-margin-top` (set inline for the duration, then removed).
- **Widget overlap:** if the target's rect intersects the widget, move the widget to the opposite corner for the action (widget exposes `setDock()`); on narrow screens (< 640 px) collapse it to the bubble.
- Keep `data-voxio-highlight` on the element too (harmless, and some hosts style it).

---

## 8. Iframes and shadow DOM (issue 7). Size M

`locate.ts` `findOnce`:
- **Open shadow roots:** walk `el.shadowRoot` recursively when collecting the pool. Use a `TreeWalker` with a 2,000-node cap for speed.
- **Same-origin iframes:** for each `iframe` whose `contentDocument` is readable (try/catch), search its body too. Coordinates for the overlay add the iframe's rect.
- **Cross-origin iframes:** can't be searched. If the target matches the iframe's `title` or `aria-label`, or a known host (`calendly.com`, `js.stripe.com`, `google.com/maps`), highlight the whole frame and return `{status:"error", reason:"cross_origin_frame", detail: host}`. The agent then guides by voice. **Never** try to automate payment frames.
- Add `"cross_origin_frame"` to the backend's reasons and to the prompt's failure section.

---

## 9. Rich text editors (issue 8). Size S

`handlers.ts` `fill()`, the `contenteditable` branch (today `el.textContent = value`, which React editors ignore and which breaks their state):
1. `el.focus()`, select all its contents (`Selection` + `Range`).
2. `document.execCommand("insertText", false, value)`. It's deprecated but still works in all major browsers and fires `beforeinput`/`input`, which Quill, Draft, ProseMirror, Lexical and Slate handle.
3. If `execCommand` returns false, dispatch an `InputEvent("beforeinput", {inputType:"insertText", data:value})` and then the same `input`.
4. **Verify:** read `innerText` back after one animation frame. If it doesn't contain the value, return `{status:"error", reason:"no_effect"}`.

Also apply the read-back check to normal inputs: some masked inputs reject `setValue`.

---

## 10. Order and size

| Step | What | Section | Size | Depends on |
|---|---|---|---|---|
| 1 | Reasons + candidates in acks | 1 | S | — |
| 2 | Stricter matching + ambiguity + risky-click guard | 2 | M | 1 |
| 3 | `pending` + smarter wait | 3 | S | 1 |
| 4 | Page snapshot | 4 | M | — |
| 5 | Soft navigation + `navigating` + resume + widget auto-start | 5 | L | — |
| 6 | Overlay: cursor, bar, Stop, highlights | 6, 7 | M | — |
| 7 | Rich editors | 9 | S | 1 |
| 8 | Shadow DOM + iframes | 8 | M | 1, 6 |

Steps 1–4 make the backend work already done take effect. Step 5 is the largest and needs testing in Chrome, Safari and Firefox because of the mic and autoplay rules.

## 11. Testing

- Unit (`vitest`, happy-dom, as configured in `vitest.config.ts`): `score` word boundaries, ambiguity, `nearest`, snapshot privacy (no values, no password fields), contenteditable read-back.
- An example page in `examples/` with: duplicate "Book" buttons in cards, a sticky header, a Quill editor, a same-origin iframe, an SPA route and a full-reload link. Use it for manual and Playwright checks.
- Resume: Playwright on Chromium and WebKit, covering the agent navigate (full load), F5 mid-call, and the grace expiring (35 s wait gives `resumed: false`).

## Backend follow-ups found while planning

- Add reasons `stopped` and `cross_origin_frame` to the prompt's failure section (`web_navigation.md`) so the agent words them well. `rtc_actions_.py` already passes any `reason` through, cut to 40 characters.
- Chat (text) sessions have no grace period or resume token; they rely on the agent session staying in Redis. That's fine, but `process_input` from a resumed chat must reuse the stored `session_id`.

## Before starting

- **Commit the backend first.** The voicebot changes for resume, `pending`, `navigating` and snapshots are uncommitted in `vx-backend-monorepo`. Commit them (separately from the live-takeover work) so the SDK is tested against a fixed version.

## Decided

- Auto-resume: on by default, opt-out `webActions.autoResume: false`.
- Theming: existing `theme.ts` primary colour and dark/light only.
- Languages: `en` and `hi` now; `ja` only as a full locale later.
