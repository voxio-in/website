# How web-acting AI agents show their activity and hand control to users (researched 2026-11-10)

Note: openai.com and help.openai.com returned HTTP 403, so the OpenAI details below come from secondary sources. Nothing was found for Manus or Browser Use, and NN/g and PAIR primary articles were not reached.

## 1. What each product shows while acting, and how the user stops or takes over

### Takeaway
They all use the same pattern. The tab or page the agent is working on gets a visible marker (glow or border, overlay, or a tab icon). A side panel or chat shows the plan and progress. The user always has Stop and "Take over" or "Give back" controls. Only some products confirm a visible cursor, and the markers differ a lot in how strong they are.

### Cited Findings
- **Gemini in Chrome (auto browse, launched January 2026, rolling out gradually):**
  - An auto browse icon appears on the tab it is using.
  - When it needs you, a notification appears at the top of the browser with a "Check your task" prompt.
  - A "Switch tabs" link appears next to the task in the chat.
  - "Take over task" sits on the task tab, and "Resume" or "Give back task" sits in the chat.
  - There are two Stop icons: the one in the side panel stops browsing, and the one in the text box cancels the whole task. Closing the tab also ends the task.
  - The user reviews Gemini's plan before it starts.
  - Source: [Google Help](https://support.google.com/chrome/answer/16821166?hl=en); dates from [The Register 2026-01-29](https://www.theregister.com/2026/01/29/chrome_gemini_pane/)
- **Claude in Chrome:**
  - The mode is chosen from a drop-down on the chat input: Manually approve (formerly "Ask before acting"), Automatically approve (a safety review runs on each action; this is the default in the Cowork panel), or Skip all approvals.
  - In the classic panel, the user approves a plan first, and Claude only uses the sites listed in it.
  - Source: [Anthropic support](https://support.claude.com/en/articles/12902446-claude-in-chrome-permissions-guide)
  - The help page does not describe an emergency stop control.
  - An orange edge glow with a "Claude is working…" badge is described only by a third-party clone ([Chromium Bridge](https://mcpservers.org/servers/dashi96/chromium-bridge)), so it is unverified.
- **Perplexity Comet:** while the agent acts, the page shows a blinking blue border. A reviewer could not find a reliable way to switch between Assistant and Agent modes. Source: [review roundup](https://eesel.ai/blog/perplexity-comet-reviews) (an aggregator, so lower confidence)
- **ChatGPT Atlas agent mode (October 2025):**
  - The agent runs with a "sparkle overlay effect" ([Simon Willison 2025-10-21](https://feeds.simonwillison.net/2025/Oct/21/introducing-chatgpt-atlas/)).
  - Watch Mode was introduced in OpenAI's security post of 2025-10-22. This is reported secondhand ([search summary via vantaige](https://vantaige.io/ai-tool/chatgpt-atlas)).
- **ChatGPT agent and Operator:**
  - Users can interrupt, pause or stop the agent, and can take over the browser. Takeover is recommended for entering sensitive data.
  - Descriptions of "watch mode" conflict between sources: some say it pauses the agent when the user goes inactive, others say it requires supervision on sensitive sites.
  - Sources: [VentureBeat](https://venturebeat.com/ai/openai-unveils-chatgpt-agent-that-gives-chatgpt-its-own-computer-to-autonomously-use-your-email-and-web-apps-download-and-create-files-for-you), [Kommunicate 2025-09](https://www.kommunicate.io/blog/chatgpt-agent-mode/)
- **Microsoft Edge Copilot Actions (preview July 2025, expanded 2025-10-23, US only):**
  - It acts through clicks, scrolling and typing.
  - The tab it works in shows a cursor icon in the tab menu.
  - The user can take control of the tab to enter personal or payment details.
  - Stopping an action stops screenshots.
  - Sessions are saved in history so the user can review what it did.
  - Source: [Microsoft support](https://support.microsoft.com/en-gb/topic/copilot-actions-in-edge-5ed5e17e-42df-40a3-984a-20420eba86e2)
  - Copilot Mode shows "clear visual cues" when Copilot is viewing content or listening. Source: [Edge blog 2025-07-28](https://blogs.windows.com/msedgedev/2025/07/28/introducing-copilot-mode-in-edge-a-new-way-to-browse-the-web/)
- **Opera Neon "Do":** reviewers say it cannot be steered mid-task, so the user just watches it make mistakes. Opera says some safeguards, such as pausing for approval, were not yet enabled. Sources: [AIChief](https://aichief.com/news/opera-neon-review-three-ai-agents-one-confusing-browser/), [remio](https://www.remio.ai/zh/post/opera-neon-评测：ai-浏览器的令人困惑的未来)

### Inferences
- The common baseline is:
  - a marker on the page or tab saying "the agent is in control";
  - a running log or plan in a side surface;
  - Stop;
  - Take over / Give back.
- Gemini separates "stop browsing" from "cancel task", which is a useful distinction.

### Gaps
- Manus, Browser Use and Copilot Vision were not researched. No reliable source was found for them.
- The exact current UI of OpenAI's agents was not checked: OpenAI's pages returned 403.

## 2. How confirmations are presented, and what users think of how often they come

### Takeaway
Confirmations appear inline in the side panel or chat as Allow/Deny cards, with options scoped to one action or to the whole site. Purchases, sending messages, logins and deleting data always need confirmation. The loudest user complaints are about slowness and unreliability, not about having too many confirmations.

### Cited Findings
- **Gemini** confirms before:
  - starting a task;
  - sending communications;
  - changing data;
  - submitting forms;
  - scheduling;
  - accessing sites with financial or health data;
  - using Password Manager or Sign in with Google.

  It may also ask the user to take over for payment, accepting terms, or creating accounts. Source: [Google Help](https://support.google.com/chrome/answer/16821166?hl=en)
- **Claude** shows a "New permissions required" prompt with three options: Allow this action, Always allow on this site, or Decline. In the Cowork panel the options are "Allow all for this website", "Allow this time only", or Deny.
  - Some actions always need approval: changing permissions, granting authorizations, entering sensitive info, and permanent deletes.
  - Some actions are banned outright: purchases, account creation, trades, and following instructions found in web content.
  - Source: [Anthropic support](https://support.claude.com/en/articles/12902446-claude-in-chrome-permissions-guide)
- **Comet** added a visual confirmation layer before sensitive tasks after security problems. In one test it filled in a booking and then waited for the user to check it. Sources: [eesel](https://eesel.ai/blog/perplexity-comet-reviews), [Windows Central](https://www.windowscentral.com/artificial-intelligence/perplexity-comet-browser-serious-security-flaws)
- **Slowness:**
  - Atlas's agent was called "painfully slow": per a Verge test cited secondhand, about 10 minutes to add 3 items to an Amazon cart, against roughly 45 seconds for a human. It also claimed a booking it never finished. Source: [Futurism](https://futurism.com/?p=402026)
  - Neon's Do was slower than doing the task by hand ([AIChief](https://aichief.com/news/opera-neon-review-three-ai-agents-one-confusing-browser/)).
- **Watching as the main safety net is criticised:** Willison says the main defence against prompt injection is expecting users to watch the agent at all times ([Simon Willison](https://feeds.simonwillison.net/2025/Oct/21/introducing-chatgpt-atlas/)). Microsoft likewise tells users to "closely monitor" ([MS support](https://support.microsoft.com/en-gb/topic/copilot-actions-in-edge-5ed5e17e-42df-40a3-984a-20420eba86e2)).

### Inferences
- Per-site "always allow" is the industry's answer to confirmation fatigue: it acts as a ratchet toward more autonomy.

### Gaps
- No quantitative data or good Reddit/HN threads were found specifically on users finding confirmations too frequent.

## 3. Trust and control patterns that research recommends

### Takeaway
Research recommends:
- show what the agent is doing without forcing the user to micromanage it;
- ask when a choice is ambiguous;
- make it cheap to correct or dismiss the agent;
- let autonomy grow over time.

### Cited Findings
- **Apple study (February 2026) of computer-use agent interfaces:** users want insight into what the agent is doing, but not micromanagement. When a choice is ambiguous, they prefer the agent to pause and ask rather than guess. Source: [heise](https://heise.de/-11176410)
- **Showing reasoning and actions** lets users spot unsafe behaviour, intervene, and calibrate their trust. Source: [arXiv 2512.00742](https://arxiv.org/html/2512.00742v1)
- **Too much control can reduce agency** when it overwhelms people. Source: [arXiv 2603.00089](https://arxiv.org/pdf/2603.00089)
- **Unintended consequences** in human–GUI agent web browsing are characterised in [arXiv 2505.09875](https://arxiv.org/pdf/2505.09875).
- **Microsoft HAX:** 18 guidelines (CHI 2019), validated with 49 practitioners against 20 products ([MSR](https://www.microsoft.com/en-us/research/publication/guidelines-for-human-ai-interaction/)). The guideline names below come from my own knowledge, because the text was not fetched:
  - "make clear what the system can do";
  - "support efficient invocation, dismissal and correction";
  - "scope services when in doubt";
  - "make clear why the system did what it did";
  - "convey the consequences of user actions".

### Gaps
- NN/g agent-specific articles were not found directly: third-party summaries claim NN/g figures that could not be verified.
- The Google PAIR guidebook was not fetched.

## 4. What a small on-page widget can borrow

### Inferences (synthesis, not sourced)
- **Mark the page while the agent is in control.** Use a thin animated edge glow (as in Comet's blue border and Atlas's sparkle overlay) plus a visible ghost cursor or element highlight on the target before each click. The cursor matters even more in a widget, because there is no tab icon or side panel.
- **Show a one-line live narration of the current step** in the widget ("Opening Pricing…"), with an expandable step log. This avoids "can't see what it does" without forcing the user to read everything.
- **Make Stop always visible**, with one tap or a voice "stop". Any user click or scroll on the page should pause the agent, a lightweight take-over. Offer Resume, mirroring Gemini's Take over / Give back.
- **Show approvals inline in the widget**, not as modals, and only for:
  - submitting forms;
  - sending anything;
  - purchases;
  - logins;
  - entering personal data.

  Use "Allow once / Always on this site". Hand payment and credential steps entirely to the user.
- **Speed matters most.** Reviews punished slow agents more than anything else, so a site-scoped widget should have fast, deterministic navigation as its edge.
- **Never act on instructions found in page content**, following Claude's rule.
