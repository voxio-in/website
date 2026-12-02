# Red team of SITE_KNOWLEDGE_PLAN.md (D:\vx\website\web\docs\SITE_KNOWLEDGE_PLAN.md)

Method: read the plan in full; ran live curl checks on jecrcuniversity.edu.in on 2026-11-08 (robots.txt, admission-sitemap.xml, 3 MBA course pages); ran 4 web searches. Budget limits meant several research claims rest on well-known papers that I cite by canonical URL but did not re-read this session. Those are marked "(not re-read)".

## Q1. Shared map, "3+ users" rule and verification (§1.4, §1.5, §9.1, §6.1, §6.2)

### Takeaway
The "3+ different users report the same descriptor" path (§1.5) is a Sybil-weak threshold. Anyone with a SDK key or several browser profiles can meet it, and it lets content into a map that every customer shares. The cookieless-refetch path is much stronger and should be the only way public data gets in. Call-derived SiteTasks/SiteNotes (§6.1) are a second way to poison the map, and the plan does not gate them.

### Cited Findings
- One software-emulated "ghost" device with limited resources could fill Waze with fake congestion and accident reports that rerouted real drivers. The root cause was that user-reported data had no reliable authentication. Sybils "overwhelm contributions from any legitimate users." — [Wang et al., Ghost Riders / Defending against Sybil Devices in Crowdsourced Mapping Services](https://arxiv.org/abs/1508.00837); [TON version PDF](https://gangw.web.illinois.edu/waze-ton.pdf)
- Google reports that in 2024 it blocked or removed 240M+ policy-violating reviews and 70M+ edits, and removed or blocked 12M+ fake Business Profiles. These are Google's own transparency numbers; secondary sources disagree on whether 12M is the 2023 or 2024 figure. — [Search Engine Roundtable](https://www.seroundtable.com/google-maps-spam-fighting-2024-39186.html); [Google blog](https://blog.google/products-and-platforms/products/maps/how-we-fight-fake-business-profiles-google-maps)
- Douceur's original Sybil result: without a logically central authority that certifies identities, one entity can always present many identities (not re-read). — [Douceur 2002, The Sybil Attack](https://www.microsoft.com/en-us/research/publication/the-sybil-attack/)
- k-anonymity ("at least k records share it") does not prevent attribute disclosure when the k records are all the same (homogeneity) or when the attacker has background knowledge. l-diversity was proposed for that reason (not re-read). — [Machanavajjhala et al., l-Diversity](https://dl.acm.org/doi/10.1145/1217299.1217302); [Sweeney, k-anonymity](https://dl.acm.org/doi/10.1142/S0218488502001648)

### Inferences
- §1.5's "3+ users" means 3 user identities, and in Voxio an identity is whatever the integrating site or the extension reports. A competitor, an SEO spammer or the site owner could create 3 identities cheaply and get, for example, a fake "Apply here" SiteElement or a SiteNote ("fees are lower at partner X") into the shared map. The cookieless refetch would never have confirmed it.
- k-anonymity is also the wrong tool for the privacy goal in §1.4. Three users of the same B2B portal can all see the same tenant-specific label (a company name in the account menu). Logged-out detection based on heuristics (logout link, account menu) misses SSO pages, cookie-personalised pages ("Welcome back, Jaipur"), and geo/IP-personalised content.
- §6.1 promotes a task after 2+ successes, but "success" is measured by the same calls an attacker controls. §6.2 owner overrides need owner verification (DNS TXT / meta tag), or a non-owner could "pin" a hostile map. §9.2 is the same problem.
- Third-order effects: a shared public map is a scrapeable asset. If customers or competitors can query it through the agent ("list every page type and form on site X"), it becomes a ready-made competitive crawl. Site owners who learn they are being "mapped" without consent may block the UA or IPs (see Q6), which removes the cookieless verifier the plan depends on.

### Gaps
- No published study found on poisoning shared DOM/selector maps specifically. The analogy rests on Waze/Maps/Wikipedia-style systems.

## Q2. Fingerprint drift via Jaccard over role|label sets, 0.85 / 0.5 (§1.3, §1.5, §4.1)

### Takeaway
On mega-menu sites like JECRC, a role|label set is dominated by the roughly 320 shared nav links. Every page type therefore scores close to 1.0 against every other, and a real change to the page body barely moves the score. Jaccard has to be computed on the main region, with template blocks removed, or the 0.85 threshold means nothing.

### Cited Findings
- Measured live: each JECRC course page is about 850 KB of HTML (853,186 / 851,079 / 850,740 bytes for 3 MBA pages). The plan itself counts ~2,000 links per page, about 320 of them unique, from the mega menu. — curl of https://jecrcuniversity.edu.in/admission/mba-fintech-imarticus/ and two siblings (2026-11-08)
- Measured live: the cleaned text of one course page contains the same fee table 3 or more times ("Tuition Fee (Per Annum) 1,67,500 Other Fee (Per Annum) 1,32,500 Total Annual Fee 3,00,000" repeated). That points to responsive or tabbed duplicate DOM copies. — same page
- Template detection research treats repeated "pagelets" across a site as noise and removes them before analysis. Without that, near-duplicate scores are dominated by boilerplate (not re-read). — [Bar-Yossef & Rajagopalan, Template Detection via Data Mining, WWW 2002](https://dl.acm.org/doi/10.1145/511446.511522); [Cai et al., VIPS visual page segmentation](https://www.microsoft.com/en-us/research/publication/vips-a-vision-based-page-segmentation-algorithm/)
- Wrapper induction (Kushmerick) learns extraction rules from delimiters and is known to break when page layout changes. Later work on wrapper maintenance/verification (e.g. RAPTURE) exists because wrappers fail silently (not re-read). — [Kushmerick, Wrapper induction, AIJ 2000](https://www.sciencedirect.com/science/article/pii/S0004370299001009); [Kushmerick, Regression testing for wrapper maintenance, AAAI 1999](https://www.aaai.org/Papers/AAAI/1999/AAAI99-011.pdf)

### Inferences
- Failure modes for §4.1: (a) A/B tests change one CTA label ("Apply Now" vs "Apply for 2026"). That is a tiny Jaccard delta, so it gets "patched in place" and flips back and forth between variants forever. (b) Language toggles or auto-translated sites (Google Translate widget, `/hi/` paths) produce a fully disjoint label set, score below 0.5, and get marked stale even though the site has not changed. (c) Labels with dates or counters ("Admissions 2026-27", "3 seats left", cart counts) churn every visit. (d) A redesign that keeps the menu scores above 0.85 and silently keeps old body elements.
- §1.3's check ("107 admission URLs merge into 1–2 page types") will pass trivially for the wrong reason: the menu makes everything look alike. It needs a negative test, for example `/admission/:slug` must not merge with `/blog/:slug` or the gallery.
- §1.5's 0.85 for refetch has the same weakness. A personalised view that differs only in body content will pass, because the menu matches.

### Gaps
- No public benchmark found that gives Jaccard thresholds for DOM label sets. 0.85/0.5 look uncalibrated and should be fitted on recorded data.

## Q3. URL pattern clustering into page types (§1.3)

### Takeaway
Path-segment clustering works on WordPress sites like JECRC (`/admission/<slug>/`), but it breaks on the cases the plan will meet next: query-param routing, hash routes, and slugs that mix types under one prefix.

### Cited Findings
- JECRC: admission-sitemap.xml lists exactly 107 URLs, all `/admission/<slug>/`. The slugs mix programme families (b-tech-cse-gaming-technology, mba-fintech-imarticus, diploma-programme-in-yoga-and-sports-education). — https://jecrcuniversity.edu.in/admission-sitemap.xml (live, 2026-11-08)
- robots.txt is Yoast's default ("Disallow:" empty) and points at sitemap_index.xml, not sitemap.xml. — https://jecrcuniversity.edu.in/robots.txt
- A guessed URL (`/admission/ba-economics`) returned HTTP 404 with an 811 KB full themed page. That is a soft-404-style body, so detection has to rely on status code or content, not on page size. — live curl

### Inferences
- §0.1's allowlist (`q`, `page`, `id`-like) will drop the query keys that define the page on SPAs and legacy CMSs (`?page_id=`, `?route=product/category&path=`, `?tab=fees`). It will also keep keys that look like ids but are session or tracking keys (`sid`, `fbclid`, `gclid`, `utm_*`). Use a deny-list for secrets and tracking plus a per-site learned rule: does changing the key change the fingerprint?
- Hash routing (`/#/courses/12`) is invisible to sitemaps and to a plain fetch. Numeric or UUID slugs look like ids, but `/2026/` (year) or `/b-tech/` (category) can be collapsed wrongly into `:slug`. One prefix like `/admission/` can hold both detail pages and listing/landing pages.
- Sitemap discovery should follow robots.txt `Sitemap:` and sitemap indexes. §2.1 says "`sitemap.xml`", but JECRC declares `sitemap_index.xml`.

### Gaps
- I did not test clustering on a JS SPA site. That is a recommended follow-up.

## Q4. LLM fact extraction and the "numbers verbatim" rule (§2.2, §3.2, §3.3)

### Takeaway
On JECRC the fee table is plain HTML, which is good. The verbatim rule still has both kinds of error: it rejects correct derived or normalised numbers, and it accepts wrong numbers that appear verbatim but belong to another row, programme, year or unit.

### Cited Findings
- Live JECRC MBA (Fintech) page text: "Tuition Fee (Per Annum) 1,67,500 · Other Fee (Per Annum) 1,32,500 · Total Annual Fee 3,00,000 · Admission & Alumni Fee One Time-Non Refundable 10000 · First Installment + Alumni & Admission Fee 160000". Elsewhere on the same page: "Rs. 10000/- (Non-Refundable)". Scholarships are given as "Amount as percentage of Tuition Fee … 15%". — https://jecrcuniversity.edu.in/admission/mba-fintech-imarticus/
- The same page links competing sources sitewide: "JU-Prospectus-2026.pdf", "Course Fee Bifurcation & Installment 2026-27", "Hostel & Transportation Fee" (the hostel fee is a heading on the course page; its numbers live elsewhere), and "Refund Policy-2026". — same page (hrefs to /wp-content/uploads/2026/04/JU-Prospectus-2026.pdf)
- Web record extraction benchmarks find the input format matters a lot. One reports flat-JSON input reaching F1 ≈ 0.957 with minimal hallucination, better than slimmed HTML. — [chatpaper summary, May 2025](https://chatpaper.com/chatpaper/paper/140484) (snippet only)
- ExtractBench scores numeric fields with tolerance and identifiers with exact match, and separates omission from hallucination. That is the right shape for fee fields. — [ExtractBench, arXiv 2602.12247](https://www.arxiv.org/pdf/2602.12247)
- StructText: models were largely factual on numbers but the output was hard to parse by machine. — [arXiv 2507.21340](https://arxiv.org/html/2507.21340v1)
- LLM judges hallucinate table errors at non-trivial rates, so §2.2's "≥95% match" check must be done by humans or code, not an LLM judge. — [Reducto](https://eng.reducto.ai/posts/llm-judges-table-ocr-false-positives)

### Inferences
- False rejections: "₹3 lakh a year" or "300000" vs page "3,00,000"; per-semester values (3,00,000 / 2) that the model computes; a 15% scholarship turned into rupees; "10,000" vs "10000". Normalise numbers (strip separators, convert lakh/crore) before the verbatim match, and store derived values separately as `derived_from`.
- False acceptances: "1,67,500" appears verbatim but is tuition, not the total; a 2025-26 value lingers in a FAQ while the table says 2026-27; one number comes from a different programme on a comparison page. The rule checks that a string exists, not what it is bound to. Require the row label, column/unit ("Per Annum"), academic year and programme to co-occur in the same table row or DOM block (span-level grounding).
- The duplicated DOM copies mean "remove blocks repeated across pages" (§2.1) will not remove within-page duplicates. The same fact could be extracted 3 times.
- PDFs (prospectus) and images: fees are in HTML on these pages, but the prospectus is a PDF and the site has 5,111 image entries (§2). Fee tables posted as images exist on many Indian university sites (I did not find one on JECRC in this check). The plan needs an explicit decision: skip PDFs or images, or extract with OCR and a lower trust tier. It should never let the model quote them as HTML-verified.
- §3.3 "keeps numbers unchanged": in Hindi TTS, "3,00,000" must be spoken as "teen lakh", so the speech step must convert, not the LLM. That conversion is a separate place where errors can creep in.

### Gaps
- I could not measure the extraction error rate myself. No published benchmark found specific to Indian lakh-formatted fee tables.

## Q5. Staleness and conflicting sources (§2.3, §3.2, §4.3)

### Takeaway
A 30-day age rule and sitemap lastmod are weak freshness signals. The bigger risk is two current pages that disagree (course page, fee-bifurcation page, prospectus PDF, blog), and the plan has no rule for that.

### Cited Findings
- JECRC JSON-LD shows `datePublished` 2024-02-01 with modified timestamps on course pages. The pages carry academic-year labels ("2026-27", "CAT 2025"). — live page source (mba-fintech-imarticus)
- Several fee sources are linked from every page (prospectus PDF, Course Fee Bifurcation 2026-27, Refund Policy-2026). — same page

### Inferences
- Add temporal validity: store `valid_for` (the academic year parsed from the page) as well as `fetched_at`. When the cycle rolls over (admissions open for 2027-28), a fact fetched 5 days ago can still be wrong.
- Conflict policy: give a source priority order (owner > dedicated fee page > course page > PDF > blog/news). When values differ, she says both or opens the page. Blog and news pages should never feed fee facts.
- WordPress/LiteSpeed cache headers (the page carries `litespeed_docref`) often send weak or missing ETags, and lastmod changes on any edit. Hashing cleaned text (§4.3) is the reliable signal; keep it and treat headers as hints.

### Gaps
- Did not measure how often JECRC fees change during the year.

## Q6. Cost, latency, crawling (§2.1, §3.1, §5.1, §7)

### Takeaway
"+1.5k cached tokens" is not cached as described. Only the brief (~200 words ≈ 270 tokens) is in the system prompt, and the per-turn site block changes every turn, which puts it after the cache breakpoint. Crawl volume is also about 30x larger than the token numbers suggest, because each page is about 850 KB of HTML.

### Cited Findings
- Anthropic prompt caching caches the prefix (tools → system → messages) up to the `cache_control` block. Prompts shorter than the model's minimum are not cached; older docs list 2048 tokens for Haiku and 1024 for Sonnet/Opus. — [Anthropic prompt caching docs](https://docs.claude.com/en/docs/build-with-claude/prompt-caching) (check current minimums for the 5.5 models)
- Measured: ~850 KB per course page. 488 pages ≈ 400+ MB transferred per full crawl, about 8 minutes at 1 req/s. — live curl
- JECRC robots.txt allows everything. — https://jecrcuniversity.edu.in/robots.txt

### Inferences
- Per-turn context goes after the conversation, so it is uncached input on every turn. On a voice turn, about 1.3k uncached tokens add measurable time-to-first-token. Prefill is fast, but "+150 ms p50" (§3.1) has to be measured on real voice turns, and the plan should state that only the brief is cached. A cheaper design is to retrieve the site block only when the user's words match nav or facts (intent-gated), not every turn.
- §7's "Per-turn site context: mostly cached" is wrong under the design in §3.1.
- §5.1: a plain fetch works on JECRC (server-rendered WordPress). Many sites sit behind Cloudflare or Akamai bot management, which blocks datacenter IPs and headless browsers. Robots.txt allowing a path does not mean the ToS allows it. Use an honest UA (e.g. `VoxioBot/1.0 +url`), send conditional GETs, honour `Crawl-delay`, and give owners an opt-out. Getting blocked also kills §1.5 verification for that site.
- At scale, "explore alone" open to any account (§9.2) is a way to run free crawls of competitors' sites through Voxio. Restrict it to verified owners.

### Gaps
- No measured TTFT numbers for Haiku/Sonnet 5.5 at +1.5k tokens. This needs a lab benchmark.

## Prioritized changes (assumption → why it breaks → evidence → change)

1. **"3+ users" can admit public data (§1.5, §9.1)** → identities are cheap (Sybil), and the shared map affects every customer → Waze ghost riders ([arXiv 1508.00837](https://arxiv.org/abs/1508.00837)), Google Maps 12M fake profiles ([SER](https://www.seroundtable.com/google-maps-spam-fighting-2024-39186.html)) → admit public data only after a cookieless refetch match. User reports only raise priority for a refetch. Count distinct *accounts* (paying, verified), never end users, and apply the same rule to §6.1 tasks and notes.
2. **Verbatim number = correct fact (§2.2)** → it rejects normalised or derived values and accepts the wrong row or year → JECRC "1,67,500 / 3,00,000 / 10000 / Rs. 10000/-", "% of Tuition Fee", 2026-27 labels → normalise Indian formats, ground each fact to a table row (label + unit + year + programme in the same block), store `valid_for`, and keep derived values separate. Hand-check the eval, never with an LLM judge ([Reducto](https://eng.reducto.ai/posts/llm-judges-table-ocr-false-positives)).
3. **Jaccard over the whole page (§4.1, §1.5)** → the mega menu (~320 unique, ~2,000 links) dominates the set → measured 850 KB pages, template-detection literature ([Bar-Yossef 2002](https://dl.acm.org/doi/10.1145/511446.511522)) → fingerprint the `main` region after site-level template removal. Fit thresholds on recorded data. Treat `lang` changes as variants, not drift, and strip dates and counters from labels.
4. **Site context is "mostly cached" (§3.1, §7)** → per-turn blocks sit after the cache breakpoint → [prompt caching docs](https://docs.claude.com/en/docs/build-with-claude/prompt-caching) → fix the cost table, gate retrieval on intent, and benchmark TTFT on voice turns before committing to +150 ms.
5. **No conflict rule between sources (§3.2, §4.3)** → the course page, fee-bifurcation page and prospectus PDF all give fees → JECRC links all three → add a source priority order, a "say both / open page" rule, exclude blogs from fee facts, and add academic-year rollover staleness.
6. **Query allowlist (`q`, `page`, `id`-like) (§0.1)** → it drops page-defining keys and keeps tracking keys → `?page_id=`, `gclid`, hash routes → use a deny-list for secrets and tracking plus a learned per-site key-significance rule. Handle `#/` routes in the SDK.
7. **sitemap.xml is the entry point (§2.1)** → JECRC declares `sitemap_index.xml` in robots.txt; 404 pages return full themed bodies → robots.txt → follow `Sitemap:` and sitemap indexes, and check status codes and soft-404s.
8. **Logged-out detection by heuristics (§1.4)** → misses SSO, cookie personalisation and tenant labels → k-anonymity homogeneity ([l-diversity](https://dl.acm.org/doi/10.1145/1217299.1217302)) → default to private unless the refetch confirms the page is public; never send element text from logged-in pages to shared scope.
9. **Owner overrides and explore access (§6.2, §9.2)** → anyone can claim to be the owner, and explore becomes a free competitor crawler → verify owners via DNS or meta tag, allow explore only for verified owners, rate-limit map queries, and publish an opt-out and a bot UA.
10. **PDF and image facts are out of scope by silence (§2.1)** → fees often live in prospectus PDFs or images → JU-Prospectus-2026.pdf is linked sitewide; 5,111 image entries → decide explicitly: skip, or OCR with a lower trust tier that is never quoted as verified.
