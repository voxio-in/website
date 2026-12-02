# Reading a page that opened in a new tab (superseded by MULTI_TAB_PLAN.md, 2026-11-24)

Status: planned, not built. Today she says a page "opened in a new tab" and can't read it. For a
university's admissions status she quotes "What the site states about admissions" from the map, with its
source (see `scripts/webnav-lab/visit.mts`).

## The problem

A link to another subdomain of the same site (JECRC's application portal on `jecrcuapplication.…`) opens in
a new tab (`handlers.ts` `navigate`: same site, other origin → `window.open`). The call stays in the
first tab. The new tab's page never reaches the agent, so she can't read "Applications closed" or the form's
fields, and can't fill it.

## Not a resume

A resume moves the call to a new page in the same tab (the page reloads, the call rejoins). Here both tabs
stay open and the call doesn't move. The second tab joins the same call as a **silent page reader**.

## How it would work

1. **SDK, opening tab:** when `navigate` opens a new tab, it creates a one-time `tab_token` (a random id, tied
   to the session) and appends it to the URL as a hash (`#vx-tab=<token>`). The hash is never sent to the server.
2. **SDK, new tab:** the widget on that page sees `#vx-tab=…`, removes it from the address bar, and opens
   a **reader** connection: a data channel only, with no microphone and no audio. It joins the session with
   the token. It sends `page_snapshot` messages (with `tab: "<token>"`) and runs the web actions sent to that tab.
3. **Backend (voicebot):** `rtc_actions_` keeps one snapshot per tab. A reader connection can't speak or
   hear; it only adds a page. Tokens expire with the session and are single-use.
4. **Agent input:** the page block lists both tabs: `PAGE (this tab)` and `PAGE (other tab: portal)`. Each
   action may carry `"tab": "other"` to run there (fill the portal's form, read its status).
5. **Island:** the second tab shows a small "Voxio is reading this tab" pill with Stop, so the visitor
   knows and can end it.

## Safety

- Same site only (`sameSite()`, shared second-level domains such as edu.in are handled). Another site never
  gets a reader.
- The gate still applies in the reader tab: no passwords, OTPs or payments, and a yes before submitting.
- Closing either tab ends that tab's reader. Stop in either tab hushes the call.

## Work

- SDK: token on new-tab `navigate`; reader mode in the widget (data channel, snapshot watcher, runner;
  no audio); island pill. Tests for the token, reader mode and actions sent to a tab.
- Backend (needs a deploy): reader join, snapshots per tab, the `tab` field on actions, both tabs in
  `web_context_`, prompt lines for the second tab.
- Eval: JECRC "How do I apply?" should open the portal, read "closed" there and say it.
