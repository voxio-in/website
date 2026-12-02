# Shipping an any-site AI voice agent as a browser extension: platform, technical and legal limits (as of 2026-11-08)

Note on sourcing: items marked [docs, not re-fetched] cite stable official documentation pages from prior knowledge; I did not re-fetch them this session, so verify before quoting. Everything else comes from search or fetch results gathered on 2026-11-08.

## 1. Store policy (Chrome Web Store 2026 update, Edge/Firefox/Safari)

### Takeaway
The July 1, 2026 CWS update, enforced from Aug 1, 2026, has two parts that matter here. Collected data must be necessary for the disclosed single purpose, and all collection must be prominently disclosed, including changes after install. Uploading page-structure observations to a shared site map is the riskiest data flow, because it serves Voxio's product rather than the user's task. Requesting <all_urls> does not get an extension banned, but it does bring slower, closer review.

### Cited Findings
- The policy update was announced July 1, 2026, with enforcement from August 1, 2026. Extensions out of compliance after that date "may face enforcement action." — [Chrome blog](https://developer.chrome.com/blog/cws-policy-updates-2026)
- Limited Use: data must be necessary for the disclosed single purpose, and "Collecting data for other purposes is prohibited." — [Chrome blog](https://developer.chrome.com/blog/cws-policy-updates-2026)
- Disclosure: all data collection must be prominently disclosed, even data closely related to the single purpose. Developers must proactively tell users if data handling changes after installation. — [Chrome blog](https://developer.chrome.com/blog/cws-policy-updates-2026)
- AI rule: new ban on extensions built to get around safety guardrails, usage restrictions or other protections on AI services. Prediction markets are added as a prohibited category. — [Chrome blog](https://developer.chrome.com/blog/cws-policy-updates-2026)
- The blog post itself says nothing new about consent mechanics or host permissions. — [Chrome blog](https://developer.chrome.com/blog/cws-policy-updates-2026)
- Commentators note the announcement names no specific penalties. The usual levers are rejecting updates and taking down the listing. — [Super Charge Browser](https://www.superchargebrowser.com/library/chrome-web-store-privacy-rules-august-2026/)
- Reviews may take longer for broad host patterns (`https://*/*`, `<all_urls>`), sensitive execution permissions, or large or hard-to-review code. New developers and new extensions get closer scrutiny. — [CWS review process](https://developer.chrome.com/docs/webstore/review-process)
- MV3 bans remotely hosted code. Remote logic is allowed only through documented APIs such as Debugger and User Scripts, and sandboxed pages and iframes are exempt (announcement reportedly effective Apr 15, 2024). The secondary copy of this announcement could not be verified on Google's site. — [chromium-extensions group](https://groups.google.com/a/chromium.org/g/chromium-extensions/c/NxpAGOEDI2U)
- Remote-code rules explained: JSON, prompts and config fetched from a server are fine; fetched JS/Wasm that gets executed is not. — [Chrome docs: remote hosted code, not re-fetched](https://developer.chrome.com/docs/extensions/develop/migrate/remote-hosted-code)
- The User Data policy requires a prominent in-product disclosure and affirmative consent before collecting personal or sensitive data that is not closely related to the described feature. Web browsing activity is listed as user data. — [CWS User Data FAQ, not re-fetched](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq)
- `activeTab` grants temporary host access only after a user gesture (action click, keyboard shortcut, context menu) and shows no install warning. — [Chrome docs: activeTab, not re-fetched](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab)

### Inferences
- The live agent (snapshot, act, discard) fits "necessary for single purpose." Pooling anonymised structure into a shared site map is the most likely policy flag. It needs separate opt-in consent and a disclosure that frames it as improving the user's own assistance. Even so, the data must be genuinely de-identified: page structure can contain names, roll numbers and URLs with tokens.
- Agent code has to ship inside the extension bundle. Server-sent "action plans" must stay as data, never eval'd scripts.
- Edge Add-ons and Firefox AMO run similar reviews. Firefox requires data-collection consent and source review for minified code. Safari requires packaging as a native App Store app via Xcode. I found no 2026-specific sources for these stores (gap).

### Gaps
- No official 2026 word on AI-agent-specific rules beyond the jailbreak ban. Edge, Firefox and Safari 2026 policy changes not researched in depth.

## 2. MV3 technical limits

### Takeaway
Voice works, but it needs a specific setup. The mic is captured in an offscreen document (reason USER_MEDIA), with permission first granted on an extension page. Some surfaces cannot be reached at all: chrome:// pages, the Web Store, the built-in PDF viewer, and other extensions' pages.

### Cited Findings
- The offscreen API requires the `offscreen` permission. The `USER_MEDIA` reason covers getUserMedia streams. — [Chrome docs: offscreen](https://developer.chrome.com/docs/extensions/reference/api/offscreen?authuser=4)
- The mic permission prompt can't be shown from an offscreen document. The workaround is to request permission once from a visible extension page or popup; the grant then applies to the chrome-extension:// origin. — [chromium-extensions thread](https://groups.google.com/a/chromium.org/g/chromium-extensions/c/V09VMCLzvWM); [GitHub samples issue](https://www.github.com/GoogleChrome/chrome-extensions-samples/issues/821)
- `tabCapture` gets a tab audio stream ID without a web permission prompt. — [chromium-extensions thread](https://groups.google.com/a/chromium.org/g/chromium-extensions/c/V09VMCLzvWM)
- The MV3 service worker terminates after about 30s idle, and a single request can't run past about 5 minutes. Active extension API events and WebSocket traffic (Chrome 116+) extend its life. — [Chrome docs: SW lifecycle, not re-fetched](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle)
- Built-in PDF viewer: Chromium's injection code blocks scripts in the PDF content frame, and the OOPIF PDF change broke content scripts. — [Chromium source](https://chromium.googlesource.com/chromium/src/+/main/extensions/renderer/extension_injection_host.cc); [chromium-extensions thread](https://groups.google.com/a/chromium.org/g/chromium-extensions/c/t8FobNijFLg)
- `chrome.dom.openOrClosedShadowRoot()` lets content scripts reach closed shadow roots. — [chromium-extensions thread](https://groups.google.com/a/chromium.org/g/chromium-extensions/c/t8FobNijFLg)
- Content scripts never run on chrome:// pages or the Chrome Web Store. Cross-origin iframes need `all_frames` plus host permission for the frame's origin. — [Chrome docs: content scripts, not re-fetched](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts)

### Inferences
- Run WebRTC and audio in the offscreen document, not in content scripts, so site CSP and site Permissions-Policy can't interfere and the mic prompt shows the extension, not the site. Content scripts run in an isolated world that page CSP doesn't block, but any UI injected into the page can still be affected by it.
- Payment gateways usually sit in cross-origin iframes (Razorpay, PayU) and are often closed or hardened, so the agent should hand those steps back to the user.

### Gaps
- No current authoritative statement found on offscreen mic prompts in Chrome 13x.

## 3. Site detection and anti-bot

### Takeaway
An agent acting inside the user's real, logged-in browser avoids most fingerprinting that catches headless crawlers. Even so, synthetic DOM events report `isTrusted=false`, and vendors now classify AI agents explicitly. A server-side crawler of public pages will hit Cloudflare's default AI-bot block.

### Cited Findings
- Since July 2025, Cloudflare blocks AI crawlers by default on new domains and offers Pay Per Crawl (HTTP 402 with pricing; beta). — [The Register](https://www.theregister.com/2025/07/01/cloudflare_creates_ai_crawler_toll/)
- DataDome markets AI-agent detection using client-side behavioural and device signals, cryptographic identification and fingerprinting. It claims about 8B AI-agent requests in Jan–Feb 2026 and says 80% of agents don't self-identify (vendor claims). — [DataDome](https://datadome.co/agent-trust-management/ai-agent-detection/); [DataDome docs](https://docs.datadome.co/docs/ai-agent-identification)
- Amazon alleged that Perplexity "concealed" Comet's agents to keep accessing the site. — [MediaPost](https://www.mediapost.com/publications/article/413382/judge-bans-perplexitys-shopping-agent-from-access.html)

### Inferences
- `element.click()` and `dispatchEvent` give untrusted events. Sites that check `isTrusted` (some payment, CAPTCHA and anti-fraud flows) will ignore them. Trusted input requires the `chrome.debugger` API (Input.dispatchMouseEvent), which shows a "started debugging this browser" banner and is a sensitive permission that draws heavy review.
- CAPTCHAs must always go back to the human. Automating them likely counts as circumvention, and arguably falls under the new CWS "circumvent protections" spirit.
- Do not hide agent activity. In the Amazon case, concealment was the key allegation.

### Gaps
- Not researched: Cloudflare Web Bot Auth / signed agents, and Akamai specifics. IETF aipref status not found in search.

## 4. Legal

### Takeaway
US law has moved in favour of user-directed agents. On Aug 4, 2026 the Ninth Circuit held that the user, not the agent maker, "accesses" the site, but the ruling is preliminary and limited to its record. Contract (ToS), trespass and state-law claims remain, as do CFAA claims after explicit revocation and bot-concealment theories. Server-side crawling carries more risk than in-browser agents. Indian law is unsettled.

### Cited Findings
- Amazon sued Perplexity in Nov 2025 (N.D. Cal. 3:25-cv-09514). In Mar 2026 Judge Chesney granted a preliminary injunction, finding "strong evidence" Comet accessed the site "without authorization." — [Bloomberg](https://www.bloomberg.com/news/articles/2026-03-10/amazon-wins-court-order-blocking-perplexity-s-ai-shopping-bots); [MediaPost](https://www.mediapost.com/publications/article/413382/judge-bans-perplexitys-shopping-agent-from-access.html)
- Aug 4, 2026: a unanimous Ninth Circuit panel (No. 26-1444, Judge M. Smith) vacated the injunction. It held that "it is the user who 'accesses' Amazon's computers" and did not decide the authorization or damages questions. The ruling is preliminary and remanded. — [Opinion PDF](https://abovethelaw.com/wp-content/uploads/sites/4/2026/08/26-1444-2026-08-04.pdf); [Eric Goldman](https://blog.ericgoldman.org/archives/2026/08/ninth-circuit-lifts-restrictions-on-agentic-ai-accessing-amazon.htm); [Cooley](https://www.cooley.com/news/insight/2026/2026-08-06-ninth-circuit-rules-on-ai-agent-access-to-third-party-websites-under-cfaa)
- Amazon petitioned for rehearing en banc on Aug 18, 2026. A later report says the court again rejected Amazon's bid; exact details unconfirmed. — [MediaPost](https://www.mediapost.com/publications/article/417793/)
- Meta v. Bright Data (Jan 2024): Meta's terms did not bar logged-off scraping of public data, and Meta dropped the case. Commentators call the ruling fact-specific. — [Calcalist](https://www.calcalistech.com/ctechnews/article/h1zshv53p); [Zyte](https://www.zyte.com/blog/california-court-meta-ruling)
- X v. Bright Data: claims dismissed May 2024 (no harm shown; copyright preemption). X was later allowed to proceed on server-impairment allegations. — [MediaPost](https://www.mediapost.com:443/publications/article/395944/judge-throws-out-xs-claims-against-data-scraper.html); [MediaPost](https://www.mediapost.com/publications/article/401510/x-corp-can-revive-scraping-battle-with-bright-dat.html)
- Ryanair v. Booking: a July 2024 jury found a CFAA violation. The judge then set it aside because Ryanair hadn't proven $5,000 in loss (Jan 2025). Appeal status unknown. — [Irish Legal News](https://www.irishlegal.com/articles/judge-overturns-ryanairs-us-court-win-against-bookingcom); [JD Supra](https://jdsupra.com/legalnews/ryanair-wins-jury-verdict-against-8917802)
- India: the government told the Rajya Sabha that scraping public user data for AI training is punishable under IT Act s.43 (civil; s.66 criminal if dishonest or fraudulent). DPDP s.3(c)(ii) exempts data made public by the data principal, but "publicly available" is undefined and the government still insists on consent. — [law.asia](https://law.asia/india-data-scraping-regulation/); [IAPP](https://iapp.org/news/a/scraping-public-data-in-india-innovation-enabler-or-privacy-threat-); [India Briefing](https://www.india-briefing.com/news/india-dpdp-act-publicly-available-personal-data-46899.html/)
- hiQ v. LinkedIn: scraping public pages is likely not "without authorization" under the CFAA (9th Cir. 2022). hiQ later lost on breach of contract, and the case settled in Dec 2022. — [EFF summary, not re-fetched](https://www.eff.org/cases/hiq-v-linkedin)

### Inferences
- Per-user, user-directed actions in the user's own session are the strongest legal position. Logged-in crawling, ignoring cease-and-desist letters, and spoofing a human identity are the weakest.
- The site map built from user sessions is a separate risk: those observations may come from logged-in pages, which falls under contract and DPDP exposure. Limit it to structural data with no values, ideally from public pages only.
- Respect a site's explicit revocation (C&D or a block list). Keep an opt-out list for site owners.

### Gaps
- Ryanair appeal outcome; IETF aipref final status; ToS clause survey of Indian admissions portals.

## 5. Mobile reality

### Takeaway
About two-thirds of Indian web traffic is mobile, and Chrome Android does not support extensions. A desktop extension therefore misses most Indian users, including most admissions traffic, which is likely even more mobile-heavy.

### Cited Findings
- India mobile vs desktop, Jun 2026: about 67.4% mobile, 32.6% desktop. Aug 2026: 64.7 / 35.3. Some Sept figures show about 78% (inconsistent; verify). — [Statcounter](https://gs.statcounter.com/platform-market-share/desktop-mobile/india)
- Kiwi Browser was discontinued in Jan 2025 and removed from Play. Its extension code was ported to Edge Canary for Android, which requires Developer Options. Firefox Android supports extensions. — [Neowin](https://www.neowin.net/news/kiwi-browser-takes-final-breath-but-at-least-some-of-it-will-live-on-in-microsoft-edge/); [Reclaim The Net](https://reclaimthenet.org/kiwi-browser-shutdown-mobile-extension-support-moves-to-edge)
- Gemini in Chrome on Android with auto browse reached US AI Pro/Ultra subscribers on Aug 18, 2026. — [Google blog](https://blog.google/products-and-platforms/products/chrome/gemini-in-chrome-android-auto-browse/)

### Inferences
- Mobile users can only be reached by an on-site embed (the site owner's consent path), not an extension. Safari iOS extensions exist but need an App Store app, and iOS share in India is small.

### Gaps
- No education/admissions-specific device split found. Edge Android stable extension status in 2026 unverified.

## 6. Competitive/platform risk

### Takeaway
Browser vendors are building agentic browsing into the browser. For now it is mostly paywalled or US-first, but Google controls both Chrome and its store, so a third-party "agent on any site" extension sits in a shrinking gap with platform-owner risk.

### Cited Findings
- Gemini in Chrome auto browse launched Jan 28, 2026 as a preview for US AI Pro/Ultra; users approve purchases and logins. Gemini in Chrome expanded to India in March 2026. Auto browse availability outside the US is unclear. — [SiliconANGLE](https://siliconangle.com/2026/01/28/google-lets-browser-take-control-major-updates-gemini-chrome/); [Pasquale Pillitteri](https://pasqualepillitteri.it/en/news/3256/gemini-in-chrome-skills-how-they-work-countries-availability)
- ChatGPT Atlas: the browser is free, but agent mode is for paid tiers. — [Yahoo Tech](https://tech.yahoo.com/ai/chatgpt/articles/chatgpts-atlas-browser-shows-potential-120000650.html)
- Edge: a May 2026 report says Copilot Mode is being retired in favour of "Browse with Copilot" for M365 Premium (US). This conflicts with earlier "free" reports; unconfirmed. — [ProxyOps](https://proxyops-dev.pages.dev/artiklar/ai-browser-watch-week-21-2026)
- Opera Neon costs $19.90/month; in Apr 2026 it added an MCP connector so outside AI clients can operate the browser. — [Technobezz](https://www.technobezz.com/news/opera-launches-neon-ai-browser-for-20-monthly-with-access-to-2026-01-11-gcph)

### Inferences
- Second-order effects: sites will harden against generic agents (as Amazon did) and move to agent-identity schemes (DataDome, Cloudflare). An unidentified third-party extension ends up in the "unknown agent" bucket.
- Third-order effects: when Gemini auto browse becomes free in India, the generic extension's value collapses. Voxio's defensible position is site-owner-consented embeds with voice, Indic languages and site knowledge. The extension is better treated as a demo or acquisition channel than as the core product.

### Gaps
- Pricing for Comet, Copilot and Gemini auto browse in India as of Nov 2026 not verified.

## Summary: hard blockers vs manageable risks, and design rules

Hard blockers (technical or structural):
- No extensions on Chrome Android, and about 65–67% of Indian traffic is mobile.
- No access to chrome:// pages, the Web Store or the built-in PDF viewer. Payment iframes and closed widgets are often unreachable.
- Synthetic events are `isTrusted=false` unless the debugger API is used, which brings a banner and heavy review. CAPTCHAs can't be automated, legally or by policy.
- Server-side AI crawlers are blocked by default on Cloudflare sites.
- Remote executable code is banned, so agent logic ships in the bundle.

Manageable risks:
- <all_urls> review delay; mitigate with activeTab or optional host permissions.
- Limited Use and disclosure for the site map; mitigate with separate opt-in and structure-only data.
- Legal: favourable 9th Cir. ruling (preliminary), remaining ToS and contract claims, India s.43/DPDP ambiguity.
- Platform competition from Gemini, Atlas and Comet.

Design rules:
1. Permissions: `activeTab` + `scripting` + `offscreen` + `storage`. Ask for host access per site through `optional_host_permissions` when the user invokes the agent, with no <all_urls> at install. Avoid `debugger` and `tabCapture` unless essential.
2. Audio: an offscreen document (USER_MEDIA) holds mic and WebRTC; a one-time extension page requests mic permission. Never use getUserMedia in the page context.
3. Single purpose: "voice assistant that operates the current tab at your request." Act only on explicit user requests, show visible action highlights, and require confirmation for submit, pay or login.
4. Data: send page snapshots to the server only for the active request, redact form values, passwords and payment fields, and keep nothing by default. List everything in the privacy policy and CWS data disclosures, and notify users of changes.
5. Shared site map: off by default, with a separate in-extension consent screen. Collect structural selectors and labels only (no values, no query strings, and nothing from logged-in or form-value contexts). Honour a site-owner opt-out list.
6. No concealment: identify agent activity where possible (agent identity schemes), honour C&D letters and site blocks, never solve CAPTCHAs, never circumvent paywalls or rate limits.
7. Crawler: obey robots.txt and AI preference signals, use a declared user agent, pay or skip on 402, and crawl public pages only.
8. Code: all executable logic is bundled; server responses are data only.
9. Mobile and consent path: make the site-owner embed the primary product; the extension is secondary.
