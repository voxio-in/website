# Content Extraction from Web Pages (raw HTML + optional JS rendering)

Note: this was a quick pass with 9 searches and fetches. Several topics (iframes, Office docs, image OCR) came out thin and are listed under Gaps. Many sources are vendor or practitioner blogs, and they are flagged where that matters.

## Detecting JS-rendered pages, embedded state, SSR/CSR, rendering cost

### Takeaway
Fetch raw HTML first and render only when a heuristic flags the page. Google's crawler works the same way: it crawls, puts the page in a render queue, then indexes. Signals include an empty framework root, a near-empty body with heavy scripts, a "<noscript> enable JavaScript" message, and a low word count. A server-rendered (SSR) Next.js or Nuxt page that already has content should not be flagged.

### Cited Findings
- Google's pipeline is crawl, then render queue, then index. Every 200 page goes into the render queue, where it may wait "seconds or longer." Headless Chromium then renders it, and the rendered HTML is parsed for links again. Google still recommends server-side rendering or prerendering for bots that cannot run JS — [Google Search Central JS SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- Google only discovers links in `<a href>` elements. It cannot reliably resolve fragment routes such as `#/products`. Shadow DOM is flattened, and only content in the rendered HTML gets indexed — [Google](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- An open-source detector (kreuzcrawl) flags empty `#app`, `#__nuxt` and `#__next` containers. It does not flag a `#__next` container that already holds `<main>` content, and it adds a word-count check. A `<noscript>` "enable javascript" message also counts as a signal — [kreuzcrawl browser_detect.rs](https://docs.rs/crate/kreuzcrawl/0.1.1/source/src/browser_detect.rs); similar logic in [crw-renderer detector.rs](https://docs.rs/crate/crw-renderer/0.8.3/source/src/detector.rs)
- A practitioner argues that checking for a known expected string ("a needle beats a heuristic") is more reliable than structural heuristics — [DEV: 30-line probe](https://dev.to/0012303/a-30-line-probe-that-tells-you-if-a-page-needs-a-browser-1pj)
- Scraping vendors recommend rendering in a browser for discovery, then calling the underlying HTTP/XHR APIs directly for production collection. They describe headless rendering as costly and flaky (hangs, crashes) — [Databay](https://databay.com/blog/scraping-javascript-heavy-sites); [Algolia crawler renderJavaScript docs](https://www.algolia.com/doc/api-reference/crawler/configuration/render-java-script/)

### Inferences
- Suggested order: (1) parse raw HTML; (2) if `script#__NEXT_DATA__`, `window.__NUXT__`/`__NUXT_DATA__`, `__APOLLO_STATE__`, `__INITIAL_STATE__` or JSON-LD is present, extract the JSON instead of rendering; (3) render with Playwright only when the visible text is under N words and the page has an empty root or noscript warning. `ng-version` marks Angular but says nothing about SSR, so it needs the word count as well. These marker names come from general framework knowledge, not from the sources above.
- Hydrated SSR pages already have content in the raw HTML, so rendering them adds cost for no gain.

### Gaps
- No authoritative per-page latency or cost numbers for self-hosted headless Chrome were found. Benchmark this locally.
- No source validated a threshold for text-to-HTML ratio.

## Hidden content (tabs, accordions, details, modals, read more, XHR)

### Takeaway
Content that is collapsed but present in the DOM (display:none, `<details>`, tab panels) sits in the raw HTML, and Google indexes it. Content fetched on click via XHR is not in the HTML and is not discovered by link-following crawlers.

### Cited Findings
- Google indexes only what appears in the rendered HTML — [Google](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- Google's crawler does not click buttons or trigger JS that needs user interaction — [Google pagination docs](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading)
- Google representatives (Illyes, Mueller) said hidden tab content counts fully under mobile-first indexing. Some SEO sources claim it gets less weight, so the sources conflict — [SERoundtable](https://www.seroundtable.com/google-content-hidden-mobile-24111.html); contradicted by [Shopify dev guide](https://shopify.dev/docs/storefronts/themes/best-practices/performance/ensure-content-parity-mobile-desktop)

### Inferences
- When extracting from raw HTML, do not drop display:none or `hidden` nodes. Keep them, labelled with their tab or summary heading. Readability-style extractors may strip them, so test this.
- For click-loaded content, record the XHR endpoints during a render and fetch them directly.

### Gaps
- No measured data was found on what share of sites load tab content via XHR.

## Tables (rowspan/colspan, multi-level headers, div tables, LLM serialization)

### Takeaway
Evidence on which serialization LLMs read best is mixed. HTML does best on structural tasks such as merged-cell detection but costs many more tokens. A practical approach is to normalize the grid (repeat values from spanned cells), flatten multi-level headers into "Parent > Child", and emit Markdown or key-value rows.

### Cited Findings
- In "Table Meets LLM" (Sui et al., WSDM 2024), which includes a merged-cell detection task, HTML scored highest. One summary reports the ranking HTML > XML > JSON > Markdown > NL — [Microsoft Research](https://www.microsoft.com/en-us/research/?p=1004586)
- Another study found HTML underperformed JSON and DataFrame-style formats, and its verbosity allowed up to half as many rows in context — [arXiv 2310.10358](https://arxiv.org/pdf/2310.10358)
- Reducto says Markdown and JSON cannot represent merged cells and recommends HTML where accuracy matters (vendor claim) — [Reducto docs](https://docs.reducto.ai/configs/parse/table-output-formats.md)
- In a 1,000-question test on flat tables, Markdown key-value scored best (60.7%), ahead of XML (56%) and YAML (54.7%) — [Gigazine summary](https://gigazine.net/gsc_news/en/20251007-ai-table-format)
- Markdown used 42% fewer tokens than HTML with competitive accuracy — [TeleTables arXiv 2601.04202](https://arxiv.org/pdf/2601.04202)

### Inferences
- Expand rowspan/colspan into a full grid before serializing. That removes the merged-cell problem for Markdown and key-value formats.
- Div-based tables (CSS grid, ARIA `role="table"/"row"/"cell"`) need detection from ARIA roles or repeated sibling structure.

### Gaps
- No benchmark tests rowspan accuracy across formats.

## PDFs and Office docs

### Takeaway
For text-layer PDFs, fast extractors (PyMuPDF, pdfplumber) are good enough. Docling and Marker handle complex layouts better but are much slower. pdfplumber leads on table extraction in one benchmark. Hindi and other Indic PDFs set in legacy fonts (KrutiDev, Chanakya) produce Latin-looking garbage. Detect that by character distribution, then either convert the encoding or OCR the page.

### Cited Findings
- In one parser benchmark, text quality was PyMuPDF 77.3% and Docling 71.3%. Table scores (TEDS) were pdfplumber 93.4%, pymupdf4llm 84.8% and Docling 84.5% — [applied-ai pdf-parser-benchmark](https://github.com/applied-artificial-intelligence/pdf-parser-benchmark)
- A single-author test found Docling strongest overall, while default PyMuPDF missed section titles — [harningle 2025](https://harningle.github.io/2025/06/11/pdf-parsers-a-benchmark.html)
- opendataloader-bench ranks Marker first on quality (0.861). Marker is GPL-3.0 — [opendataloader-bench](https://github.com/opendataloader-project/opendataloader-bench)
- Artifex reports PyMuPDF-Layout at F1 0.827 against Docling's 0.810 on DocLayNet, running on CPU (vendor benchmark) — [Artifex](https://artifex.com/blog/pymupdf-layout-performance-on-doclaynet-a-comparative-evaluation)
- Legacy Hindi fonts map Devanagari glyphs to Latin code points, so extraction returns garbage by design. There is no perfect fix, and OCR is often the most reliable route — [Digital Orientalist 2025](https://digitalorientalist.com/2025/12/02/why-extracting-hindi-text-from-pdfs-is-so-much-harder-than-english-and-how-you-can-do-it/); [SO on ToUnicode](https://kaweah.freedombox.rocks/kiwix/stackoverflow.com_en_all_2023-11/questions/28678841/pdf-text-extraction-returns-wrong-characters-due-to-tounicode-map)
- One approach detects garbling from the share of Latin-Extended characters (about 25%) and falls back to OCR above it — [Mintlify OCR docs](https://www.mintlify.com/itsdivyanshjha/Meta-Data-Tag-Generator/features/ocr-support). KrutiDev/Chanakya-to-Unicode converter: [lipi-aparsoft](https://pypi.org/project/lipi-aparsoft/1.0.8/)
- OCR API prices: Mistral OCR launched at about $1 per 1,000 pages. Its pricing page now shows $4 per 1,000 ($2 batch), and sources disagree. Google Document AI OCR is $1.50 per 1,000 pages, and its Layout Parser is $10 per 1,000. AWS Textract tables and forms cost $50–70 per 1,000 pages — [Mistral pricing](https://mistral.ai/pricing/api/); [Mistral OCR launch](https://mistral.ai/news/mistral-ocr); [PyImageSearch OCR 3 review](https://pyimagesearch.com/2025/12/23/mistral-ocr-3-technical-review-sota-document-parsing-at-commodity-pricing/)

### Inferences
- Most strong PDF tools are Python (Docling, Marker, PyMuPDF, pdfplumber). From Node, either run a Python sidecar or use pdf.js (`pdfjs-dist`) for text-layer PDFs and send hard cases to an OCR API.
- Scanned-page check: a page with no text layer, or with text under a threshold, goes to OCR.

### Gaps
- Office docs (docx/xlsx/pptx) and specific Node libraries (mammoth, SheetJS) were not researched.
- Tesseract accuracy on Indic scripts against Mistral or Gemini was not found.

## Images of text (menus, price lists, notices)

### Takeaway
Use the same OCR or vision-API options as for PDFs. At about $1–4 per 1,000 pages, OCR APIs are cheap enough to run on selected images (large images with little alt text, or inside content areas).

### Cited Findings
- Pricing as listed in the PDF section — [Mistral pricing](https://mistral.ai/pricing/api/)

### Gaps
- No cost-per-image data was found for vision-LLMs (Gemini, Claude), and no accuracy comparison on photographed menus or notices.

## iframes

### Takeaway
Not researched (no sources gathered).

### Inferences (unsourced, verify)
- A raw-HTML crawler sees only the iframe `src`. The `src` can be fetched as a separate document whether it is same-origin or cross-origin. Cross-origin restrictions only apply to scripts running inside a browser.
- Google Docs and Sheets embeds often have export URLs (`/export?format=csv` or `pub?output=csv`). Booking widgets are usually JS-only and need rendering or an API call.

### Gaps
- No sources were gathered for this section.

## Pagination, load-more, infinite scroll

### Takeaway
Follow `<a href>` pagination links (`?page=n`). Load-more and infinite scroll need either a crawlable fallback, a sitemap, or a call to the underlying XHR endpoint.

### Cited Findings
- Googlebot follows `<a href>` links and does not click load-more buttons. Each page should have its own URL and link to the next page. Fragments are ignored, and Google no longer uses `rel=next/prev` — [Google pagination docs](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading)

### Inferences
- Order of preference: the sitemap, then `<a>` next links, then the XHR/JSON endpoint seen during render, then simulated scrolling (most expensive, needs a cap).

### Gaps
- No data was found on how often sites lack a crawlable fallback.

## Main-content extraction (boilerplate removal)

### Takeaway
Readability and Trafilatura are the most robust extractors in independent tests. Readability has the most predictable output, with the highest median score. Trafilatura has the best mean score. jusText tends to over-prune, and boilerpipe is the best of the older ML extractors. Mozilla Readability is native JS, which suits a Node mapper. Trafilatura is Python.

### Cited Findings
- Bevendorff et al. (2023) reproduced 14 extractors. Readability, Trafilatura and DOM Distiller were most robust. Readability had the highest median (0.970) and Trafilatura the best mean (0.883). Neural models performed poorly — [Webis slides](https://webis.de/downloads/publications/slides/bevendorff_2023b.pdf)
- Trafilatura's own benchmark (author-run) reports F1 0.909–0.912, against readability-lxml at about 0.80 and tuned jusText at about 0.70 — [Trafilatura evaluation](https://trafilatura-epsilla.readthedocs.io/en/latest/evaluation.html)
- A small study of about 30 pages found jusText sometimes drops too much and Trafilatura keeps some boilerplate — [Oncrawl](https://www.oncrawl.com/on-page-seo/extract-relevant-text-content-from-html-page/)
- A 2025 multilingual replication used Trafilatura, Readability and Boilerpipe — [SIGIR 2025 paper](https://maurelf.users.greyc.fr/docs/conferences/SIGIR_2025_paper_1968.pdf)

### Inferences
- These extractors are built for articles. On business sites, where the content is pricing, contact details or FAQs spread across sections, they can discard useful blocks. Consider plain DOM-to-markdown with nav, header and footer removed as the default, and use Readability only for article pages.

### Gaps
- No benchmarks were found for non-article pages (homepages, service pages, listings).
