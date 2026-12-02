# Discovery and access for a small-budget crawler (about 150 pages, about 3 minutes per site)

## Sitemaps and robots.txt

### Takeaway
Read robots.txt first, cache it for 24h at most, apply RFC 9309 matching, and collect its `Sitemap:` lines. Then use sitemaps, including index files and .gz files, as a list of candidate URLs. Don't use them as a ranking. Trust lastmod only when it looks plausible, and ignore priority and changefreq.

### Cited Findings
- RFC 9309 matching: compare from the first octet, case-sensitive. The longest match (most octets) wins, and on a tie between allow and disallow, allow wins. If no rule matches, access is allowed. /robots.txt itself is always allowed. — [RFC 9309](https://www.rfc-editor.org/rfc/rfc9309.html)
- `*` matches zero or more characters and `$` anchors the end. Use `%2A` and `%24` for the literal characters. User-agent product tokens match case-insensitively. Groups for the same token are merged. If no group matches, fall back to `*`. — [RFC 9309](https://www.rfc-editor.org/rfc/rfc9309.html)
- Parsers should handle at least 500 KiB. Cache robots.txt for 24h at most, unless it is unreachable. — [RFC 9309](https://www.rfc-editor.org/rfc/rfc9309.html)
- If robots.txt returns 4xx, you may crawl everything. If it returns 5xx or is unreachable, assume complete disallow. Follow at least 5 redirects, even cross-host, and apply the result to the original host. — [RFC 9309](https://www.rfc-editor.org/rfc/rfc9309.html)
- RFC 9309 does not define Crawl-delay. Other records such as Sitemap are allowed and do not end a group. — [RFC 9309](https://www.rfc-editor.org/rfc/rfc9309.html)
- However, Cloudflare can de-list a Verified bot that ignores robots.txt crawl-delay. — [Cloudflare Verified bots](https://developers.cloudflare.com/bots/concepts/bot/verified-bots/)
- In 2024, robots.txt returned 200 on 83.9% of mobile sites, 404 on 14.1%, no response on 1.5%, 403 on 0.3% and 5xx on 0.1%. 0.06% of files exceed 500 KB, and about 1.6% are empty. — [Web Almanac 2024 SEO](https://almanac.httparchive.org/en/2024/seo)
- Sitemap limits: 50,000 URLs and 50 MB uncompressed per file. Larger sets are split under a sitemap index. Files must be UTF-8 with absolute URLs. Unless submitted through Search Console, a sitemap covers only its own directory and below, so the root is recommended. — [Google: Build a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- Google uses lastmod only when it is "consistently and verifiably accurate". It ignores priority and changefreq. — [Google: Build a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)

### Inferences
- Discovery order:
  1. Read the robots.txt `Sitemap:` lines.
  2. Probe /sitemap.xml, /sitemap_index.xml and /sitemap.xml.gz.
  3. Recurse into index files to a depth of 2, with a cap of about 10 child files.
  4. Decompress gzip by magic bytes (`1f 8b`), not by file extension.
- Treat lastmod as unreliable when every URL shares the same timestamp, which usually means it was generated at build time.
- Image and news sitemaps mostly add media URLs. Pull `<loc>` page URLs from them and ignore the image entries.
- Missing or stale sitemaps are common: about 14% of sites have no robots.txt at all. Always fall back to homepage link extraction.
- Choosing to honour Crawl-delay, capped at a few seconds, is the safe option. Note that a 3-minute budget combined with a large Crawl-delay can make 150 pages impossible to reach.

### Gaps
- I did not fetch figures for how many sites declare a sitemap in robots.txt, or how many sitemaps are stale. Those parts of the Almanac were not read.
- I did not fetch the sitemaps.org protocol page. Gzip support is a sitemaps.org detail that I did not verify here.

## Prioritising within a budget

### Takeaway
Rank pages with a weighted score built from link placement (nav and footer from the homepage), URL and anchor keywords, and shallow depth. Use breadth-first order from the homepage, not sitemap order.

### Cited Findings
- No sourced data was fetched for this question. See Gaps.

### Inferences
- Suggested heuristic:
  - Score = keyword hit in the URL path or anchor text (fees, tuition, pricing, price, admission(s), apply, contact, about, opening hours, location, faq, courses, programmes, services, menu, booking), multilingual where relevant
  - plus a bonus for links from nav or header on the homepage and for footer links (contact, legal)
  - minus depth
  - minus a penalty for paginated, tag or archive URLs.
- Reserve roughly 10% of the budget for PDFs that are linked from top-scoring pages, such as fee schedules.

### Gaps
- I did not fetch academic sources, for example Cho, Garcia-Molina and Page's 1998 work on URL ordering, or Baeza-Yates on crawl strategies. A follow-up would be needed to cite them.

## Crawl traps and URL normalisation

### Takeaway
Faceted parameters, calendars and sort orders produce effectively infinite URL spaces. Normalise URLs, drop known tracking and session parameters, and cap the number of URLs per path pattern and per parameter.

### Cited Findings
- Faceted navigation creates near-infinite URLs, which leads to overcrawling and slower discovery. Google recommends:
  - disallowing filter parameters in robots.txt, or using # fragments for filters, since fragments are not crawled
  - using `&` as the separator and a consistent filter order
  - returning 404 for empty or invalid combinations.
  — [Google: Faceted navigation](https://developers.google.com/search/docs/crawling-indexing/crawling-managing-faceted-navigation)
- Canonical and nofollow are weaker controls than robots.txt or fragments. — [Google: Faceted navigation](https://developers.google.com/search/docs/crawling-indexing/crawling-managing-faceted-navigation)

### Inferences
- Normalisation:
  - Lowercase the scheme and host, and drop default ports and the #fragment.
  - Sort query parameters.
  - Strip `utm_*`, `gclid`, `fbclid`, `sessionid`, `PHPSESSID`, `jsessionid` (including the `;jsessionid=` path form), `sort`, `order` and `view`.
  - Pick one trailing-slash form, chosen by which variant the server redirects to.
- Trap guards:
  - Path depth at most about 6, and no repeated path segments, for example /a/b/a/b.
  - At most N URLs per (path template, parameter name) pair.
  - Skip URLs containing calendar-like `/\d{4}/\d{2}/` or `?date=`, `?month=` beyond ±1 step.
  - Skip any URL with more than 3 query parameters.

### Gaps
- I found no measured data on how often traps occur on small institutional sites.

## Duplicates, soft 404s and redirects

### Takeaway
Use rel=canonical as a strong hint, since about 65% of pages carry one. Prefer one language version via hreflang. Detect soft 404s with a probe of a random URL plus content checks. Follow at most about 10 redirect hops.

### Cited Findings
- About 65% of pages have a canonical tag. The text and the figure disagree on whether desktop is 65% or 69%. Only 1% set it via an HTTP header. The canonical value conflicts on 0.8% of pages, and JS rendering changes it on about 2%. — [Web Almanac 2024 SEO](https://almanac.httparchive.org/en/2024/seo)
- Meta robots appears on about 46% of pages, with noindex on 3.9% (mobile). — [Web Almanac 2024 SEO](https://almanac.httparchive.org/en/2024/seo)
- A soft 404 is a 2xx response whose content is empty, an error message, or otherwise signals an error. Google follows up to 10 redirect hops. 301 and 308 are strong signals; 302, 303 and 307 are weak. — [Google: HTTP/network errors](https://developers.google.com/search/docs/crawling-indexing/http-network-errors)

### Inferences
- Soft 404 check: at the start, fetch `/<random-uuid>`. If it returns 200, store a fingerprint of the body and treat pages with a near-identical body as 404s. Also flag titles containing "not found", "404" or "page doesn't exist", and very short bodies.
- Parked domains show registrar or "domain for sale" markers and an off-site redirect.
- Near-duplicates (print versions, www and non-www): 64-bit simhash over shingles, with Hamming distance ≤3, is the standard approach (Manku et al., WWW 2007). Not fetched; verify before citing.
- Use exact body hashes for dedupe of identical pages.

### Gaps
- I did not fetch the hreflang statistics; that part of the Almanac was cut off.
- I did not fetch the Manku simhash paper.

## Structured data

### Takeaway
Structured data is widespread, but the types that matter (LocalBusiness and Organization with contactPoint, openingHours, Offer and price) appear on only a few percent of pages. Parse JSON-LD, microdata, RDFa and OpenGraph opportunistically, but don't depend on them.

### Cited Findings
- In 2024, RDFa appeared on 66% of pages, OpenGraph on 64%, JSON-LD on 41% (up from 34% in 2022) and microdata on 26%. — [Web Almanac 2024 Structured Data](https://almanac.httparchive.org/en/2024/structured-data)
- JSON-LD types (mobile): WebSite 12.7%, Organization 7.2%, BreadcrumbList 5.7%, LocalBusiness 4.0%, ItemList 2.4%, AutoDealer 1.1%, Product 0.77%, Event, FAQPage and VideoObject about 0.34% each, Restaurant 0.19%. — [Web Almanac 2024 Structured Data](https://almanac.httparchive.org/en/2024/structured-data)
- Microdata types: Product 1.5%. The chapter gives no Offer figure. — [Web Almanac 2024 Structured Data](https://almanac.httparchive.org/en/2024/structured-data)

### Inferences
- Where each kind of information usually lives:
  - Prices: Product/Offer (price, priceCurrency), and for schools Course/hasCourseInstance/offers.
  - Opening hours: LocalBusiness openingHoursSpecification.
  - Contacts: Organization/LocalBusiness telephone, email, address, contactPoint.
- The RDFa count is inflated by OpenGraph meta tags, so it does not reflect genuine schema use.

### Gaps
- I did not fetch Web Data Commons statistics.

## Access: WAFs, rate limits, identity, consent, geo, login

### Takeaway
Identify the bot honestly: a stable UA with a contact URL, published IPs, ideally Web Bot Auth signatures. Respect robots.txt and back off on 429 and 503. When the site owner has enabled the crawler, they should allow it through their WAF, for example as a Cloudflare custom rule or a Verified or signed agent listing. Don't solve challenges or evade bot detection.

### Cited Findings
- To be a Cloudflare Verified bot, a crawler must identify itself honestly through a Web Bot Auth signature, a published IP list with a stable UA, or reverse DNS. It must also behave non-abusively: respect robots.txt and crawl-delay, keep request rates reasonable, and not evade owner preferences. — [Cloudflare Verified bots](https://developers.cloudflare.com/bots/concepts/bot/verified-bots/)
- Since 1 July 2026, BotBase records "direct" versus "intermediary" (signed agent) access. Cloudflare is testing the RFC 7239 `Forwarded` header to pass end-user information. All plans have AI Crawler and Agent policies with Search, Agent and Training presets. — [Cloudflare Verified bots](https://developers.cloudflare.com/bots/concepts/bot/verified-bots/)
- Google treats 429 and 5xx as overload signals: it slows down and recovers gradually. It advises against using 401 or 403 for rate limiting. — [Google: HTTP/network errors](https://developers.google.com/search/docs/crawling-indexing/http-network-errors)

### Inferences
- Owner-enabled flow: give the owner the UA string and IP ranges to allowlist, or verify domain ownership plus a robots.txt allow line.
- A challenge page (403 or 503 carrying cf-mitigated or challenge markup) means: stop, report "blocked", and do not retry with a headless browser to bypass it.
- Consent walls: extract content from the DOM behind the overlay. Don't click "accept" on the user's behalf unless policy allows it.
- Login walls: out of scope.
- Geo-specific content: record the crawl region.
- Use a concurrency of about 2–4 per host. 150 pages in 180 s is about 1 request per second, which is reasonable.

### Gaps
- I did not fetch Akamai or AWS WAF documentation, cookie-consent studies, or the Web Bot Auth IETF draft.

## Subdomains and separate domains

### Takeaway
Treat the registrable domain (eTLD+1, via the Public Suffix List) as in scope. Follow links to subdomains such as apply., shop. and admissions. when they come from nav pages, and fetch each host's own robots.txt. Allow PDFs on CDN hosts that are linked directly from in-scope pages.

### Cited Findings
- robots.txt applies per host. Redirects of robots.txt are followed even cross-host, but the rules apply to the original host. — [RFC 9309](https://www.rfc-editor.org/rfc/rfc9309.html)

### Inferences
- Third-party admissions portals (for example Slate or Ellucian) and shop platforms sit on separate domains. Allow one hop off-domain when the anchor text matches a priority keyword, and count those fetches against the budget.

### Gaps
- I found no statistics on how common off-domain admissions or shop portals are.
