# Competitor landscape: AI agents that navigate websites (as of Nov 2026)

Researched 2026-11-12. Most sources are secondary press or vendor blogs; flagged where weak.

## Who does site-embedded voice navigation (agent acts on the page) today? Pricing, funding, traction

### Takeaway
No well-funded, clear leader in "voice agent embedded on a site that clicks and fills forms" turned up. The space is mostly small vendors (AnveVoice, rtrvr.ai Rover, Sista AI, Webfuse, Dograh). Well-funded voice-AI companies (Vapi, Bolna, Gnani, Sarvam) focus on phone/telephony agents, not acting on the page. Big retailers build their own assistants (Rufus, Flippi), and those are chat/recommendation tools, not page navigators.

### Cited Findings
- AnveVoice (WordPress plugin + one-line embed script) says its voice agent "navigates your site, fills forms, books appointments, captures leads" — [WordPress plugin](https://wordpress.org/plugins/?p=317376); [landing](https://anvevoice-landing-86c.pages.dev/); [builder blog on DOM actions](https://dev.to/adarsh_kant_ebb2fde1d0c6b/how-i-built-a-voice-ai-that-takes-real-dom-actions-on-websites-4gn4)
- rtrvr.ai "Rover" is a script-tag embed that says it guides users through checkouts, books appointments, completes forms and navigates the site — [rtrvr.ai Rover](https://vnc-embed.rtrvr.ai/rover)
- Sista AI sells voice-first "web agents" that click, type and navigate on websites (vendor blog, 2025) — [Sista blog](https://blog.sista.ai/2025/08/sista-ai-web-agents-voice-first.html); [Nov 2025](https://blog.sista.ai/2025/11/sista-ai-browser-automation-voice.html)
- Webfuse proxies any website so agents can click, type and read the DOM, and pairs with voice platforms such as Vapi. It also publishes a "5 best tools to let AI agents guide users through a website (2026)" list — [Webfuse + Vapi](https://www.webfuse.com/blog/building-a-voice-agent-with-vapi-and-webfuse); [DOM tools guide](https://www.webfuse.com/blog/how-voice-agents-see-and-act-a-guide-to-dom-tools); [tool list](https://www.webfuse.com/blog/5-best-tools-to-let-ai-agents-guide-users-through-a-website-2026); [WebMCP piece](https://www.webfuse.com/blog/the-web-is-the-platform-how-webmcp-makes-agentic-customer-journeys-instant)
- Dograh has a voice/chat website widget (floating, inline, or headless driven by a JS API). Indian players Ringg (`@ringg/web` element) and Edesy also offer embeddable voice widgets; they don't clearly claim to act on the page — [Dograh docs](https://docs.dograh.com/voice-agent/add-to-website); [Ringg npm](https://cdn.jsdelivr.net/npm/@ringg/web@0.0.1-alpha.1/README.md); [Edesy](https://edesy.in/ai-voice-agent/features/widget-embedding)
- Earlier attempts at website voice navigation, both 2019: VoiceSell ($4M; voice navigation overlaid on online stores) and Airbud ($4M; voice interface for any website). I found no evidence either took off — [Voicebot](https://voicebot.ai/2019/05/31/voicesell-closes-4-million-funding-round-to-bring-voice-commerce-to-websites/); [TechCrunch](https://techcrunch.com/2019/07/25/airbud-raises-4-million-to-add-a-voice-interface-to-your-website)
- Voice-agent infrastructure funding: Vapi $20M (Bessemer, YC, Dec 2024); Phonely $16M Series A (phone receptionist built from your website); fonio.ai $17M seed at a $140M valuation (Jun 2026) — [SiliconANGLE](https://siliconangle.com/2024/12/12/vapi-secures-20m-advance-ai-voice-agent-platform-scale-operations); [Phonely](https://phonely.ai/blog/phonely-series-a-16m-funding); [tech.eu](https://tech.eu/2026/06/09/led-by-20vc-fonioai-raises-17m-for-omnichannel-ai-platform/)
- India: Bolna raised a $6.3M seed led by General Catalyst (Jan 2026; ~INR 57 Cr; Bengaluru; vernacular voice orchestration, mainly calls) — [YourStory](https://yourstory.com/ai-story/voice-ai-startup-bolna-raises-63m-led-by-general-catalyst); [Bolna PR](https://www.bolna.ai/newsroom/bolna-bags-63-million-seed-funding-led-by-general-catalyst-to-build-indias-voice-ai-platform)
- Gnani.ai raised $10M (first tranche of Series B, led by Aavishkaar, with InfoEdge) for "sovereign" voice agents. In Feb 2026 the CEO said it was talking to investors about more funding — [Inc42](https://inc42.com/buzz/gnani-ai-raises-10-mn-to-build-sovereign-ai-voice-agents/); [Business Today](https://www.businesstoday.in/technology/story/india-ai-impact-summit-2026-gnaniai-in-talks-with-investors-for-fresh-funding-says-ceo-ganesh-gopalan-516450-2026-02-17)
- Sarvam was reported to be in talks to raise up to $250M (Nvidia, Accel, HCLTech) at a unicorn valuation. I could not confirm that the round closed — referenced in [Inc42](https://inc42.com/buzz/gnani-ai-raises-10-mn-to-build-sovereign-ai-voice-agents/)
- Indian voice-AI overview (7 startups) — [AIM](https://analyticsindiamag.com/ai-trends/these-7-indian-voice-ai-startups-are-getting-loud/)
- Amazon Rufus: more than 250M shoppers in 2025, MAU up 149% YoY, about $12B in incremental annualized sales (Q4 2025). MAU was up 115% YoY on the Apr 2026 call. Rufus has since been retired as a brand and replaced by "Alexa for Shopping" — [PYMNTS](https://www.pymnts.com/artificial-intelligence-2/2025/amazon-ai-assistant-rufus-sees-149percent-jump-in-users/); [PPC Land](https://ppc.land/amazons-ai-shopping-assistant-drove-12-billion-in-sales-for-2025/); [Modern Retail](https://www.modernretail.co/technology/amazon-says-its-ai-shopping-assistant-is-gaining-traction-with-rufus-users-up-115/); [EcomCrew](https://www.ecomcrew.com/amazon-retires-rufus-and-launches-alexa-for-shopping-as-its-unified-ai-assistant/); [Modern Retail on the rebrand](https://www.modernretail.co/technology/marketplace-briefing-why-amazon-discontinued-its-ai-powered-rufus-chatbot-for-alexa-shopping-agent/)
- Rufus launched in beta in India (2024) — [Inc42](https://inc42.com/buzz/amazon-rolls-out-ai-shopping-assistant-rufus-in-beta-mode-in-india)

### Inferences
- Rufus shows that an on-site assistant can drive large usage and revenue, but only at Amazon's scale and when built in-house. It answers and recommends rather than operating the page UI.
- India's funded voice startups (Bolna, Gnani, Sarvam) sell telephony and contact-center agents. The "voice agent that operates the website" niche looks open in India but unproven, with only small or alpha-stage players.

### Gaps
- No pricing or traction data found for AnveVoice, rtrvr Rover, Sista or Webfuse (all evidence is vendor marketing).
- No user numbers found for Flipkart Flippi (launched about Oct 2023, GPT-based) or Myntra (My Stylist, built with Microsoft). Haptik and Yellow.ai web-agent capabilities and funding were not researched for lack of search budget.
- Claude for Chrome and Project Mariner usage specifics were not found.

## Agentic browsers: usage, retention, complaints

### Takeaway
User-side agentic browsers have mostly not reached mainstream use. OpenAI shut down Atlas (announced Jul 9, 2026; ended Aug 9, 2026) and folded its features into the ChatGPT desktop app, a Chrome extension and a cloud browser. Forrester's Jul 2026 survey: 8% use AI browsers often, 61% never. Common complaints are slowness, unreliability and usage caps.

### Cited Findings
- Forrester (Nov 2, 2026), "AI Browsers Are A Successful Failure": 8% use them often, 61% never, and only 19% would switch their primary browser for AI features. Respondents found privacy and security features more compelling than AI ones. Atlas is "already sunsetted" — [Forrester](https://www.forrester.com/blogs/ai-browsers-are-a-successful-failure/)
- Atlas launched Oct 2025 on macOS. Its shutdown was announced Jul 9, 2026, effective Aug 9, 2026, and its features moved into the new ChatGPT desktop app ("ChatGPT Work" agent), a Chrome extension and a remote cloud browser — [The Next Web](https://thenextweb.com/news/openai-chatgpt-atlas-browser-shutdown-superapp); [TechRadar](https://www.techradar.com/pro/openai-shuts-down-its-atlas-browser-after-not-even-a-year); [The Decoder](https://the-decoder.com/openai-kills-its-atlas-browser-after-just-eight-months-and-folds-everything-into-chatgpt/); [BGR](https://bgr.com/2212396/openai-chatgpt-browser-atlas-discontinued/)
- HUMAN Security (Jun 2026) measured share of agentic traffic hitting sites: Comet 47.6%, Claude 20.8%, Atlas 16.5%. This measures traffic, not users — [HUMAN](https://www.humansecurity.com/learn/blog/state-of-agentic-traffic-june-2026-browser-agent-tooling-for-developers-is-catching-on-fast/); [Apr 2026](https://humansecurity.com/learn/blog/state-of-agentic-traffic-april-26)
- Perplexity/Harvard study of Comet users (Jul–Oct 2025): early adopters were about 30% of users but 50% of agent adopters and 70% of agentic queries, so agent use is concentrated among power users — [arXiv 2512.07828](https://arxiv.org/html/2512.07828v2)
- Gemini in Chrome "auto browse" launched Jan 28, 2026 for US AI Pro/Ultra subscribers, with a daily action cap — [9to5Google](https://9to5google.com/2026/01/28/chrome-gemini-auto-browse/); [TechCrunch](https://www.techcrunch.com/2026/01/28/chrome-takes-on-ai-browsers-with-tighter-gemini-integration-agentic-features-for-autonomous-tasks/)
- Opera Neon costs about $19.90/month. Its "Do" agent runs inside the user's logged-in session. Reviewers named price as a key hurdle — [Tom's Guide](https://www.tomsguide.com/computing/browsers/opera-neon-wants-usd20-a-month-to-replace-google-chrome-is-it-worth-it); [TechBuzz](https://www.techbuzz.ai/articles/opera-s-ai-browser-neon-launches-at-19-90-month); [Implicator on Neon 2.0](https://www.implicator.ai/operas-20-neon-ships-three-ai-bots-and-no-handoff-between-them.md)
- Atlassian agreed to buy The Browser Company (Dia) for $610M. Dia became generally available on Mac in Oct 2025 — [mjtsai roundup](https://mjtsai.com/blog/?p=49610)
- Operator and ChatGPT agent complaints: much slower than a human, wrong places and hallucinations, about 50 minutes to find a lamp on Etsy, sites returning "Forbidden", and Plus capped at 40 agent messages/month — [Quartz](https://qz.com/openai-operator-ai-agent-launch-review-chatgpt-ai-1851746942); [Artificial Corner](https://artificialcorner.com/p/my-honest-review-of-chatgpt-agent); [OpenAI forum](https://community.openai.com/t/operator-is-broken-and-it-s-definitely-not-a-browser-or-os-issue/1304436); [dev.to](https://dev.to/prajwalnayak/chatgpt-operator-limitations-81g)

### Inferences
- Standalone AI browsers are failing. Agent features are being absorbed into the incumbents: Chrome/Gemini, ChatGPT desktop and extensions, and Claude for Chrome.

### Gaps
- No public retention or DAU figures for Comet, Neon, Dia, Mariner or Claude for Chrome. No India-specific usage data for agentic browsers.

## Is the market moving toward user-side agents or site-side?

### Takeaway
It's moving both ways. Distribution for user-side agents is consolidating into Chrome and ChatGPT, and analysts like Forrester tell brands to make their sites machine-readable for outside agents (agentic commerce, WebMCP). Site-side assistants still work for large retailers (Rufus), and user-side agents remain slow, capped, paid and used mostly by power users, which leaves room for site-side agents serving mainstream visitors. Expect co-existence, with site-side agents needing to work with incoming user agents as well.

### Cited Findings
- Forrester advises brands to make product information easy for AI agents to "retrieve, interpret, trust, and cite" and to treat agentic commerce as a channel — [Forrester](https://www.forrester.com/blogs/ai-browsers-are-a-successful-failure/)
- Agentic traffic to sites is growing, and browser-agent tooling for developers is spreading fast — [HUMAN Jun 2026](https://www.humansecurity.com/learn/blog/state-of-agentic-traffic-june-2026-browser-agent-tooling-for-developers-is-catching-on-fast/)
- WebMCP is pitched as a way for sites to expose structured tools to agents — [Webfuse](https://www.webfuse.com/blog/the-web-is-the-platform-how-webmcp-makes-agentic-customer-journeys-instant)
- Site-side assistants at scale: Rufus/Alexa for Shopping, with $12B in incremental sales (2025) — [PPC Land](https://ppc.land/amazons-ai-shopping-assistant-drove-12-billion-in-sales-for-2025/)

### Inferences
- A site-embedded agent's lasting advantage is site-owned context, zero install for the visitor, brand control and vernacular voice for Indian users, who rarely run paid agentic browsers. A risk is that Chrome's free Gemini agent spreads beyond the US and paid tiers.

### Gaps
- No hard data comparing user-side and site-side agent adoption.

## Lessons from accessibility overlay lawsuits and backlash

### Takeaway
Overlays that promised automated "full/instant" compliance drew an FTC penalty and did not stop lawsuits. Sites running widgets kept getting sued, roughly 1,000+ per year. An embedded agent should not claim accessibility or legal compliance, should not override assistive tech, and should not use fake reviews.

### Cited Findings
- FTC v. accessiBe: $1M order proposed Jan 3, 2025 and finalized Apr 21–22, 2025. accessiBe may not claim its AI tool alone delivers full or instant WCAG compliance, and it had disguised paid ads as independent reviews and articles. Critics note its 2024 revenue was about $52M, so the fine is small — [TechCrunch](https://techcrunch.com/2025/01/03/ftc-orders-ai-accessibility-startup-accessibe-to-pay-1m-for-misleading-advertising); [Data Privacy & Security Insider](https://www.dataprivacyandsecurityinsider.com/2025/04/ftc-settles-with-accessibe-for-misleading-statements-about-wcag-compliance/); [Adrian Roselli](https://adrianroselli.com/2025/01/ftc-catches-up-to-accessibe.html); [Silktide](https://silktide.com/blog/ftc-proposes-1-million-fine-against-accessibe-over-misleading-ai-accessibility-claims/)
- UsableNet 2025 year-end report: 5,114 ADA digital lawsuits, 1,427 against companies sued before, and widgets "did not slow litigation." Monthly suits against widget users were 95 in Jan, 126 in Feb and 133 in Mar — [UsableNet](https://info.usablenet.com/2025-year-end-digital-accessibility-lawsuit-report-plain-text)
- Secondary estimate of about 1,416 sites with overlays sued in 2025 — [Silktide](https://silktide.com/s/overlays-got-1416-sites-sued-in-2025/). For 2024, more than 1,000 sued companies had widgets (per UsableNet, as cited by [TestParty](https://testparty.ai/blog/accessibility-overlay-lawsuits-data), a competing vendor)
- Disabled users and accessibility experts widely rejected overlays for interfering with screen readers — [Design Sensory](https://designsensory.com/insights/web-accessibility-overlays/); [AFixt](https://buttondown.com/afixt/archive/overlays-false-claims-finally-get-their-due)

### Inferences
- An embedded voice agent should be marketed as a convenience or conversion tool, not as compliance. It should stay out of the way of screen readers and keyboard navigation and be easy to dismiss. Its claims need to be verifiable, because the FTC enforces AI-capability claims.
- In India, the RPwD Act 2016 and GIGW apply. Overlay-style enforcement there was not researched.

### Gaps
- India-specific accessibility litigation and enforcement against overlays was not found. The 20-year term of the FTC consent order is unverified.
