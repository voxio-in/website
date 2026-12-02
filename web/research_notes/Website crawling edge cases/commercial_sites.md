# Commercial & Content Websites: Where Facts Live (Crawler View, 2026)

## E-commerce (Shopify, WooCommerce, Magento, BigCommerce, Indian D2C/marketplaces)

### Takeaway
Product facts are most reliably pulled from platform JSON endpoints (Shopify `/products/<handle>.js`/`.json`, WooCommerce Store API) and from JSON-LD Product/Offer, not from rendered HTML. Faceted filter URLs are the top crawl trap. Sale price and regular price must be told apart explicitly; in India, MRP has a legal meaning: the maximum price, inclusive of all taxes.

### Cited Findings
- Shopify Ajax API: lightweight theme endpoints. They give read-only product data at `/{locale}/products/{handle}.js` and expose no customer or order data. — [Shopify Ajax product ref](https://shopify.dev/docs/api/ajax/reference/product); [Ajax API overview](https://shopify.dev/docs/api/ajax)
- Shopify product JSON responses are capped at 250 variants. — [Shopify Ajax API](https://shopify.dev/docs/api/ajax)
- `/{locale}/recommendations/products.json` requires `product_id`; without it the endpoint returns a 422. — [Shopify product recommendations](https://shopify.dev/docs/api/ajax/reference/product-recommendations)
- Store-wide `/products.json` (paginated catalog with title, SKU, price, variants, vendor, tags) is widely used by scrapers. Only vendor pages describe it; Shopify does not formally document it for this use. — [Apify Shopify scraper](https://apify.com/makework36/shopify-products-scraper)
- WooCommerce Store API: `GET /wp-json/wc/store/v1/products` is unauthenticated and needs no API keys. Default page size is 10, maximum 100. v1 is stable. — [WooCommerce Store API docs](https://developer.woocommerce.com/docs/apis/store-api/); [Products endpoint](https://developer.woocommerce.com/docs/apis/store-api/resources-endpoints/products/); [Stable announcement](https://developer.woocommerce.com/2022/03/25/store-api-is-now-considered-stable/)
- Stores can disable, rate-limit or geo-block the Store API. A 401/403 response can mean a password-protected store (vendor claim). — [Apify WooCommerce scraper](https://apify.com/khadinakbar/woocommerce-product-scraper.md)
- Google formalized its faceted-navigation guidance in Dec 2024. Faceted navigation is described as the most common cause of crawling issues. Each filter combination creates a new URL. Google recommends blocking non-essential facet URLs with robots.txt and using a consistent filter order and standard separators. — [Search Engine Journal](https://www.searchenginejournal.com/google-formalizes-decade-old-faceted-navigation-guidelines/535586/); [Search Engine Land](https://searchengineland.com/?p=449383). Secondary sources report a "50% of crawl issues" figure, which is unverified.
- Sale vs regular price in JSON-LD: when a sale price is present, the regular price goes in a `priceSpecification` with `priceType: "StrikethroughPrice"`. The sale price sits on the Offer or in a UnitPriceSpecification with no priceType. — [Google Merchant structured data attributes](https://support.google.com/merchants/answer/6386198); [Google merchant listing docs](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing); [Search Engine Land](https://searchengineland.com/google-adds-support-for-sale-pricing-and-pricetype-property-446910)
- Google added member/loyalty pricing (`validForMemberTier`). A 2026 update reportedly added sale date ranges (`validFrom`/`validThrough` on the PriceSpecification), which is not verified against the primary doc. — [SER](https://seroundtable.com/google-merchant-listing-validformembertier-38906.html); [TechWyse](https://www.techwyse.com/news/search-news/google-merchant-listing-structured-data-sale-duration-product-category)
- Yoast SEO for Shopify (Jan 2026) added richer pricing to product schema. Schema content therefore depends on the installed app or theme. — [Yoast](https://yoast.com/yoast-seo-for-shopify-january-29-2026/)
- India: under Legal Metrology (Packaged Commodities) Rules 2(m), MRP is the maximum retail price inclusive of all taxes. E-commerce entities must display MRP, manufacturer, country of origin and generic name (Rule 10). Dual MRP has been banned since the 2017 amendment. When the GST rate changes, the MRP must be revised. — [Mondaq](https://webiis10.mondaq.com/india/sales-taxes-vat-gst/1710972/gst-rate-revisions-2025-and-their-impact-on-lmpc-declarations); [India Briefing](https://www.india-briefing.com/news/consumer-protection-india-lm-rules-now-apply-e-commerce-notified-medical-devices-16587.html); [ONDC handbook](https://www.ondc.org/legal-compliance-handbook/Annexure---B.1085767691.html)
- Authorities issued 448 notices to e-commerce platforms over 21 months for MRP and declaration violations. — [Inc42](https://inc42.com/buzz/448-notices-issued-to-ecommerce-players-inr-77-9-lakh-fine-imposed-govt)

### Inferences
- Crawler strategy on Shopify: detect the store (e.g. `cdn.shopify.com` assets), then fetch `/products/<handle>.js`. A `?variant=<id>` URL is the same product with a preselected variant, so canonicalize it to the handle and store per-variant `price`/`compare_at_price`. `compare_at_price` greater than `price` means a sale. Per-variant `available` gives out-of-stock status.
- In Indian D2C storefronts (often Shopify), "MRP" usually maps to compare_at_price and the "selling price" to price. A voice assistant should state the selling price and mention MRP only as "MRP X, inclusive of taxes".
- Geo and currency pricing (Shopify Markets, `/en-in/` locale prefixes) means the price fetched depends on crawler IP and locale. Record the currency with every price.
- Magento and BigCommerce were not researched with sources here. Treat them as JSON-LD-first, and Magento's layered navigation as a facet trap.

### Gaps
- No primary documentation for Shopify's public `/products.json` limits, or for Magento/BigCommerce public endpoints, was found within the search budget.
- Flipkart/Amazon.in robots.txt and ToS scraping terms were not checked.

## SaaS Pricing Pages

### Takeaway
Prices are often rendered client-side, or both monthly and annual values sit in the DOM with one hidden by CSS. Toggle labels may live only on the switch, and "Contact sales" tiers have no number.

### Cited Findings
- A plain HTTP fetch of a JS-rendered pricing page can return an empty container. Scraper tools use Playwright "always render" mode for sites such as Slack. — [WebCrawlerAPI](https://webcrawlerapi.com/blog/how-to-extract-saas-pricing-from-any-website); [Apify JS-heavy example](https://apify.com/constructive_calm/saas-pricing-tracker/examples/saas-pricing-js-heavy-page-browser.md)
- Both billing-period prices often exist in the HTML with one hidden via CSS. When "monthly/annually" appears only on the toggle, machines must guess which price is which. — [pravinkumar.co](https://www.pravinkumar.co/blog/how-ai-assistants-read-a-pricing-page-with-a-toggle-2026)
- Sanity check from one pipeline: an annual price should be about 8–14x the monthly figure, otherwise flag it. Annual prices are normalized to per-month. — [SaaS Price Pulse](https://www.saaspricepulse.com/blog/how-we-extract-pricing-data)

### Inferences
- Store prices as (plan, amount, currency, period, per-seat flag, billed-annually flag). "Contact sales" or "Custom" should become an explicit "no public price" fact, not a missing value.
- Currency switchers are frequently driven by IP. Record the locale the crawler used.

### Gaps
- No primary-source data was found on how common JS-only pricing is.

## Travel & Booking

### Takeaway
Fares and room rates are generated per query (dates, occupancy, origin), so static pages rarely hold true prices. Extract policies (cancellation, baggage, check-in times) and contacts instead.

### Cited Findings
- No dedicated sources were collected within budget.

### Inferences
- Search-result URLs (`?checkin=&checkout=`) form an unbounded, short-lived URL space. Exclude them from crawls. "From ₹X" teaser prices on static pages are marketing figures and should be labeled as indicative.

### Gaps
- No sourced research was done; this needs a follow-up.

## News & Blogs

### Takeaway
Content is date-stamped (use `datePublished`/`dateModified` from NewsArticle JSON-LD). Paywalled text is often present in the HTML and marked with `isAccessibleForFree`.

### Cited Findings
- Google's paywall markup: on the CreativeWork, `isAccessibleForFree: false` plus `hasPart` (a WebPageElement) with a `cssSelector` (class selectors only) identifying the gated section. Google uses it to tell paywalls apart from cloaking. — [Google Search Central](https://developers.google.com/search/docs/appearance/structured-data/paywalled-content?hl=en)

### Inferences
- A crawler can use the `cssSelector` to find the boundary of the gated text. Respect paywalls and answer only from free text.

### Gaps
- AMP's 2026 status and pagination patterns were not researched.

## Docs & Wikis (MediaWiki, Docusaurus, GitBook, ReadTheDocs, Mintlify)

### Takeaway
Prefer machine endpoints: llms.txt / llms-full.txt and per-page `.md` (Mintlify, GitBook, and Docusaurus via plugin) and per-space sitemaps. Versioned docs multiply page counts, so pin to the latest/stable version.

### Cited Findings
- Mintlify auto-generates `/llms.txt` and `/llms-full.txt` and also serves `/.well-known/llms.txt`. — [Mintlify docs](https://index.mintlify.com/docs/ai/llmstxt)
- GitBook: llms.txt support since Jan 2025. There is one sitemap per published space, and site sections and variants are included in it. — [GitBook changelog](https://docs.gitbook.com/changelog/january-2025/28-january-llms.txt-support-improved-sitemapping-and-more)
- Docusaurus core has no llms.txt. The community `docusaurus-plugin-llms` generates llms.txt, llms-full.txt and per-page .md files. — [Context7](https://context7.com/llms-txt-documentation-platforms)

### Inferences
- For ReadTheDocs, `/en/latest/` vs `/en/stable/` vs `/en/vX/` paths are duplicates; restrict the crawl to one. For MediaWiki, use `api.php` rather than HTML, and skip `Special:`, `?action=history`, `oldid=` and talk pages.

### Gaps
- No sourced research was done on ReadTheDocs or MediaWiki.

## Site Builders (WordPress, Wix, Squarespace, Webflow, Framer, Google Sites)

### Takeaway
Most builders now server-render the main content. The risk lies in widgets (Wix Velo code outside `onReady`, CMS-driven sections, iframes and embeds) and in AI crawlers that do not execute JavaScript.

### Cited Findings
- Wix states its pages are server-side rendered. Velo content set inside `onReady()` is rendered on the server and is visible in HTML; content loaded outside it may not be. — [Wix Velo SEO best practices](https://dev.wix.com/docs/develop-websites-sdk/code-your-site/best-practices/seo-best-practices); [Wix support](https://support.wix.com/en/article/viewing-your-page-source-code)
- Wix support notes that most AI crawlers do not run JavaScript. — [Wix support (he)](https://support.wix.com/he/article/viewing-your-pages-source-code-the-way-search-engines-do)
- Framer: sources conflict. Some say it pre-renders full HTML; others describe minimal HTML that the runtime fills in. Verify per site. — [Superblog](https://superblog.ai/blog/framer-seo/); [Framer dictionary](https://www.framer.com/dictionary/server-side-rendering); [BrowserCat](https://www.browsercat.com/post/migrate-framer-to-static)
- Webflow serves static pre-rendered HTML, but some CMS and interaction content relies on JS. — [pravinkumar.co](https://pravinkumar.co/blog/ai-crawlers-javascript-rendered-webflow-2026)
- GPTBot, ClaudeBot and PerplexityBot reportedly do not execute JS. Diagnose by diffing view-source against the rendered DOM. — [Sitebulb](https://sitebulb.com/resources/guides/javascript-seo-fundamentals-guide-to-web-rendering-techniques/); [Rankscale](https://help.rankscale.ai/articles/6499609096-fixing-javascript-rendered-content)

### Inferences
- WordPress: content is in the HTML, but page builders such as Elementor wrap it in deep div soup. `/wp-json/wp/v2/pages` and `/wp-json/wp/v2/posts` often return clean content.

### Gaps
- No sources were found on what Squarespace or Google Sites raw HTML contains.

## Restaurants & Local Businesses

### Takeaway
Menus are often PDFs or images, and hours sit in Google Business embeds or JSON-LD `openingHoursSpecification`. Budget for PDF parsing and OCR, and cross-check the hours.

### Cited Findings
- PDF and image menus are poorly read by crawlers. Google can crawl PDFs but treats them as weak secondary content. — [Search Engine Land](https://searchengineland.com/?p=42717); [befoundonline](https://befoundonline.com/blog/how-to-optimize-your-restaurants-menu-for-search)
- schema.org Menu/MenuSection/MenuItem markup exists, but Google does not document using it for any feature, so adoption is likely low. — [jwatte](https://jwatte.com/blog/blog-tool-restaurant-audit/); [Yext](https://www.yext.com/knowledge-center/how-restaurants-use-menus-to-win-citations-near-me-searches)

### Inferences
- Hours in a Google Maps iframe are not in the site HTML. Look for Restaurant/LocalBusiness JSON-LD, the footer text and the contact page. Menus hosted on third-party sites (Zomato, Swiggy, Toast) live off-domain.

### Gaps
- No data was found on the prevalence of each menu format.
