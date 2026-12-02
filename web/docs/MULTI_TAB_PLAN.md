# Multi-tab: she walks with the visitor to another tab

**Status:** built 2026-11-24 (SDK + voicebot), tested locally (SDK 435/435, `voicebot/tests/test_tabs.py` 7/7). Not yet
run on the server or a live call. Ships with the single SDK release. Replaces `NEW_TAB_READING_PLAN.md`.

## What she does now

| # | Ask | How |
|---|---|---|
| 1 | She knows a new tab opened | Her clicks: caught as before, and a sister-site tab now says "the call moves there with the visitor". Every snapshot carries `tab: {id, title}`; a snapshot from another tab id gives her "The visitor switched tabs: from A to B" once. |
| 2 | She can read it | The call itself moves to the new tab, so she reads and acts on that page like any page. |
| 3 | Pause on tab 1, continue on tab 2 | Same origin: `tabs.ts` hand-over (BroadcastChannel), as before. **Sister site (another subdomain):** the link carries a one-time token (`#vx-tab=<token>~<session>`, or `?vx-tab=` when the address has a hash). The new tab removes it from the address bar and, once it is in front, rejoins the same call with it (a resume). The server tells the old tab `moved`; it lets go without reconnecting. |
| 4 | Back to tab 1, she knows both | `moved` carries a return token: when the visitor is on tab 1 again (in front for 400 ms) it takes the call back. The server keeps the last page of each tab (up to 6): her turn gets `OTHER TABS (not in front, read only …)` with each one's page. |
| – | Visitor on a tab she can't see | Another site, or a page without the SDK: tab 1 hidden and nothing took the call → her turn says "The visitor is on another browser tab you cannot see …". |

## Pieces

- **SDK** `packages/client/src/tabmove.ts`: `withMark`, `takeMark`, `markSister`, `tabId`.
  `session.ts`: asks `{type:"tab_token"}` on every channel open and after each use; while live, a capture listener on
  click/auxclick and a `window.open` wrapper add the token to sister-site links (put back right after, the page's own
  link stays clean); `navigate` to a sister site uses it too; `moved` → let go, wait for the tab to be in front again;
  a page opened with the token rejoins (in front: saved for the widget's auto-rejoin; behind: when it comes to front).
- **Voicebot** `session/session_.py`: `_handle_tab_token` (a resume token, at most 30 per call), `attach()` tells the
  old, still open connection `moved` with a return token before closing it; visibility sets `away`.
  `actions/web_context_.py`: per-tab pages, the switch note, `OTHER TABS`, `away`; prepended to the page block.

## Limits / where it can break

- Only where the SDK is embedded (with the same flow) and the same site (`sameSite`). A third-party portal: she knows
  only that the visitor is away.
- The move is a resume: about 1–2 s of reconnect; a sentence in progress is cut.
- She acts only on the tab in front; other tabs are read-only memory of when the visitor left them.
- Two new tabs opened before switching: each link gets its own token (single use, a fresh one is asked after each).
  A link clicked before the fresh token arrives isn't marked: that tab falls back to "away".
- Sites whose router rejects an unknown `?vx-tab=` parameter (rare; only when the address already has a hash).
- `away` also shows when the visitor just switches to another app (the tab is hidden either way).

## Tests

- SDK `test/multi-tab.test.ts`: marker round trip, rejoin with the token, only sister links marked and single use, the
  visitor's click carries it and the link is restored, snapshot tab id, `moved` → no reconnect → takes it back on return.
- Voicebot `tests/test_tabs.py`: per-tab memory and switch note, same tab ≠ switch, away, old snapshots, 6-tab cap,
  token cap, `moved` with a return token. Server: `bash tests/idle_server_check.sh` (step 3b); live: `[TABS]` lines.
