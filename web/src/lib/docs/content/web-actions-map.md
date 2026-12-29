The agent can only see the page the visitor is on. To answer “where do I change my address?”, it has to know the others too. While people use your site with the agent, it learns which pages there are and what is on them.

## How it learns

Pages are noted as visitors open them: titles, menus, headings, forms and the names of buttons. What people type is never noted. The map belongs to your account and is used only for your agents.

The next visitor gets a straight answer:

@talk
Visitor: Where can I change my address?
Agent: That’s in your account, under Delivery. Shall I open it?

## Settings

@set siteMap | Learn this site | `true`, `false` or an address | `true` | Goes in `webActions`. An address sends the notes somewhere else, on a `voxio.in` server or your own computer.
@set siteKnowledge | Use what it learned | `true` or `false` | `true` | Goes in `webActions`. With `false`, it only knows the page in front of it.

## Map the whole site at once

With `explore: "map"`, the agent doesn’t wait for visitors. VoxioAgents reads your public pages first, which takes two or three minutes. Meanwhile the agent helps with the page that is open. This only works for domains listed in [`site-domains`](web-actions#site-domains).

How it behaves if something isn’t on the map is set with [`explore`](web-actions#explore).

## Keep pages out

For one page, put this in its `<head>`:

```html
<meta name="voxio" content="nomap">
```

A page with `<meta name="robots" content="noai">` is left out as well. To hide only a part of a page, use [`data-voxio-ignore`](web-actions-sees#hide-a-part).

## For developers

If your own tool maps the site, `session.learning({ fetched: 12, known: 40 })` shows the progress on the bar. Add `etaS` for the seconds left. `session.learning(null)` hides it.

These are exported from `voxioagent/client`, to see what would be noted or to send it yourself:

| Name | What it gives you |
|---|---|
| `observe(document)` | What would be noted about this page. `elements` are the buttons and fields, `loggedIn` says if the visitor seems to be signed in |
| `pageShape(document)` | Only its structure |
| `pageStructureHash(document)` | A short code that changes when the structure does |
| `mapPageKey(url)` | The name under which a page is kept, without ids |
| `navIndex(document)` | The links in its menus |
| `optedOut(document)` | Has this page asked to be left out? |
| `SiteMapReporter` | Sends notes to VoxioAgents |
| `MapChangeWatcher` | Notices when a page changes while it is open |
| `siteMapUrl(…)` | The address notes are sent to |
