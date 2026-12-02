# Business dynamics: AI voice web agent as consumer extension vs paid native integration (as of Nov 2026)

Note: this was a light research pass (about 10 tool calls). Most commercial figures come from vendor or vendor-adjacent blogs and are labelled that way. Anything without a citation is in Inferences or Gaps.

## Q1. How hostile are site owners to overlays and agents they don't control?

### Takeaway
Platforms and large sites now treat agents and extensions that act on a site without consent, or skim value from it, as hostile, and they respond with policy, blocking and lawsuits. An unconsented voice agent on a university site will be judged by the same standard: who controls the answers, who captures the lead, and where the user ends up.

### Cited Findings
- On 11 Mar 2025 Google changed Chrome Web Store affiliate policy. Extensions can no longer inject affiliate links in the background without a related user action. Coverage widely tied this to the Honey scandal, though Google never said so — [9to5Google](https://9to5google.com/2025/03/11/google-chrome-affiliate-extension-policy-honey/); [Android Central](https://androidcentral.com/phones/google/google-tightens-the-reins-on-chrome-shopping-plugins-amid-honey-link-scandal)
- Honey was shown (in MegaLag's video) to swap out other people's affiliate links and take their commissions. It faces multiple class actions, including one from LegalEagle — [Neowin](https://www.neowin.net/amp/google-changes-chrome-extension-policies-in-wake-of-honey-controversy/)
- Honey lost about 4M Chrome users by March 2025 — [9to5Google](https://9to5google.com/2025/03/31/honey-extension-users-dropped-chrome-march-2025/). Another report says it fell from about 20M to about 12M by end-2025. The two figures don't reconcile — [Ground News aggregation](https://ground.news/article/honey-finally-discloses-that-it-uses-affiliate-codes-now-that-google-chrome-requires-it)
- Amazon sued Perplexity (around 4 Nov 2025) over Comet's shopping agent. The complaint alleges the agent gets into customer accounts without disclosure, presents itself as ordinary Chrome traffic, and violates the CFAA. Amazon also argues the agent may give a worse experience (price, delivery, product info). Perplexity called it "bullying" and said Comet is a "user agent". I found no ruling — [Retail Dive](https://www.retaildive.com/news/amazon-sues-perplexity-ai-shopping-agents/804871/); [Bloomberg Law](https://news.bloomberglaw.com/ip-law/amazon-demands-perplexity-stop-ai-agent-from-making-purchases); [Shopifreaks](https://www.shopifreaks.com/amazon-sues-perplexity-over-its-comet-browser-disguising-itself-as-a-chrome-browser/)
- Since July 2025 Cloudflare blocks AI crawlers by default for new customers and runs a pay-per-crawl beta. Reports say that by Aug–Sep 2026 it was moving to "pay-per-use" and blocking agent crawlers by default on ad-supported pages — [TechCrunch](https://techcrunch.com/2025/07/01/cloudflare-launches-a-marketplace-that-lets-websites-charge-ai-bots-for-scraping/); [Nieman Lab](https://niemanlab.org/2025/07/cloudflare-will-block-ai-scraping-by-default-and-launches-new-pay-per-crawl-marketplace); [Press Gazette](https://pressgazette.co.uk/platforms/cloudflare-says-bot-blocking-is-fueling-publisher-ai-deals/)
- Indian digital publishers welcomed Cloudflare's blocking — [exchange4media](https://www.exchange4media.com/digital-news/cloudflare-blocks-ai-crawlers-digital-publishers-hail-the-move-145549.html)

### Inferences
- Honey shows the line clearly. Helping the user is tolerated. Taking value from the site owner (commissions, leads, attention) triggers platform policy changes, lawsuits and user loss once it becomes public. For Voxio, the equivalent of the affiliate link is the admissions lead. If the extension ever mentions or ranks a competitor university on JECRC's own pages, that is the Honey pattern.
- Amazon's two complaints, agents that don't identify themselves and agents that give a worse experience, map directly onto a university's fears: wrong fee or eligibility answers given in its name, and enquiries that never reach its CRM.
- Expect owners to respond in stages. First, bot and extension detection (e.g. DOM checks for injected UI). Then public complaints or legal letters (trademark, passing-off, IT Act). Then pressure on Chrome Web Store reviews. Cloudflare's agent blocking means server-side fetches by the extension can be blocked even when DOM reading in the user's browser still works.

### Gaps
- I found no documented Indian university reacting to a third-party AI overlay. The same goes for ad-injector history (e.g. Superfish, Google's 2015 ad-injector study); I didn't fetch sources on it this pass.
- I found no survey data on how owners see "an assistant on my site that I don't control".

## Q2. Why would owners pay for a native integration?

### Takeaway
The paid value is control and capture: leads pushed into the CRM, counsellor handoff, answers the owner approves, brand voice, languages, analytics, and accessibility evidence. A consumer extension offers none of these, so the B2B product is a different product, not the extension plus a fee.

### Cited Findings
- Meritto (formerly NoPaperForms) is an admissions CRM serving over 1,200 education organisations. It has its own education chatbot for lead qualification. Pricing is custom, there is no free tier and a setup fee applies — [Capterra](https://www.capterra.com/p/250169/Comprehensive-Admission-Suite/); [Tekpon](https://tekpon.com/software/meritto/reviews); [TrustRadius](https://www.trustradius.com/compare-products/meritto)
- Vendor-reported conversion lifts in education:
  - Verloop at AcadGild: 43.77% of interactions became leads and visitor-to-lead conversion rose about 240% — [casestudies.com](https://www.casestudies.com/company/verloop/case-study/acadgild-increased-its-overall-conversion-rates-by-240-using-verloops-live-chat)
  - Engati at Podar Education: 79% of admission queries answered, 31% MQL conversion — [casestudies.com](https://www.casestudies.com/company/engati/case-study/how-podar-education-optimizes-the-admissions-process)
  - Respond.io at a student-recruitment agency: enrolment conversion up 60% — [respond.io](https://respond.io/customers/student-recruitment-agency-increases-conversion-60-percent-with-ai-agents.md)
  - Tata Tele Business Smartflo voice bot: enrolment case study — [Tata Tele](https://www.tatatelebusiness.com/case-studies/educational-institution-improves-enrolments-with-smartflo-ai-voice-bot/)
  - All of these are vendor marketing with no independent evaluation.
- Haptik has a dedicated education vertical page — [Haptik](https://www.haptik.ai/industry/education)
- Accessibility law:
  - RPwD Act 2016 Sections 40 and 42, plus Rule 15 of the 2017 Rules, set ICT and website accessibility standards — [digitala11y](https://www.digitala11y.com/?p=36535)
  - In Pragya Prasun v. Union of India (2025 INSC 599, 30 Apr 2025) the Supreme Court held inaccessible digital KYC discriminatory under the RPwD Act and cited WCAG and GIGW — [Mondaq](https://www.mondaq.com/india/trials-appeals-compensation/1620580/bridging-the-digital-divide-supreme-court-affirms-right-to-accessible-digital-services-for-persons-with-disabilities); [Lawfoyer](https://lawfoyer.in/?p=27025)
  - GIGW 3.0 aligns with WCAG 2.1 AA — [digitala11y](https://digitala11y.com/?p=36009)
  - SEBI requires regulated entities to audit against WCAG 2.1 AA, GIGW and IS 17802 — [ComplianceCalendar](https://www.compliancecalendar.in/learn/sebis-digital-accessibility-mandate-for-regulated-entities)

### Inferences
- The likely Indian buyer already runs Meritto or LeadSquared. A native Voxio that writes leads into those CRMs is a complement. A Voxio that captures leads itself is a competitor to the CRM's own chatbot. A Meritto/LeadSquared connector should be a launch feature.
- A voice agent is not a legal fix for an inaccessible site. Selling it as "accessibility compliance" is risky: overlay vendors in the US, accessiBe for example, have drawn criticism and regulatory action for this (not verified in this pass). Position it as an additional accessible channel, with Hindi and regional-language voice.

### Gaps
- No public pricing for Meritto, LeadSquared, Yellow.ai, Gupshup or Verloop. I found no Indian admissions voice-assistant conversion data from an independent source.

## Q3. Can the extension work as a growth funnel into B2B?

### Takeaway
Bottom-up products (Grammarly, Loom, Intercom-style widgets) turned usage into sales because the usage was invited and helped the buyer. "2,000 of your visitors used Voxio on your site" helps the sale only if it's offered as aggregate demand evidence plus a free claim of the site. If it shows the owner what their visitors were doing without consent, it reads as surveillance or a threat.

### Cited Findings
- Honey (a consumer extension that was acquired by PayPal) shows the danger. Value taken from merchants and creators without consent led to the platform policy change and class actions above — [9to5Google](https://9to5google.com/2025/03/11/google-chrome-affiliate-extension-policy-honey/)
- Intercom's Fin charges per outcome: $0.99 per resolution or handoff and $9.99 per qualified lead, with a 50-outcome minimum. This shows buyers will pay per lead at roughly ten times the per-resolution price — [Featurebase](https://www.featurebase.app/blog/fin-ai-pricing); [Gleap](https://www.gleap.io/blog/intercom-fin-ai-pricing-2026)

### Inferences
- Ethical and legal limits under India's DPDP Act 2023 (not re-verified this pass):
  - Only aggregate, anonymised counts. No per-visitor data or transcripts go to the owner.
  - Disclose in the extension's privacy policy that site-level aggregates may be shared.
  - Never use "your students asked about competitor X" as a sales hook.
- The sales message should be: "students are already asking voice questions about your site, and here is what they couldn't find" (content-gap report), not "we are already on your site".

### Gaps
- I found no sourced case data on Grammarly, Loom or Klarna PLG conversion, or on extension usage being used as a sales lever. Not searched this pass.

## Q4. Platform risk from built-in browser agents

### Takeaway
Browser vendors are bundling assistants. Gemini in Chrome became free in Sept 2025. Agentic "auto browse" arrived in Jan 2026 for paid AI Pro/Ultra users in the US, with wider rollout reported. A free generic extension becomes a commodity. Native integrations with owner-approved answers and CRM capture are hard for a browser to copy.

### Cited Findings
- Gemini in Chrome became free in the US (Mac/Windows) in Sept 2025 — [9to5Google](https://9to5google.com/2025/09/18/gemini-in-chrome/)
- Gemini 3 auto browse launched on 28 Jan 2026 for AI Pro/Ultra in the US — [Business Today](https://www.businesstoday.in/technology/news/story/google-integrates-gemini-3-into-chrome-adds-agentic-ai-features-513354-2026-01-29); [YourStory](https://yourstory.com/ai-story/google-chrome-gets-gemini-3-auto-browse-ai-assistant)
- One weaker source says further Chrome auto-browse expansion was announced in May 2026, still paid-gated — [andrew.ooo](https://andrew.ooo/answers/gemini-intelligence-chrome-vs-chatgpt-atlas-vs-comet-may-2026)
- Perplexity's Comet faces legal pushback from Amazon (see Q1) — [Retail Dive](https://www.retaildive.com/news/amazon-sues-perplexity-ai-shopping-agents/804871/)

### Inferences
- Google controls the Web Store and is a competitor in browser agents. Its policy power, which it used against Honey, is a structural risk for any agentic extension.
- The extension's defensible niche is narrow: Indian-language voice, low-literacy and first-time-applicant users, and specific workflows such as admissions forms.

### Gaps
- I didn't verify the current India availability of Gemini auto browse, OpenAI Atlas or Edge Copilot Actions as of Nov 2026.

## Q5. Unit economics

### Takeaway
All-in voice costs run about $0.05–0.30 per minute; a raw-API stack is around $0.01–0.09. A 5-minute free-user session costs roughly ₹2–10 and earns nothing, so the free tier needs hard caps. Native pricing should follow value (per qualified lead, or per conversation with a minimum), as Fin does.

### Cited Findings
- Raw-API cascaded stack: about $0.007–0.091 per minute, with TTS about 70% of component cost — [Inworld](https://inworld.ai/resources/voice-agent-cost-per-minute-2026)
- Typical all-in rate: $0.12–0.33 per minute — [Krispcall](https://krispcall.com/call-contact-center/ai-phone-agent-pricing/). Another source gives $0.07–0.30 — [Techsy](https://techsy.io/en/blog/ai-voice-agent-pricing)
- Component prices: Deepgram Flux STT $0.0065 per minute; Aura-2 TTS $0.03 per 1k characters — [Dasha](https://dasha.ai/blog/ai-voice-agent-pricing)
- Bundled platforms add a 15–40% markup — [Softcery](https://softcery-com.pages.dev/ai-voice-agents-calculator)
- Sources disagree on the biggest cost line: one says the LLM, because input tokens grow with conversation history — [Raftlabs](https://raftlabs.com/tools/voice-ai-calculator)
- Fin pricing as a benchmark: $0.99 per resolution, $9.99 per qualified lead — [Featurebase](https://www.featurebase.app/blog/fin-ai-pricing)

### Inferences
- The web agent has no telephony cost, so the raw stack applies. Prompt caching of the page map and cheap TTS (or Sarvam for Indic languages) matter most.
- Abuse risk: people will use a free voice LLM as a general chatbot. Mitigations:
  - Limit sessions to on-page tasks.
  - Rate-limit per device and account.
  - Require sign-in after N minutes.
- Native pricing ideas for Indian universities:
  - A per-admissions-season platform fee plus a per-qualified-lead fee pushed to the CRM.
  - Indian buyers may prefer annual fixed fees; per-lead pricing works for the pilot.

### Gaps
- No India-specific (Sarvam and similar) per-minute figures were gathered this pass; see the existing D:\vx\research notes.

## Q6. Third-order effects

### Takeaway
Crowd-sourced site maps built from extension sessions are a data asset, but they're also the thing owners and regulators will object to. An owner opt-out signal is coming whether or not Voxio offers one, so offering it first turns a liability into trust.

### Cited Findings
- Infrastructure is moving to default-deny for agents: Cloudflare blocks by default and lets owners block agents separately from search — [Press Gazette](https://pressgazette.co.uk/platforms/cloudflare-says-bot-blocking-is-fueling-publisher-ai-deals/); [CJR](https://www.cjr.org/analysis/cloudflare-blocks-ai-bots-from-scraping-web-content-without-permission.php)
- Courts and regulators are acting on undisclosed agents (Amazon v. Perplexity, CFAA claims) and on the platform side (Chrome's affiliate policy) — sources above.

### Inferences
- Network effect: maps made from user sessions improve navigation for everyone. This gives a cold-start advantage when selling native ("your site is already mapped"). It also means the maps could leak non-public URLs or form structures, so only public, unauthenticated pages should be mapped.
- Respect robots.txt AI directives, a `<meta name="voxio" content="noagent">` tag and a Cloudflare agent-block response. Publish the policy. An owner who opts out has given you a sales contact, not lost you a user.
- Regulatory attention will start with consumer harm (wrong fees or deadlines given to students), not with the technology. Every answer should cite its source and carry an "unofficial" label in extension mode.

### Gaps
- I found no evidence of an emerging standard for agent opt-out signals beyond robots.txt and Cloudflare (e.g. IETF AI-preferences work). Not searched.

---

## Recommended positioning
"Voxio is the official voice concierge that sites choose; the extension is a personal accessibility and navigation tool that never works against the site." Native (paid, B2B) is the business. The extension is a limited demand-discovery and accessibility channel that ends with a claim of the site.

## Concrete product and plan changes
1. **Neutral extension mode.** The extension never recommends or links to other domains or competitors. It answers only from the current page and its site, cites the source URL, and shows a "not affiliated with [site]" banner.
2. **Owner opt-out.** Honour robots.txt, a `voxio` meta tag, a `/.well-known/voxio` file and Cloudflare agent blocks. Publish an opt-out page. Opting out starts a sales follow-up.
3. **Claim this site.** An owner verifies the domain (DNS or meta tag) and gets the free aggregate dashboard: query volume, unanswered questions, top intents. No raw transcripts or PII without user consent (DPDP).
4. **Native tier adds:**
   - Approved-answer knowledge base and brand voice.
   - Meritto/LeadSquared/Salesforce lead push.
   - Counsellor handoff (WhatsApp or call).
   - Hindi and regional languages.
   - Analytics.
   - SSO-free embed.
   - On a claimed site, the extension switches to the native agent.
5. **Pricing.** Pilot: a season fee plus a per-qualified-lead fee (benchmark Fin's $9.99 per lead; set Indian pricing well below that). Enterprise: an annual fixed fee with a minute cap.
6. **Free-tier guardrails:**
   - Daily minute cap.
   - Sign-in after the first session.
   - Off-task use refused.
   - Cheaper model and TTS for free users.
   - Cost alerts at ₹/MAU thresholds.
7. **Sales message.** Lead with the content-gap report ("what students couldn't find"), never "we're already on your site". Don't sell it as WCAG/RPwD compliance; call it an additional accessible channel.
8. **Data policy.** Crowd-sourced maps cover only public, unauthenticated pages. A site that opts out has its map deleted. Document this before Web Store review.
9. **Platform hedge.** Assume Chrome or Gemini will commoditise generic browsing. Put roadmap effort into native integrations and Indic voice, not extension features.
