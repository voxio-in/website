# Agent action UX: how the wording of batched requests, confirmations, progress and hand-backs affects users (language focus)

Scope note: the coordinator narrowed the scope to language (NLP) only, with no voice or latency. The batching question is kept but looked at through wording: how to ask for several fields at once, how to word confirmations (one summary versus per field), how to word progress and hand-backs, and how each makes users feel. Sources are mostly 2025–2026. Several product pages were reachable only through secondary summaries (the OpenAI Operator page returned 403), and that is noted where it applies.

## 1. How current browser agents handle multi-step tasks and form filling (and the wording they use)

### Takeaway
The leading agents share one pattern: they get approval once, up front, for the plan or the permission, then act without asking per step. They stop only for sensitive or irreversible steps (submit, purchase, send, login/payment, delete). None of the documentation I found describes asking about each field. They show their work as a visible activity log and not as running narration.

### Cited Findings
- Operator (now ChatGPT agent mode): "Before finalizing any significant action, such as submitting an order or sending an email, Operator should ask for approval." — [OpenAI launch, via search snippet](https://openai.com/index/introducing-operator/); it also confirms before reservations and ticket purchases — [Axios](https://www.axios.com/2025/01/23/openai-operator-agent-preview-chatgpt)
- Operator "asks the user to take over when inputting sensitive information… such as login credentials or payment information" ("takeover mode"); the user then hands control back — [OpenAI](https://openai.com/index/introducing-operator/); [Leanware guide](https://leanware.co/insights/openai-operator-guide)
- Claude in Chrome modes: "Manually approve" (formerly "Ask before acting"; asks before each action), "Automatically approve" (the default in Cowork; reviews each action for safety and pauses when needed) and "Skip all approvals" (formerly "Act without asking") — [Claude Help Center](https://support.claude.com/en/articles/12902446)
- Claude classic side panel: proposes a plan listing the sites it may access, with the buttons **"Approve plan"** / **"Make changes"**. After approval it "will not deviate from the stated plan without requesting your permission first." In the Cowork panel, each request instead offers **"Allow all for this website" / "Allow this time only" / "Deny"** — [Claude Help Center](https://support.claude.com/en/articles/12902446)
- In every Claude mode, explicit permission is always needed to enter potentially sensitive information, grant authorizations, change permissions or permanently delete. Downloads still need approval even under "Always allow actions on this site" — [Claude Help Center](https://support.claude.com/en/articles/12902446)
- Perplexity Comet: when a task needs clicking, filling forms or extracting data, the assistant "asks for your go-ahead," and that choice then holds for the rest of the task — [TechRadar](https://www.techradar.com/ai-platforms-assistants/gemini/perplexity-upgrades-comet-to-multitask-across-your-tabs); [AlternativeTo](https://alternativeto.net/news/2025/11/perplexity-comet-assistant-adds-advanced-multitasking-and-user-permission-controls). Comet also asks before logging in or completing a purchase — [CreateWith](https://www.createwith.com/tool/perplexity/updates/perplexity-updates-comet-with-more-transparent-assistant-controls)
- In one user's account of Comet, the agent filled dates and personal information on a parking site, then asked the user to review before submitting. This is the "batch fill, then one review" pattern — [Business Ghana](https://www.businessghana.com/site/news/Technology/330872/Perplexity-launches-Comet-an-AI-powered-web-browser)
- Gemini in Chrome "auto browse" launched on 2026-01-28 (Gemini 3) and can scroll, click, type and navigate. This comes from a secondary timeline only — [nohackspod](https://nohackspod.pages.dev/blog/agentic-browser-landscape-2026)
- Copilot Actions in Edge is a US preview, off by default, and lists form filling as an experimental task. I found no published detail on how it words confirmations — [Windows Central](https://www.windowscentral.com/microsoft/windows-11/microsoft-edge-copilot-actions-journeys-available-2025)
- ChatGPT agent gives "a live feed of what [it] is up to" — [Lifehacker via Yahoo](https://tech.yahoo.com/ai/articles/chatgpt-agent-trust-143000974.html)

### Inferences
- Across products, permission is given at the level of the task or plan ("approve plan", "for the rest of the task") and not per field. An agent that asks for each form field is out of step with every product reviewed here.
- Progress is shown in a log the user can glance at, not spoken or written turn by turn. A text-only agent can do the same with one compact status line per stage, instead of a sentence for each field.

### Gaps
- I found no exact wording from Operator, Atlas, Mariner or Gemini for collecting several form values. The official OpenAI page was blocked (403).
- I could not verify a claim that Atlas was discontinued (2026-08-09). It came only from a competitor ([Tabbit](https://go.tabbit.ai/atlas-browser-review)).

## 2. What users and reviewers complain about

### Takeaway
Complaints go both ways. Users dislike agents that ask about trivial steps ("I'd rather do it myself") and agents that fail to ask when they are stuck. They also dislike checking only at the very end. The pattern users prefer is a few checkpoints at stage boundaries.

### Cited Findings
- Academic paper: "commercial agents incur high user overhead with frequent requests for confirmation, sometimes even when the permission had been previously granted" — [arXiv 2607.13718](https://arxiv.org/pdf/2607.13718)
- Participant quote: "If I have to check every step my agent is making, I'd rather do it myself." (P6). Another: "I did not like confirming at the end." (P4) — [arXiv 2510.05307](https://arxiv.org/html/2510.05307v1)
- Operator user: "simply too slow." Another complaint: "It also bugged me when Operator didn't ask for help when it clearly needed to." — [Futurism](https://futurism.com/openai-asks-permission-important)
- Futurism argues that asking for approval undercuts the promise of a hands-off assistant, because you still have to check its work — [Futurism](https://futurism.com/openai-asks-permission-important)
- An r/ChatGPT user thought about switching to Claude because ChatGPT kept delaying tasks with clarifying questions and confirmations, and sometimes said "starting" without doing it — [Reddit snapshot](https://reddit.sentinel-team.org/posts/1sid669/snapshots/2026-04-17T16%3A51%3A33.828499Z) (archived mirror; low confidence)
- "Constantly asking for permission" thread on the OpenAI community forum — [OpenAI Community](https://community.openai.com/t/constantly-asking-for-permission/1365546) (I saw only the title)
- A developer write-up: the worst bug "was not that it refused to ask for permission. It was that it asked too often." — [DEV](https://dev.to/codekingai/my-coding-agent-asked-permission-for-every-tiny-step-26lg)
- Journalist verdict on ChatGPT agent: "more of a helpful sidekick than a hands-free solution"; it asked to log in right away on DoorDash — [Yahoo/Lifehacker](https://tech.yahoo.com/ai/articles/chatgpt-agent-trust-143000974.html)

### Inferences
- "Babysat" is the feeling that comes from per-step questions, and "lost or confused" comes from checking only at the end. Wording should aim for a small number of checks at meaningful points.
- Saying "starting now" and then not acting erodes trust. Progress messages should report actions that have happened, not promise future ones.

### Gaps
- I found no quantitative survey of how users feel about the wording of agent messages specifically. The evidence is anecdotal or from small studies.

## 3. Confirmation design: what to confirm, how to word it, summary versus per field

### Takeaway
Use implicit confirmation by echoing values as part of acting. Keep explicit yes/no questions for actions that are hard to undo (submit, pay, send, delete) and for high-cost values (names, addresses, message text). That points to filling all fields silently, then one summary confirmation before submit.

### Cited Findings
- Google conversation design: implicit confirmation of parameters is the most common kind; explicit confirmation of actions is rare and used only when an action is hard to undo, "such as deleting user data, completing a transaction." — [Google Developers](https://developers.google.com/assistant/conversation-design/confirmations?hl=en)
- Google: confirm parameters explicitly "only when the cost of misunderstanding the user is high, for example, names, addresses, texts to be shared on the user's behalf." The example question is "Did I get the message right?" — [Google Developers](https://developers.google.com/assistant/conversation-design/confirmations?hl=en)
- Google: do not confirm simple, high-confidence input (the "don't" example is "Ok, yes."); do not repeat back everything the user said; let users correct one parameter ("No, 7 AM.") without restarting — [Google Developers](https://developers.google.com/assistant/conversation-design/confirmations?hl=en)
- Giangola (Google Design) says explicit confirmation makes dialog "feel slow-moving, especially when confirmations are numerous." Implicit confirmation is unnecessary when the action's visible result already shows the request was understood — [Medium/Google Design](https://medium.com/google-design/you-can-say-that-again-the-role-of-repetition-in-conversation-design-55937ef0f0ba)
- Kaushansky (Google Design case study): always asking a confirmation question "made the dialog feel too heavy and long," so the team dropped it in some cases — [Medium/Google Design](https://medium.com/google-design/design-is-in-the-details-a-case-study-for-designing-digital-assistants-97e7f59d2187)
- Intermediate confirmation versus confirm-at-end (N=48): 81% preferred intermediate confirmation; time fell 13.5% (264.7s to 228.9s); diagnosis time fell 17% and redo time 22%; 77% said it did not disrupt flow. The gain is largest for early errors (~29%) and slightly negative for late errors (+4.5%). One participant wanted frequent checks for important tasks (trip planning) and end-only checks for trivial ones (groceries) — [arXiv 2510.05307](https://arxiv.org/html/2510.05307v1)
- Smashing Magazine patterns with wording: Intent Preview ("Here's what I plan to do:" with the buttons "Proceed with this Plan" / "Edit Plan" / "Handle it Myself"); Autonomy Dial ("Observe & Suggest", "Plan & Propose", "Act with Confirmation", "Act Autonomously"); Undo ("Undo this Action", "Undo available for 15 minutes"); clarification ("Do you mean September 30th or October 7th?"); repair ("I apologize. I transferred $250 to the wrong account." / "The transfer has been reversed…") — [Smashing Magazine](https://smashingmagazine.com/2026/02/designing-agentic-ai-practical-ux-patterns/)
- An IETF draft on agent action confirmation exists (not reviewed in depth) — [IETF](https://datatracker.ietf.org/doc/draft-liu-agent-action-confirmation/)

### Inferences (illustrative phrasings built from the guidance above; these are not product quotes)
- Per field, which to avoid: "What's your name?" … "Got it, I've entered John. Now, what's your phone number?" … repeated five times. This has five explicit turns and feels babysat.
- Batched ask: "To book this I need your name, phone, email, date and party size. Send whatever you have." Then a single summary: "Filled in: John Doe · 98xxxx · john@… · 14 Nov · 4 people. Shall I submit?" This has one explicit confirmation, placed where the action becomes irreversible.
- Implicit echo after filling non-critical fields ("Added 4 people for 14 Nov.") is enough. Spell back only the high-cost values (email, phone, address) in the summary.
- "Shall I submit?" is better than "Is everything correct?" because it names the irreversible action and gives the user something concrete to say yes or no to.

### Gaps
- I found no study directly comparing a per-field confirmation with one summary confirmation for web forms. The strongest evidence is Google's guidance and the intermediate-versus-end study.

## 4. Slot-filling research: several slots in one turn, over-answering, mixed initiative

### Takeaway
Classic frame-based dialogue design treats over-answering as normal and wants it. A good system lets the user fill slots in any order and fill several in one utterance, then prompts only for what is still missing.

### Cited Findings
- Frame-based (transaction) dialogue allows mixed initiative. The user's contribution types include "answer, ignore, over-answer, barge-in" (after Hagen) — [Traum, ESSLLI'08 lecture, USC ICT](https://people.ict.usc.edu/~traum/ESSLLI08/Lecture3.pdf)
- An ideal mixed-initiative system lets the user fill slots in any order and more than one in a single turn. Identifying every possible slot for the task before parsing helps with this — [US patent 20040085162](https://patents.justia.com/patent/20040085162)
- VoiceXML form-level grammars return several slots from one utterance and fill several form items at once — [W3C www-voice list](https://lists.w3.org/Archives/Public/www-voice/2002AprJun/0058.html)
- Multi-slot dialog systems fill several slots from one response, then re-prompt only for the slots still empty — [US patent 7228278](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/7228278)
- The core mixed-initiative case is the user volunteering information before being asked — [arXiv cs/0110022](https://arxiv.org/pdf/cs/0110022)
- The distribution of initiative depends on how fine-grained the requested information is. Asking for big chunks hands initiative to the user — [ACL W19-5924 / related](https://preview.aclanthology.org/setup/W19-5924)

### Inferences
- An agent should load the whole form schema first, ask for all missing slots in one message, accept "my name is X and phone is Y" by filling both, and re-ask only for the remainder ("Got name and phone, just need your email.").
- Fields the agent can already fill from context or the page should not be asked about at all.

### Gaps
- Most of these sources are older (pre-2024) or patents. I found no 2024–2026 empirical study of over-answering with LLM agents.

## 5. Showing work, progress and hand-backs; correcting a field without restarting

### Takeaway
The products show progress as a log and an overlay, not as chatter. Hand-backs are explicit and limited to sensitive input or a stuck state. Corrections should change one value in place.

### Cited Findings
- Comet shows an overlay animation and walks through the steps while filling a form; Headed Mode shows the fills in real time — [Comet guide](https://www.toolkitly.com/blog/perplexity-comet-the-complete-guide-to-the-agentic-ai-browser) (secondary source)
- Operator hands control back when stuck or for credentials, and the user then returns control — [Futurism](https://futurism.com/openai-asks-permission-important); [Leanware](https://leanware.co/insights/openai-operator-guide)
- ChatGPT agent gives a live activity feed — [Yahoo/Lifehacker](https://tech.yahoo.com/ai/articles/chatgpt-agent-trust-143000974.html)
- Intermediate checks let users verify the agent's activity list against the current state, and diagnosis starts from the last verified state — [arXiv 2510.05307](https://arxiv.org/html/2510.05307v1)
- Google: support one-step corrections ("No, 7 AM.") without restarting the dialog — [Google Developers](https://developers.google.com/assistant/conversation-design/confirmations?hl=en)
- Undo with a time window ("Undo available for 15 minutes") and an action audit log — [Smashing Magazine](https://smashingmagazine.com/2026/02/designing-agentic-ai-practical-ux-patterns/)

### Inferences (illustrative wording, not quoted)
- Progress: report what has happened, by stage ("Opened the booking page and filled 5 fields."), not each step as it occurs.
- Hand-back: give the reason, the single thing the user needs to do, and how to resume ("The card number is yours to enter. Tell me when you're done and I'll finish.").
- Correction: "Changed phone to 98…; the rest are unchanged." Do not re-confirm the whole form.

### Gaps
- I found no published wording for hand-back messages from Atlas, Mariner or Copilot.
