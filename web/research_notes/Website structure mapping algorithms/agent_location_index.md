# Agent location index: how web agents map WHERE things are on a site

Note: this was a short pass with only a few searches and fetches. Claims drawn from memory and not checked in this session are marked "(unverified)" or listed under Gaps.

## Do web agents precompute site graphs, and what representation do they use?

### Takeaway
Agent research in 2025–2026 has moved from purely reactive agents (which act on the accessibility tree, DOM, or set-of-marks screenshots one step at a time) to an offline exploration phase that builds a reusable per-site graph of states and actions. At run time the agent retrieves the right node and jumps straight to it. WebNavigator reports a 72.9% success rate on WebArena multi-site tasks with this approach.

### Cited Findings
- WebNavigator (arXiv 2603.20366, Mar 2026) works in two phases. Offline, a heuristic explorer that "costs zero tokens" builds an Interaction Graph (nodes are page states, edges are actions). Online, the agent runs a "Retrieve-Reason-Teleport" step. The authors call the problem it solves "Topological Blindness." Reported results: 72.9% success on WebArena multi-site tasks, "more than doubles enterprise-level agents," and claimed state of the art on WebArena and OnlineMind2Web. — [arXiv](https://arxiv.org/abs/2603.20366)
- WebChallenger (arXiv 2606.10423, Jun 2026) runs a deterministic depth-first traversal of a site's pages and clickable elements. It deduplicates elements, restores state by reloading the URL from before the click, and stores the result as reusable per-site memory. (From a search snippet; I did not read the full paper.) — [arXiv](https://arxiv.org/pdf/2606.10423)
- Go-Browse (Gandhi & Neubig, 2025) treats web data collection as graph search. Starting from the site's root URL, it builds a graph of visited URLs step by step. — [arXiv](https://arxiv.org/abs/2506.03533)

### Inferences
- A precomputed "site map" holding page URL + element + the action path to reach it is the approach with the strongest current evidence. Reactive agents such as SeeAct, WebVoyager and browser-use rediscover the structure every time they run (characterisation unverified in this session).

### Gaps
- I did not verify the specific representations used by Mind2Web, WebVoyager, Agent-E, SeeAct, AutoWebGLM, WebDreamer, Agent Workflow Memory, Skyvern, browser-use, Operator or Mariner. My recollection is that they use the DOM or accessibility tree and/or screenshots with set-of-marks, and that none publishes a precomputed site graph. Treat that as unverified.

## How should a section be anchored so it survives layout changes?

### Takeaway
Anchor sections with semantic, user-facing locators: role + accessible name, label, text, and heading. Use test IDs where you control the markup. Avoid CSS/XPath paths and positional indices, which Playwright explicitly calls brittle.

### Cited Findings
- Playwright recommends locators in this priority order: getByRole, then getByText, getByLabel, getByPlaceholder, getByAltText, getByTitle and getByTestId. CSS and XPath "can break when the DOM structure changes," and nth()/first()/last() are discouraged. — [Playwright docs](https://playwright.dev/docs/locators)
- Role locators are "the closest way to how users and assistive technology perceive the page." Test IDs are "the most resilient way of testing." — [Playwright docs](https://playwright.dev/docs/locators)

### Inferences
- A good stored anchor would combine several signals: page URL, the heading path (for example h2 "Fees" > h3 "Hostel"), the role+name of the target element, the heading id if one exists, and a text fragment (#:~:text=) as the deep link a user can follow. At resolve time, try each one in order.

### Gaps
- I did not fetch the W3C/WICG text fragments spec, VIPS, or the self-healing selector literature in this session.

## How do site search crawlers record hierarchy and location?

### Takeaway
The Algolia DocSearch crawler turns each page into records keyed by a heading hierarchy (lvl0–lvl6) plus content, built from CSS selectors. This is a ready-made "section-level location index" pattern.

### Cited Findings
- `recordProps` maps lvl0 (required, uses a selectors object), lvl1 (required), lvl2–lvl6 (optional) and `content` (required, for example "main p, main li"). Results show breadcrumbs from hierarchy.lvl0 to lvl6. `aggregateContent` groups content under its heading, and `indexHeadings` controls whether headings get their own records. Records can also carry `pageRank` and custom variables. — [Algolia DocSearch record extractor](https://docsearch.algolia.com/docs/record-extractor/)

### Inferences
- Copying this schema (url + anchor + hierarchy lvl0..n + content + type tags such as form/table/download) gives embedding retrieval an index that also carries location information.

### Gaps
- The page I read does not document how the anchor/URL field is stored. I believe records carry `url` with the nearest heading's #anchor, but that is unverified. I did not cover llms.txt or Elastic crawler hierarchy.

## How are states behind interactions reached?

### Takeaway
Crawljax infers a state-flow graph by firing events and detecting changes in the DOM. This lets it index states that have no URL of their own (tabs, AJAX views). Recent agent explorers (WebChallenger, WebNavigator) apply the same idea and record how to restore each state.

### Cited Findings
- Crawljax dynamically infers a state-flow graph of UI states from client-side changes, without needing a URL for each state. The graph can be used to generate a static multi-page version of the app. — [Mesbah et al., TWEB](https://people.ece.ubc.ca/amesbah/resources/papers/tweb-final.pdf); [ICSE09](https://people.ece.ubc.ca/amesbah/resources/papers/icse09.pdf)
- WebChallenger restores state by reloading the URL from before the click and replaying. — [arXiv](https://arxiv.org/pdf/2606.10423)

### Inferences
- For each index entry, store a "reach path": the URL plus an ordered list of actions (click tab "Fees", for example), each given as a semantic locator.

### Gaps
- I did not research handling of logins or multi-step forms specifically.
