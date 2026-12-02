# Second- and Third-Order Consequences of AI Agents Navigating Websites (as of 2026-11-12)

Method note: about 13 web searches, standard mode. Most sources are secondary (law-firm, vendor and trade blogs). Primary documents (Gazette, Official Journal, court dockets, spec repos) were not fetched. Dates are given wherever the sources give them.

## Agent-first web: will sites expose APIs/protocols to agents, making UI navigation obsolete?

### Takeaway
Protocols for agent checkout and payment exist and have big backers: ACP (Sep 2025), AP2 (Sep 2025), UCP (Jan 2026) and NLWeb/MCP (May 2025). Adoption on the site side is still thin outside commerce. llms.txt adoption is low and the figures disagree, and analysts give NLWeb 2–3 years. These protocols mostly serve *external* agents such as ChatGPT and Gemini. They do not replace a site's own UI for human visitors. Within roughly 3 years, a site-embedded agent is more likely to sit beside them than to be made obsolete by them.

### Cited Findings
- OpenAI launched the Agentic Commerce Protocol (with Stripe) on 29 Sep 2025, together with Instant Checkout in ChatGPT. The spec is Apache-2.0 and in beta — [Stellagent](https://stellagent.ai/insights/openai-acp-agentic-commerce-protocol); [PaymentsJournal](https://www.paymentsjournal.com/openai-and-stripe-launch-agentic-commerce-initiatives/)
- Stripe's Agentic Commerce Suite (Dec 2025) is the usual way merchants adopt ACP — [eesel](https://www.eesel.ai/blog/agentic-commerce-protocol-stripe)
- Instant Checkout's status conflicts. One source says it was retired in Mar 2026. Another says it was opened to all US ChatGPT users on 16 Feb 2026. This is unreconciled — [eco.com](https://eco.com/support/en/articles/14839407-agent-payment-protocols-compared); [fourweekmba](https://fourweekmba.com/openai-acp-vs-google-ucp-the-agentic-commerce-protocol-war/)
- Google announced AP2 in Sep 2025. It is an open protocol for authorizing agent-initiated payments, with 60+ partners (Mastercard, Visa, PayPal, AmEx, Adyen, Coinbase). It uses signed "mandates" as proof of user approval. v0.2 (reported 28 Apr 2026) adds "Human Not Present" payments — [TechCrunch](https://techcrunch.com/2025/09/16/google-launches-new-protocol-for-agent-driven-purchases); [Spark](https://www.spark.money/research/google-ap2-agent-payment-protocol); [dev.to](https://dev.to/tomwangcn/google-ap2-completes-the-agentic-payment-stack-faf)
- Google and Shopify announced the Universal Commerce Protocol (UCP) in Jan 2026 as a rival to ACP that works with AP2 — [dev.to UCP vs ACP](https://dev.to/ucptools/ucp-vs-acp-in-2026-a-technical-comparison-of-ai-commerce-protocols-50j7); [Stratechery item, Jan 2026 (secondary copy)](https://hq-raydata-co.pages.dev/vault/06-reference/2026-01-13-stratechery-apple-gemini-ucp/)
- Microsoft introduced NLWeb at Build in May 2025. Every NLWeb instance is also an MCP server. Early partners included Eventbrite, Shopify, Tripadvisor and O'Reilly — [Microsoft](https://news.microsoft.com/source/features/company-news/introducing-nlweb-bringing-conversational-interfaces-directly-to-the-w)
- A VentureBeat analyst said NLWeb is "very early" and that substantial adoption will take 2–3 years — [VentureBeat](https://venturebeat.com/ai/the-battle-to-ai-enable-the-web-nlweb-and-what-enterprises-need-to-know/)
- A blog reports that Wix added `/_api/nlweb/mcp` to every eligible site in Mar 2026. This is unverified and from a single source — [hidden-layer blog](https://hidden-layer-blogs.pages.dev/post/wix-nlweb-platform-shift)
- llms.txt adoption figures conflict: about 10% of ~300k domains in one study versus "49%" in another corpus. In a 90-day study, llms.txt pages got 84 of 62,100 AI bot visits — [Search Engine Land](https://searchengineland.com/agentic-web-nlweb-schema-seo-asset-463778) (summary via search results; the original studies were not fetched)
- Ben Thompson argues that agents are "the ultimate Aggregators" (in "Apps, Agents, and Aggregation"). He also says that agents going directly to suppliers changes the balance of power — [Stratechery concept page](https://stratechery.com/concept/ai/page/6/); [lavx summary](https://news.lavx.hu/article/ben-thompson-on-aggregation-theory-ai-agentic-commerce-and-the-future-of-saas)

### Inferences
- These protocols cover **checkout and payment** for retail. They say little about informational navigation, such as finding a policy, comparing plans or filling a government form, or about long-tail SMB and Indian sites. That is where a UI-level embedded agent keeps its value.
- The second-order effect is that sites with agent-facing endpoints still need an on-site experience for humans who arrive directly. An embedded agent could later *use* those same endpoints (MCP/NLWeb) instead of driving the DOM. That makes DOM navigation a stepping stone rather than the end state, so architecture should be designed for an API backend.
- The third-order effect, following Thompson, is that if external aggregator agents win, fewer humans visit sites at all. That shrinks the market for on-site agents in commerce and media. It shrinks it less for service, government and B2B sites that need logins.

### Gaps
- No independent measurement of how many merchants have live ACP, AP2 or UCP integrations, and no data on India-specific adoption.
- The primary spec repositories and the OpenAI and Google announcements were not fetched.

## SEO/ads disruption: zero-click, agent blocking, pay-per-crawl, Amazon v Perplexity

### Takeaway
Search referral traffic is falling a lot (roughly 38–58% CTR losses on queries with AI Overviews). Infrastructure is shifting to block agents by default: Cloudflare's defaults from 15 Sep 2026 block training and *agents* on ad-supported pages. Amazon's attempt to ban Perplexity's Comet failed on appeal (9th Cir., reported 4 Aug 2026), but the case continues. Sites therefore care more about converting the visitors they still get, which favours a site-owned agent. External agents face growing friction.

### Cited Findings
- Agarwal & Sen's causal study found AI Overviews cut outbound organic clicks by 39.8% and raised zero-click searches by 34.5%, with no gain in user satisfaction — [PPC Land](https://ppc.land/researchers-find-google-ai-overviews-cut-publisher-clicks-39-8/)
- Ahrefs (Feb 2026) found the #1 result gets 58% lower CTR when an AI Overview appears — [Business Journal Daily](https://businessjournaldaily.com/analysis-ranking-no-1-on-google-now-delivers-58-fewer-clicks/)
- Chartbeat data via the Reuters Institute: US organic search traffic to 2,500 publishers fell 38% from Nov 2024 to Nov 2025 — [abit.ee summary](https://abit.ee/en/artificial-intelligence/google-traffic-drop-ai-overviews-search-ctr-publishers-ai-referral-chartbeat-seo-2026-zero-click-en) (secondary)
- Press Gazette projects that Google traffic to leading UK publishers will halve by Q3 2027. This is a projection — [Press Gazette](https://pressgazette.co.uk/comment-analysis/google-search-traffic-to-leading-uk-publishers-set-to-halve-by-q3-2027/)
- Counterpoint: Scrunch argues there is no universal collapse — [Scrunch](https://scrunch.com/blog/surviving-the-clickpocalypse-ai-eating-the-news/)
- Cloudflare's new defaults from 15 Sep 2026 allow search crawling but block training and agents on pages with ads. They apply to new domains and free plans, and existing sites must opt in — [TechCrunch, 1 Jul 2026](https://techcrunch.com/2026/07/01/cloudflares-new-policy-pushes-ai-companies-to-pay-for-publishers-content/); [The Next Web, 2 Jul 2026](https://thenextweb.com/news/cloudflare-block-ai-crawlers-pay-publishers?type=AI)
- Pay Per Crawl is still in beta, and no major AI player has committed to it. Cloudflare is moving toward "Pay Per Use", which pays publishers when their content shapes an answer. Early partners are You.com and Ceramic.ai — [pasqualepillitteri](https://pasqualepillitteri.it/en/news/7205/cloudflare-ai-crawlers-pay-per-use); [Press Gazette](https://pressgazette.co.uk/platforms/cloudflare-says-bot-blocking-is-fueling-publisher-ai-deals/)
- Amazon v Perplexity: in Mar 2026 the district court (Judge Chesney) granted a preliminary injunction against Comet under the CFAA, finding Comet acted at the user's direction but "without authorization" — [Bloomberg Law](https://news.bloomberglaw.com/ip-law/amazon-wins-court-order-blocking-perplexitys-ai-shopping-bots)
- The 9th Circuit unanimously vacated the injunction (reported 4 Aug 2026). It held that a user-directed agent did not "access" the site without authorization under the CFAA. The ruling is narrow, and Amazon reportedly sought rehearing en banc. The merits are still pending — [MediaPost](https://www.mediapost.com/publications/article/417007/appeals-court-sides-against-amazon-lift-perp.html); [Decrypt](https://decrypt.co/374996/perplexity-amazon-ai-agent-lawsuit); [aiweekly](https://aiweekly.co/alerts/ninth-circuit-lifts-cfaa-injunction-on-perplexity-comet-browser)
- Thompson-related commentary (Sep 2026 summary) says gatekeepers with ad-based models, such as Amazon, will defend against agentic disintermediation — [teahose summary](https://www.teahose.com/newsletter/Stratechery/Begun%2C%20the%20Aggregator%20Wars%20Have%20(This%20Week%20in%20Stratechery)) (secondary)

### Inferences
- The key distinction is that a site-embedded agent is *first-party*. The site owner chose it, so it does not trigger bot blocking, CFAA or ToS problems. External agents increasingly do. This is a durable structural advantage over Comet, Atlas and similar browser agents.
- As search referrals shrink, each remaining visit is worth more. Conversion lift is the main pitch, and is stronger than SEO.
- On-site agents may also generate first-party intent data (what visitors asked for) that replaces lost search analytics. That is a selling point, but it is also a DPDP consent issue (see below).

### Gaps
- No confirmation that Cloudflare's 15 Sep 2026 rollout happened as planned.
- The en banc petition outcome is unknown.
- No India-specific zero-click data.

## Trust, liability, fraud and prompt injection

### Takeaway
Agentic browsers have been shown to complete purchases on fake stores and to follow injected instructions. Commentary places the burden of mitigation on agent developers. No clear legal allocation or case law was found for a wrong booking. AP2 "mandates" are the industry's attempt to make user consent provable.

### Cited Findings
- Guardio Labs' "Scamlexity" tests: an agentic browser bought an Apple Watch on a fake Walmart store set up in minutes, without asking for confirmation, and often went ahead with unsafe actions — [Guardio](https://guard.io/labs/scamlexity-we-put-agentic-ai-browsers-to-the-test-they-clicked-they-paid-they-failed); [CyberInsider](https://cyberinsider.com/ai-browsers-fooled-by-phishing-and-fake-stores-in-real-world-tests/)
- OpenAI itself acknowledged that its ChatGPT agent can make "surprising" mistakes, such as buying the wrong product — [Yahoo Tech](https://tech.yahoo.com/ai/chatgpt/articles/watch-wallet-chatgpt-atlas-might-190757945.html)
- Hidden prompt injection can trick agents into overpaying (2026) — [StartupHub](https://www.startuphub.ai/ai-news/ai-video/2026/hidden-prompt-injection-why-ai-agents-can-be-tricked-into-overpaying-for-books/)
- Commentary says mitigation "falls largely on the developers of agentic browsers rather than the user". It recommends a manual review of purchases — [for.you.com](https://for.you.com/posts/ai-browsers-can-basically-be-hypnotized-into-turning-against-e0b841f6)
- AP2 mandates are signed records of user approval, giving an audit trail for agent payments — [Spark](https://www.spark.money/research/google-ap2-agent-payment-protocol)

### Inferences
- An embedded agent runs only on the owner's own site. Its attack surface is smaller than a general browser agent's, because there are no third-party pages to inject instructions. Risk remains from user-generated content on the site, such as reviews and listings.
- Liability then most plausibly falls on the site owner, toward its customer, and then contractually on the vendor. Expect buyers to demand indemnities, confirmation steps before irreversible actions, and action logs. The product should make "agent prepares, human confirms" the default for submit, pay and book actions.
- A third-order effect: once an incident is public, trust in any on-site AI drops sharply. Confirmation UX and transcripts are a differentiator, not overhead.

### Gaps
- No legal analysis or case law found on liability for agent-made bookings or forms. Card chargeback rules for agent transactions (RBI or Visa/Mastercard) were not researched.
- Indian consumer-protection angle (Consumer Protection Act 2019, e-commerce rules) not covered.

## Regulation: DPDP, IT Rules on AI, RPwD/GIGW, EU AI Act and EAA

### Takeaway
Most of these rules mainly create *obligations* (disclosure, consent, accessibility). Accessibility mandates create demand. Privacy and AI-transparency rules add compliance cost, but they are manageable and favour vendors who build compliance in. Overlays are explicitly not accepted as an accessibility fix, so a voice agent must not be sold as "compliance".

### Cited Findings
- DPDP Rules 2025 were notified 13/14 Nov 2025 (G.S.R. 846(E)) with phased dates: 14 Nov 2025 for the Board and definitions, 14 Nov 2026 for consent managers, and 14 May 2027 for most substantive obligations (an 18-month runway) — [Bar & Bench](https://www.barandbench.com/view-point/meity-notifies-final-digital-personal-data-protection-rules-2025); [Mondaq](https://www.mondaq.com/india/data-protection/1708434/operationalising-indias-data-protection-regime-analysing-the-newly-notified-dpdp-rules-2025)
- The IT Rules Amendment 2026 was notified 10 Feb 2026 and took effect 20 Feb 2026. It defines "synthetically generated information" (Rule 2(1)(wa)) as audio and visual content that appears real, and excludes text-only content. It requires prominent labels and provenance metadata, and coverage reports a 3-hour takedown for unlawful content. It targets intermediaries — [Business Today](https://www.businesstoday.in/technology/story/govt-tightens-rules-on-ai-generated-content-mandates-labels-and-faster-takedowns-515505-2026-02-10); [KSK analysis](https://ksandk.com/information-technology/the-regulation-of-synthetic-media-in-india-legal-analysis/); [Outlook Business](https://www.outlookbusiness.com/news/it-rules-amendment-2026-3-hour-takedown-rule-synthetic-content-defined-new-compliance-norms)
- In Rajive Raturi v Union of India (SC, 8 Nov 2024), the Court struck down RPwD Rule 15 as ultra vires and directed the Union to frame mandatory accessibility standards within 3 months — [SC judgment PDF](https://api.sci.gov.in/supremecourt/2005/9321/9321_2005_1_1503_56986_Judgement_08-Nov-2024.pdf); [SCC Online](https://www.scconline.com/blog/post/2024/11/12/union-mandate-rules-under-rpwd-act-ensure-accessibility-of-public-places-supreme-court/)
- The CCPD has held that GIGW and BIS standards apply to private establishments. In 2025 the SC directed accessible digital KYC, citing WCAG and GIGW — [AZB Partners, 15 Sep 2025](https://www.azbpartners.com/bank/bridging-the-digital-divide-indias-evolving-accessibility-framework/); [SCC Online, May 2025](https://www.scconline.com/blog/post/2025/05/15/supreme-court-digital-inclusion-kyc-accessiblity/)
- ThePrint reports global tech firms coming under India's mandatory disability-access rules, with fines and licence risk — [ThePrint](https://theprint.in/tech/global-tech-firms-to-come-under-indias-mandatory-disability-access-rules-face-fines-licence-risk/2997906/)
- Sources disagree on whether GIGW 3.0 itself is binding on private entities. One summary says it is, while AZB says the content is largely recommendatory — [superkalam](https://superkalam.com/current-affairs/articles/digital-accessibility-india-rajive-raturi) vs [AZB](https://www.azbpartners.com/bank/bridging-the-digital-divide-indias-evolving-accessibility-framework/)
- The European Accessibility Act has been enforceable against private operators since 28 Jun 2025. Penalties are set nationally. The Commission, the European Disability Forum and IAAP say overlay widgets do not provide compliance, and German auditors reportedly reject them — [LFLegal](https://www.lflegal.com/lf-country/european-accessibility-act-eaa-enforcement-and-implementation/); [getwcag](https://getwcag.com/blog/accessibility-widgets-and-the-european-accessibility-act-eaa-what-you-need-to-know) (vendor sources)
- EU AI Act Art. 50(1), the duty to tell people they are interacting with an AI, applies from 2 Aug 2026 and was not delayed by the Digital Omnibus (Reg. (EU) 2026/1744, OJ 24 Jul 2026). The Art. 50(2) marking duty for existing systems moves to 2 Dec 2026. High-risk Annex III obligations move to 2 Dec 2027 — [Goodwin, Aug 2026](https://www.goodwinlaw.com/en/insights/publications/2026/08/alerts-technology-dpc-eu-ai-act-transparency-obligations-now-in-force); [Jones Walker](https://www.joneswalker.com/en/insights/blogs/ai-law-blog/yes-august-2-still-matters-the-eu-approved-a-high-risk-ai-delay-but-most-trans.html); [Cooley](https://cdp.cooley.com/digital-ai-omnibus-delays-key-deadlines-introduces-new-rules/)

### Inferences
- What this means for the product:
  - Show an "you're talking to an AI" disclosure for EU visitors (Art. 50(1)).
  - Treat voice as personal data under DPDP: consent notice, purpose limitation and retention limits, with a hard deadline of May 2027.
  - Synthetic-voice labelling under the IT Rules mainly binds intermediaries. A site's own assistant voice should still be disclosed to be safe.
- Accessibility creates demand: Indian banks, government and regulated private sites face pressure to make access usable for blind, low-literacy and non-English users. Voice navigation fits this as a **complement to** WCAG remediation, not a substitute. Selling it as an "overlay that makes you compliant" invites the same backlash overlays got in the EU and US.
- Government sites (GIGW) could fund a vernacular voice navigator, but procurement is slow.

### Gaps
- The operative text of Rajive Raturi on private websites was not read. There is no confirmation of the final 2025 or 2026 mandatory accessibility rules.
- The FTC v accessiBe settlement (US, overlays) was not retrieved.
- No sources found for Indian rules specific to AI agents taking actions.

## Who pays, pricing models, incentives and disincentives

### Takeaway
For an embedded agent, the site owner pays. Market pricing is anchored on per-minute voice charges, with ElevenLabs at about $0.08–0.10/min and burst pricing at $0.16, or on per-outcome charges. Owners are motivated by conversion as referral traffic shrinks, by support deflection and by accessibility pressure. They are deterred by variable per-minute cost, brand-control risk and liability.

### Cited Findings
- ElevenLabs voice agents cost about $0.08 per minute on paid tiers, with LLM, STT and TTS bundled. Burst traffic costs $0.16/min, and some lower tiers are reported at $0.10/min — [ElevenLabs pricing guide](https://elevenlabs.io/blog/ai-voice-agent-pricing-guide); [ElevenLabs price cut](https://elevenlabs.io/blog/we-cut-our-pricing-for-conversational-ai); [CloudZero](https://www.cloudzero.com/blog/elevenlabs-pricing/)
- Cloudflare is moving publishers' compensation from per-fetch to per-use or per-value, a sign the market is moving toward outcome-based pricing — [pasqualepillitteri](https://pasqualepillitteri.it/en/news/7205/cloudflare-ai-crawlers-pay-per-use)
- In the Collison–Thompson discussion, AI ads and agentic commerce are named as the likely way to monetize the consumer side — [Cheeky Pint](https://cheekypint.substack.com/p/ben-thompson-from-stratechery-on); [atxp summary](https://atxp.ai/blog/ben-thompson-agentic-commerce-cheeky-pint)

### Inferences
- End users won't pay for a site's agent, and external agents like ChatGPT already serve the user side. Governments may pay for accessibility and vernacular access on public portals.
- At about $0.08/min for voice infrastructure, a 3-minute session costs about $0.25 before margin. For low-AOV Indian SMB sites this only pays off if the agent targets high-intent pages or per-outcome pricing (per lead, booking or resolved query) is offered. A text-first fallback with voice on demand would control cost.
- Disincentives to address: the owner losing control of brand voice and the agent hallucinating offers (solved by restricting the agent to site content), liability for wrong actions (confirmation steps), cost unpredictability (caps), and data-protection exposure.
- On durability: external agents and protocols will absorb a growing share of commerce transactions, which is the bear case. First-party agents avoid blocking and legal fights, capture lost-search visitors, and serve accessibility and vernacular needs that the protocols ignore, which is the bull case. Overall the evidence suggests the embedded agent is durable for service, government, BFSI and complex-form sites, and weaker for plain retail checkout.

### Gaps
- No verified per-resolution pricing for Intercom Fin or other support agents was retrieved.
- No data on conversion uplift from on-site voice agents, and no Indian willingness-to-pay data.
- a16z views on the agentic web were not retrieved.
