# Fast, robust whole-site crawling: engineering patterns (as of 2026-11)

Scope note: this pass was intentionally short (about 13 tool calls). Several tools named in the brief (Sitebulb, Lumar, Algolia Crawler, StormCrawler, Heritrix) were **not** researched directly and are listed under Gaps. Where a finding comes from training knowledge rather than a fetched source, it is marked as such and goes in Inferences or Gaps.

## Architectures: frontier, per-host concurrency, politeness, adaptive rate, HTTP/2, conditional GETs, retries

### Takeaway
Production crawlers set politeness per host and adapt it to feedback: they slow down when latency rises or they get 5xx/429 responses, and speed up while the server stays healthy. They also cap concurrency hard per domain. Googlebot adds HTTP/2 multiplexing over one connection and 304 conditional responses to cut cost. Screaming Frog exposes threads and a URL/s cap to the user and keeps crawl state on disk so it can scale.

### Cited Findings
- **Googlebot crawl capacity limit:** Google caps the parallel connections and time it spends on a site. Every site starts from the same conservative default, which rises while the site stays healthy and Google wants more of its content. Google lowers the limit when the site slows (latency or TTFB) or returns 5xx or HTTP 429. — [Google Search Central: crawl budget](https://developers.google.com/search/docs/crawling-indexing/large-site-managing-crawl-budget)
- **Googlebot crawl demand:** demand depends on perceived inventory, popularity and staleness. Duplicate or unimportant URLs waste crawl time. — [Google crawl budget](https://developers.google.com/search/docs/crawling-indexing/large-site-managing-crawl-budget)
- **Conditional requests:** a 304 Not Modified lets Google reuse its cached copy, which saves bandwidth and server resources. — [Google crawl budget](https://developers.google.com/search/docs/crawling-indexing/large-site-managing-crawl-budget)
- **HTTP/2:** Googlebot crawls some sites over HTTP/2 (since November 2020). It uses a single TCP connection to fetch multiple files in parallel, with multiplexing and header compression as the gains. HTTP/2 requires HTTPS; plaintext h2c is not supported. Google chooses the protocol when both sides benefit. Sites can opt out by returning 421. HTTP/2 does not change crawl volume. — [Google Search Central blog, 2020](https://developers.google.com/search/blog/2020/09/googlebot-will-soon-speak-http2)
- **Scrapy AutoThrottle (concrete algorithm):** each per-host slot starts at `START_DELAY` = 5 s. The target delay is latency / `TARGET_CONCURRENCY` (default 1.0), and the next delay is the average of the current delay and the target. Non-200 latencies can raise the delay but never lower it. The delay is clamped between `DOWNLOAD_DELAY` and `MAX_DELAY` = 60 s. `CONCURRENT_REQUESTS_PER_DOMAIN` stays a hard cap. — [Scrapy AutoThrottle docs](https://docs.scrapy.org/en/latest/topics/autothrottle.html)
- **Crawlee AutoscaledPool (Node/TS):** it starts new tasks only when CPU and memory are free and the event loop isn't blocked, using a Snapshotter and SystemStatus. Concurrency moves between `minConcurrency` and `maxConcurrency`. It re-evaluates after each task completes and on an interval. It supports pause, resume and abort. — [Crawlee AutoscaledPool API](https://crawlee.dev/js/api/core/class/AutoscaledPool)
- **Screaming Frog:** database storage mode is the default and keeps crawl data on disk. On an SSD it crawls at close to RAM speed, and Screaming Frog recommends against HDDs. The official estimate is about 1–2M URLs. — [Screaming Frog storage guide](https://www.screamingfrog.co.uk/guides/storage), [How to crawl large websites](https://www.screamingfrog.co.uk/how-to-crawl-large-websites/)
- **Screaming Frog threads (third-party sources):** the default is 5 threads, with an optional Max URL/s cap. Higher thread counts can slow the target server. — [teamallegiance guide](https://teamallegiance.com/resources/how-crawl-large-websites-using-screaming-frog). This is third-party and was not verified against the official docs.
- **Elastic crawler:** at the start of each crawl it fetches robots.txt and processes the sitemaps listed there. Crawl rules are evaluated in order and the first match wins. A max-depth setting of 1 limits the crawl to entry points. Scheduled crawls are full crawls. — [Elastic crawler docs (8.19, no longer updated)](https://www.elastic.co/guide/en/enterprise-search/current/crawler-managing.html)

### Inferences
- For a Node/TS mapper, a sound design combines three pieces:
  - Crawlee-style resource-aware global concurrency.
  - A per-host AutoThrottle-style delay: the latency / target-concurrency EWMA from Scrapy.
  - Google-style multiplicative backoff on 429/5xx with slow recovery.
- Undici (Node's HTTP client) supports HTTP/2. Reusing one HTTP/2 connection per host gives most of the connection-reuse benefit. This is training knowledge, not verified this session.
- For "minutes" targets, a per-host concurrency of 4–16 on a healthy CDN-backed site is realistic. This is an inference only; no benchmark was found.

### Gaps
- Internals of Sitebulb, Lumar/Deepcrawl, Algolia Crawler, StormCrawler (URLFrontier, per-host queues) and Heritrix (BdbFrontier, politeness delay factor) were not fetched.
- Scrapy broad-crawl recommendations: the fetch returned an empty page, so no numbers were collected.
- Crawlee default concurrency values were not on the fetched page.

## Fast URL discovery without fetching everything

### Takeaway
The fastest way to cover a whole site is to build the URL inventory first from sitemaps, then fill gaps from search engines, existing indexes and earlier crawl caches. Firecrawl /map does exactly this and openly trades completeness for speed.

### Cited Findings
- Firecrawl /map takes URLs mainly from the site's sitemap. It adds search engine (SERP) results and previously crawled pages. It costs 1 credit per call regardless of limit, and supports a `search` parameter that orders URLs by relevance. Firecrawl says /map "prioritizes speed, so it may not capture all website links." For completeness it recommends /crawl, which follows links recursively. — [Firecrawl /map docs](https://docs.firecrawl.dev/features/map)
- The Elastic crawler discovers sitemaps through robots.txt and also accepts manually added sitemaps. — [Elastic](https://www.elastic.co/guide/en/enterprise-search/current/crawler-managing.html)
- Google recommends `<lastmod>` in sitemaps for updated content. — [Google crawl budget](https://developers.google.com/search/docs/crawling-indexing/large-site-managing-crawl-budget)
- Common Crawl's CDX index server is at index.commoncrawl.org. It follows the PyWB CDX Server API, and the list of crawls is at `/collinfo.json`. — [Common Crawl index](https://index.commoncrawl.org/)

### Inferences
- **Recommended pipeline:**
  1. Read robots.txt to find sitemaps.
  2. Fetch the sitemap indexes recursively (gzip included).
  3. Optionally query Common Crawl CDX (`url=example.com/*&output=json`, from training knowledge) to find orphaned or historical URLs. Validate them, because they may be stale.
  4. Run a shallow link crawl to fill gaps.
  5. Diff the sources to report coverage.

### Gaps
- No sourced numbers on /map latency, or on how complete sitemaps are compared with link graphs.
- Search-engine site: query APIs and their limits were not researched.

## Prioritisation under budget

### Takeaway
OPIC is an online importance estimate that needs little memory and suits ordering a frontier by importance. Breadth-first by depth is the simple baseline.

### Cited Findings
- OPIC (Abiteboul, Preda, Cobéna, WWW 2003) runs online and does not store the link matrix. It keeps refining importance estimates as the crawl proceeds, so it can focus crawling on the most important pages. The adaptive variant uses only a recent window of history. — [WWW2003 paper](https://archives.iw3c2.org/www2003/cdrom/papers/refereed/p007/p7-abiteboul.html)
- Apache Nutch implements OPIC as a scoring filter. — [Nutch javadoc](https://nutch.apache.org/documentation/javadoc/api/org/apache/nutch/scoring/opic/package-summary.html)
- OTIE (a focused-crawling paper) biases OPIC's cash toward on-topic pages. — reported in search results summarizing the paper; the primary source was not fetched.

### Inferences
- For site mapping, a practical scheme gives each URL template (path pattern) a quota. Sample N pages per template, then spend the remaining budget by OPIC cash or by inlink count. This keeps the map from drowning in faceted or paginated URLs.

### Gaps
- Learned crawl policies (RL-based) were not researched.

## Selective JS rendering at scale

### Takeaway
No sourced numbers were gathered on this pass.

### Cited Findings
- None fetched.

### Inferences
- Common practice (training knowledge, unverified): fetch raw HTML first, and render only when the raw HTML has few links or looks like an SPA shell. Use a bounded Playwright pool and block images, fonts and media. Set a per-page budget of about 10–30 s.

### Gaps
- Headless pool sizing and cost/throughput benchmarks are needed.

## Incremental re-crawl and change detection

### Takeaway
The building blocks are conditional GETs (304), sitemap lastmod and content-hash deduplication. Cho & Garcia-Molina showed that uniform revisiting beats change-proportional revisiting on average freshness.

### Cited Findings
- 304 responses let the crawler reuse its cached copy. — [Google](https://developers.google.com/search/docs/crawling-indexing/large-site-managing-crawl-budget)
- The Elastic crawler fingerprints selected fields, ignoring nav, whitespace and scripts. When the hash matches an existing document, it attaches the extra URL instead of creating a new document. — [Elastic](https://www.elastic.co/guide/en/enterprise-search/current/crawler-managing.html)
- Cho & Garcia-Molina (SIGMOD 2000) studied 270 sites over more than 4 months. Under Poisson change, uniform revisiting beats proportional on average freshness. Later work found the optimal policy lies between the two, closer to uniform. — [Duke lecture notes](https://courses.cs.duke.edu/spring02/cps296.1/lectures/04-web-search.pdf), [KTH copy of paper](https://www.kth.se/social/files/554f1d5bf27654514fd00393/synchronizing-a-database-to-improve-freshness.pdf), [Horvitz et al.](https://www.erichorvitz.com/Crawl_1801519115.full.pdf)

### Inferences
- Store ETag, Last-Modified and a normalized content hash for each URL. On re-map, send If-None-Match and If-Modified-Since. Fetch the sitemap first and skip URLs whose lastmod hasn't changed.

### Gaps
- How reliable lastmod is in practice: Google has said it uses lastmod only when it is consistently accurate (training knowledge; not fetched).

## Robustness: failures, partial results, health metrics, coverage reporting

### Takeaway
There is little sourced material on this. Firecrawl /crawl reports failed fetches, and Google treats 5xx/429 as a slow-down signal.

### Cited Findings
- Firecrawl /crawl reports failed fetches. — [Firecrawl /map docs](https://docs.firecrawl.dev/features/map)
- 5xx and 429 responses reduce Googlebot's crawl rate. — [Google](https://developers.google.com/search/docs/crawling-indexing/large-site-managing-crawl-budget)
- Non-200 latencies only raise the delay in Scrapy AutoThrottle. — [Scrapy](https://docs.scrapy.org/en/latest/topics/autothrottle.html)

### Inferences
- A useful health report would include:
  - URLs discovered by source (sitemap, links, cache).
  - Fetched, failed and skipped counts.
  - Status histogram.
  - p50/p95 latency.
  - Throttle events.
  - Coverage, measured as sitemap URLs reached and link-found URLs missing from the sitemap.

### Gaps
- How Sitebulb and Lumar report coverage and confidence was not researched.
- Retry and timeout defaults (Scrapy RETRY_TIMES = 2, DOWNLOAD_TIMEOUT = 180 s, from training knowledge) were not verified this session.
