# Crawling tools and grounded LLM fact extraction (as of Nov 2026)

Note: these notes come from about 14 tool calls. Most pricing figures come from search-result summaries of vendor pages plus third-party trackers. Plan prices change often, so confirm them on the live pricing pages before budgeting.

## Q1: How do existing crawling tools handle difficult websites?

### Takeaway
All of these tools are a browser-render or HTTP fetch layer feeding an HTML-to-markdown converter, with anti-bot handling sold as a price multiplier. Rendering JS typically costs about 5x a plain fetch, and stealth or premium proxies cost 10–75x. Firecrawl and Jina are the closest to the planned mapper's "raw HTML → markdown → LLM" design. Crawl4AI is the free self-hosted equivalent. Diffbot and Zyte are the high-end option for structured data and unblocking. Googlebot's limits are a useful baseline for what a "reasonable" site must serve without rendering.

### Cited Findings
**Firecrawl**
- Scrape, crawl and map each cost about 1 credit per page. JSON (LLM extraction) adds 4 credits per page, and stealth mode reportedly totals about 5 credits per page — [Firecrawl pricing](https://firecrawl.dev/pricing); [Activepieces breakdown](https://www.activepieces.com/blog/firecrawl-pricing-2026-plans-credits-and-real-costs)
- A page that returns 403 or 404 still costs 1 credit — [eesel review](https://www.eesel.ai/blog/firecrawl-pricing)
- Sources disagree on plan sizes (Hobby: $16–19/mo for 3k or 5k credits; free tier: 500 or 1,000 one-time). One source says current prices took effect Sept 4, 2026 — [Firecrawl pricing](https://firecrawl.dev/pricing); [tinyfish](https://www.tinyfish.ai/blog/firecrawl-pricing)

**Jina Reader (r.jina.ai)**
- Usage is free without a key at 20 RPM. A key raises the limit to 500 RPM and comes with free tokens (sources say either 10M or 1M). Billing is by output tokens — [jina.ai/reader](https://www.jina.ai/reader)
- PDFs at URLs ending in .pdf are parsed with PDF.js into markdown — [jina.ai/reader](https://www.jina.ai/reader)
- The x-timeout header (max 180 s) forces a wait for network idle, and x-wait-for-selector waits until that selector appears or the timeout hits. Hash-routed SPAs need special handling because the part after `#` is never sent to the server. Streaming mode is suggested when results come back incomplete — [Reader README mirror](https://cdn.jsdelivr.net/gh/jina-ai/reader@main/README.md)
- One tracker reports an OCR mode billed at 40x tokens (unverified) — [usagepricing](https://www.usagepricing.com/blueprint/activity/jina-ai-2026-10-24-reader-ocr-mode-40x-tokens). One review says the open-source repo has been stale since May 2025 (secondary source).

**Crawl4AI (open source, self-hosted)**
- It detects anti-bot responses (403/429 with short bodies, Cloudflare error pages) and recommends `wait_until="load"` on protected sites. Its undetected-browser mode is "not 100% guaranteed" — [Crawl4AI anti-bot docs](https://docs.crawl4ai.com/advanced/anti-bot-and-fallback/); [Undetected browser](https://docs.crawl4ai.com/advanced/undetected-browser/)
- v0.8.5 (Mar 2026) added proxy retry and fallback fetching, Shadow DOM support, and correct GFM pipe tables (a fix for earlier table output) — [v0.8.5 release notes](https://docs.crawl4ai.com/blog/releases/v0.8.5/)
- Weaknesses: one reviewer saw a small HTTP 500 page falsely flagged as "Blocked by anti-bot". By default the whole page, boilerplate included, is converted to markdown ("Fit Markdown" exists to trim it) — [Thunderbit review](https://thunderbit.com/blog/crawl4ai-review). There are no managed proxies — [ScrapingBee guide](https://www.scrapingbee.com/blog/crawl4ai/)

**Diffbot**
- Extract costs 1 credit per page, or 2 with a proxy. Crawl itself is free, and you pay for the Extract calls it triggers. Plans: Startup $299/mo for 250k credits, Plus $899/mo for 1M (snapshot dated 2026-05) — [Diffbot pricing](https://diffbot.com/pricing); [How credits work](https://docs.diffbot.com/docs/how-credits-work)
- The free tier is reported as either 10,000 or 100/500 credits (sources conflict).

**Apify Website Content Crawler**
- The default crawler type is "adaptive": it switches between a headless browser and the Cheerio HTTP fetcher. The other options are Playwright and Cheerio. Billing is by compute units, not a flat rate. The store listing estimated $0.5–5 per 1,000 pages, and one user measured about $0.025 for a single page — [Apify WCC issue "high costs"](https://apify.com/apify/website-content-crawler/issues/high-costs-qrw82Bq07aJ1WIJZm)
- Third-party clones charge about $0.70–20 per 1,000 pages — [example](https://apify.com/aurelix/website-to-markdown)

**ScrapingBee / Zyte**
- ScrapingBee credits per request: 5 with JS rendering, 10 for premium proxy without JS, 25 for premium proxy with JS, 75 for stealth (JS is always on). An older page lists 20 and 80 — [ScrapingBee help](https://help.scrapingbee.com/en/article/amount-of-credits-for-each-type-of-request-1h2ackp)
- Zyte prices by site difficulty (from about $0.20 per 1,000 requests for easy sites). A cited benchmark had Zyte leading on unblocking success (>80%, along with Decodo, Oxylabs and ScrapingBee) — [Olostep comparison](https://www.olostep.com/blog/best-web-crawling-apis) (secondary source)

**Googlebot / WRS**
- Googlebot fetches only the first 2MB of each HTML resource, header included. PDFs are allowed up to 64MB, and other Google crawlers default to 15MB. A truncated file is passed to indexing and WRS as if it were complete. The limit applies to each JS and CSS file separately — [Google Search Central blog, Mar 2026](https://developers.google.com/search/blog/2026/03/crawler-blog-post); [SER](https://www.seroundtable.com/googlebot-file-limits-40876.html)

### Inferences
- For a cheap mapper, the sensible order is a plain fetch first, then rendering only when the extracted text is thin or a JS-shell pattern shows up, then a paid unblocker as a last resort. This mirrors Apify's "adaptive" mode and the vendors' credit multipliers.
- Paid tools still charge for 403 responses and can misdetect blocks, so the mapper should record a fetch status per page ("blocked / empty / rendered / raw") rather than guess.
- Most tools produce markdown tables, but the quality is uneven (Crawl4AI only fixed GFM tables in 2026). For fee tables, extracting from the HTML `<table>` directly is safer than going through markdown.

### Gaps
- I found no independent benchmark covering all of these tools on JS-heavy or PDF-heavy sites in 2026.
- Firecrawl's documented weaknesses (GitHub issues) and Diffbot's anti-bot handling were not reviewed in depth.

## Q2: Best practices for LLM structured extraction with strict grounding

### Takeaway
The proven pattern is: chunk the text, extract with a schema plus few-shot examples, make every value carry a verbatim source span, align that span back to the text deterministically, and drop or flag anything that can't be aligned. Run multiple passes to improve recall. Google's LangExtract (built for Gemini) implements this directly. Papers report large cuts in hallucination from span anchoring.

### Cited Findings
- LangExtract maps each extraction to character offsets in the source. Values it cannot locate get `char_interval=None` and can be filtered out. It explicitly notes that LLMs sometimes copy values from the few-shot examples. Its controls include `max_char_buffer` (chunk size; the README uses 1000 for accuracy), `extraction_passes` (e.g. 3, for recall) and `max_workers`. Schema constraints are enforced through Gemini or OpenAI structured output. Few-shot examples must use verbatim text in the order it appears — [google/langextract](https://github.com/google/langextract); [Google Developers Blog](https://developers.googleblog.com/en/introducing-langextract-a-gemini-powered-information-extraction-library/)
- SafePassage combines an LLM extractor with a string-based aligner and a scoring model. It reports up to 85% fewer hallucinations and κ=0.91 agreement with humans, trained on 1–2 hours of annotation. These numbers come from summaries — [arXiv 2510.00276](https://arxiv.org/abs/2510.00276)
- AEVS anchors each extracted element to character-level spans and calls anchor constraints the main reducer of hallucination. Hallucination rates ranged 0.23–20.23% across settings, at 2.83–4.28 LLM calls per sample — [MDPI Computers 15(3):178](https://www.mdpi.com/2073-431X/15/3/178)
- A bank case study verifies extracted values against the source corpus and structured databases as part of a detect-then-mitigate framework — [arXiv 2601.09929](https://arxiv.org/abs/2601.09929)

### Inferences
- The user's "every figure appears in page text" check is the same idea as LangExtract's alignment and SafePassage's aligner. To strengthen it, require a `quote` field per fact, check that the quote is a substring of the normalised page text, and check that the normalised number parses from that quote. This catches numbers pulled from few-shot examples and arithmetic the model did on its own (e.g. totals or yearly figures computed from per-semester ones).
- Precision and recall: keep each chunk small (about 1–2k characters) and run more than one pass or chunk overlap for recall. Precision comes from the grounding filter, not from the prompt.
- Evaluation: hand-label a small gold set of pages and measure field-level precision and recall, plus the rate of ungrounded outputs. SafePassage suggests a few hours of labels is enough to train or check a scorer.

### Gaps
- I found no 2026 benchmark of Gemini Flash Lite specifically on numeric extraction fidelity.
- I did not verify the SafePassage numbers in the PDF itself.

## Q3: Data nuances (Indian numbering, ranges, tax, units, dates, staleness, provenance)

### Takeaway
No standard parser handles Indian-format numbers in running text, so build a deterministic normaliser and keep the raw string. Model each value on schema.org's PriceSpecification (min/max, VAT-included, validity dates) and attach provenance (URL, quote, fetch date) to every fact.

### Cited Findings
- In Indian grouping, the first comma comes after three digits and each later comma after two: 1,50,000 = 150,000; 3,00,00,000 = 30M. 1 lakh = 100,000, 1 crore = 10M, and "1 lakh crore" = 10^12 — [Wikipedia: Indian numbering system](https://en.wikipedia.org/wiki/Indian_numbering_system)
- Parsing with regex alone on mixed text like "Rs 5.03 lakh crore" is error-prone in practice — [KNIME forum](https://forum.knime.com/t/numbers-in-indian-numeral-system-tag-and-process/38816)
- schema.org PriceSpecification and UnitPriceSpecification provide `minPrice` and `maxPrice` (for ranges), `valueAddedTaxIncluded` (Boolean), `validFrom` and `validThrough`, plus unit fields (`unitCode`, `referenceQuantity`) — [schema.org UnitPriceSpecification](https://schema.org/UnitPriceSpecification); [CompoundPriceSpecification](https://schema.org/CompoundPriceSpecification)

### Inferences (design recommendations, not sourced facts)
- Normaliser steps: strip ₹, Rs, Rs. and INR; parse lakh, crore, L, Cr and K multipliers; remove commas regardless of grouping; keep the currency code and treat "$" as ambiguous unless context settles it. Record `raw`, `value_min`, `value_max`, `currency` and `qualifier` (one of exact / starting_from / onwards / approx / up_to).
- Treat "₹500–800" as min 500 and max 800. Treat "starting from ₹500" and "₹500 onwards" as min 500 with max null and qualifier starting_from. Never collapse a range to a single value.
- For tax, use `tax_included`: true, false or unknown, set only when the page says so (e.g. "incl. GST", "+18% GST"). Never compute a tax-inclusive price yourself.
- Units: per_semester, per_year, per_visit, per_session, one_time, total_course. Keep the unit as stated and don't convert it, because conversion produces numbers that aren't on the page and would fail grounding.
- Dates: parse academic years like "2025-26" or "AY 2026–27" into a validity window. Record `as_of` from text on the page (e.g. "fees for 2026 batch") separately from the fetch time.
- Conflicts: store every fact with its URL, quote, page last-modified or sitemap lastmod, and fetch time. Don't overwrite. When pages disagree, rank by explicit validity date, then by page specificity (a fee PDF or dedicated page beats a homepage blurb), then by recency. Show the conflict when it can't be resolved.

### Gaps
- I found no maintained library that parses Indian-format numbers from free text.
- I found no published study of stale or conflicting facts across pages of the same site.
