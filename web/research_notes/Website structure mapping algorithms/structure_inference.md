# Website Structure Inference Algorithms

Note: This pass ran 10 searches and no full-text fetches. Findings come from search-result abstracts and snippets, so numbers that sound specific should be checked against the primary PDFs before anyone quotes them as final.

## 1. URL pattern clustering and template detection

### Takeaway
There are two families of methods. The first clusters pages by URL tokens plus cheap content features (Blanco/Dalvi/Machanavajjhala, WWW 2011). The second clusters by DOM structure: root-to-link paths, tag-sequence shingles, and tag-path co-occurrence. Both can work from a small sample of a site. Wrapper and template induction methods (RoadRunner, MDR, DEPTA) then turn each cluster into a template.

### Cited Findings
- Blanco, Dalvi and Machanavajjhala, "Highly efficient algorithms for structural clustering of large websites" (WWW 2011, pp. 437–446). It shows that URLs plus simple content features are enough to cluster pages by structure. The method rests on an information-theoretic framework that combines URL features with content and structural features. It was evaluated on several large, complete websites, at a scale earlier techniques could not reach. — [Duke Scholars](https://scholars.duke.edu/individual/pub941029); [dblp](https://dblp.org/rec/conf/www/BlancoDM11.html)
- Crescenzi, Merialdo and Missier, "Clustering Web pages based on their structure" (Data & Knowledge Engineering 54(3), 2005). It starts at the entry URL, crawls only a limited sample of pages, and groups pages by structure. A page is modelled as its set of root-to-link DOM paths ("link collections"), on the premise that links reflect structural regularity. The clusters form a site model used for wrapper generation and page classification. It cannot crawl the hidden or form-gated web. — [Birmingham research portal](https://research.birmingham.ac.uk/en/publications/clustering-web-pages-based-on-their-structure/); [Bohrium](https://www.bohrium.com/paper-details/clustering-web-pages-based-on-their-structure/812319257827213314-2715)
- iRobot (Cai et al., WWW 2008, Microsoft Research Asia) is a forum crawler. It first samples the site to learn its structure, clusters pages using repetitive DOM regions plus URL patterns, drops unimportant clusters, and then chooses traversal paths. The authors argue that regex-style URL patterns alone are risky because sites use URLs inconsistently. A later paper calls iRobot supervised, which limits how well it generalizes. — [WWW2008 PDF](https://archives.iw3c2.org/www2008/papers/pdf/p447-caiA.pdf); [arXiv 1804.02734](https://ar5iv.arxiv.org/html/1804.02734)
- ACEBot is an unsupervised structure-driven crawler. It connects pages by root-to-link DOM paths and ranks those paths by importance. — [arXiv 1804.02734](https://ar5iv.arxiv.org/html/1804.02734)
- Structure fingerprinting (US 7,941,420, "Method for organizing structurally similar web pages from a web site"). The HTML tag sequence is encoded into fixed-width units, windows of those units are hashed into shingles, and a subset of shingles is kept. Comparing the kept shingles gives fast approximate structural similarity. Pages are clustered by URL plus shingle similarity. Similarity can use tag positions while ignoring tag counts. — [Google Patents US7941420](https://patents.google.com/patent/US7941420)
- US 8,239,387 ("Structural clustering and template identification for electronic documents"). URLs are clustered into a hierarchy by the token at each URL level, with URLs at the leaves. Wrapper induction runs on sample pages from a cluster to build an extraction template for the whole cluster. — [Google Patents US8239387](https://patents.google.com/patent/US8239387)
- US 8,768,926 (Yahoo, "Techniques for categorizing web pages") groups sample URLs into clusters and generates a URL regular expression for each cluster. US 7,676,465 ("Techniques for clustering structurally similar web pages based on page features") clusters by page features. — [Google Patents US8768926](https://patents.google.com/patent/US8768926); [USPTO 7676465](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/7676465)
- Template and record induction. MDR finds data records using edit distance between "generalized nodes" in the DOM. DEPTA (WWW 2005) extends MDR with visual cues, and its learned pattern extracts from other pages built on the same template. RoadRunner treats whole pages as instances of a page-level template and infers it by comparing pages. A WWW 2009 paper clusters tag paths by how their occurrences interleave across the page. Tag paths that occur randomly behave like non-template content, which separates template structure from record structure. — [WWW2009 p981](https://archives.iw3c2.org/www2009/proceedings/pdf/p981.pdf); [WWW2005 p76](https://archives.iw3c2.org/www2005/proceedings/docs/p76.pdf)

### Inferences
- A practical production pipeline: (1) tokenize the URLs from the sitemap or crawl frontier and build a path-token trie, collapsing numeric, slug and ID segments into wildcards (the Blanco and US8239387 style). (2) Fetch a few pages per URL cluster, compute tag-sequence shingles or a root-to-link-path set, and merge or split clusters by structural similarity (the Crescenzi and US7941420 style). Step (1) costs almost nothing per URL. Step (2) only needs page fetches for the samples.
- The URL-only approach breaks on SPAs and hash routes, and on CMSs that use opaque IDs (for example `?page_id=123`). Structural signatures are the fallback in those cases. For SPAs the structure has to come from the rendered DOM.

### Gaps
- I found no accuracy figures for Blanco et al. 2011 or Crescenzi 2005, because I did not open the full texts.
- I found no 2020–2026 work specifically on URL-template clustering. Recent research effort seems to have moved to neural DOM models (section 2).

## 2. Page-type classification (rule-based, ML, LLM; Diffbot; Schema.org)

### Takeaway
Commercial systems like Diffbot run a machine-learning, visually informed classifier that routes each page to a type-specific extractor. Their type list is small (article, product, discussion, image, video, list, event). Recent LLM work shows that GPT-4o-class models can tell hub/index pages from content pages using only title and body text. Pretrained markup models (MarkupLM, WebFormer, DOM-LM) give structure-aware encoders for fine-tuned classifiers.

### Cited Findings
- The Diffbot Analyze API visually analyzes a page, decides its page type, and routes it to the matching Extract API. The supported types are article, product, discussion, image, video, list and event. The `mode` parameter forces one type, and a fallback option exists for pages that match no type. — [Diffbot docs: Analyze](https://www.diffbot.com/docs/extract/analyze); [API reference](https://docs.diffbot.com/reference/extract-analyze); [BetaKit on Page Classifier launch](https://betakit.com/diffbot-adds-page-classifier-api-to-help-developers-categorize-the-web/)
- Sasazawa & Sogawa, "Web Page Classification using LLMs for Crawling Support" (arXiv 2505.06972, May 2025). It classifies index (hub) pages versus content pages with GPT-4o-mini and GPT-4o from the title and body text, and uses the result to steer crawling toward new pages. It beat the baselines on both classification and new-page coverage. No labeled dataset existed, so the authors built one with automatic annotation. — [arXiv abs](https://arxiv.org/abs/2505.06972v1); [HTML](https://arxiv.org/html/2505.06972v1)
- MarkupLM (Microsoft) is a BERT-style encoder with XPath embeddings. It is pretrained with masked markup language modelling, node-relation prediction and title-page matching. — [arXiv 2110.08518](https://ar5iv.labs.arxiv.org/html/2110.08518)
- WebFormer is a transformer with DOM-aware attention for extracting structured information. It was evaluated on SWDE and Common Crawl. DOM-LM jointly encodes HTML text and DOM structure. — [WebFormer 2202.00217](https://fugumt.com/fugumt/paper_check/2202.00217v1_enmode); [DOM-LM 2201.10608](https://fugumt.com/fugumt/paper_check/2201.10608v1_enmode)
- A 2025 survey-style paper, "Markup Language Modeling for Web Document Understanding", covers this line of models. — [arXiv 2509.20940](https://arxiv.org/pdf/2509.20940)

### Inferences
- Cheap first-pass signals come before any model. Schema.org JSON-LD `@type` values (Product, Article, FAQPage, ContactPage and so on) are site-declared types and work as labels. Form, price and PDF-link density, and URL keywords (`/contact`, `/pricing`, `/faq`), are cheap features. An LLM should run only once per template cluster (section 4), not once per page. I did not source the reliability of Schema.org typing as a classifier in this pass.

### Gaps
- No published accuracy figures for Diffbot's classifier turned up.
- I found no benchmark covering fine-grained types such as pricing, FAQ, contact or form across gov, university, hospital and SaaS sites.

## 3. Reconstructing information architecture (menus, breadcrumbs, hierarchy, link graph)

### Takeaway
Navigation structures are the strongest signal for site hierarchy. Mining menus and breadcrumbs that repeat across pages (frequent-pattern mining, cliques in the link graph, CSS-class block grouping) recovers sitemaps with high precision.

### Cited Findings
- Lanotte et al., "Automatic Generation of Sitemaps Based on Navigation Systems" (LNCS). It mines frequent patterns over menus and nav bars, then extracts the hierarchy (super-topic and sub-topic relations). The authors report sitemaps that are deep and complete. — [Springer](https://rd.springer.com/chapter/10.1007/978-3-319-51469-7_18)
- GRABEX (Keller & Hartenstein, WI-IAT 2013) mines breadcrumb trails. It runs graph-based link analysis over groups of blocks that share CSS classes. In an evaluation on 700 sites it reported perfect precision and high recall. — [snippet via search; ISC record](https://manuscript.isc.ac/inventory/49/658363.htm)
- MenuMiner (WWW 2012 companion) mines a site's main menus as humans perceive them, and supports hierarchy extraction. Keller et al. also used maximal cliques on the web graph to extract navigation menus. — [WWW2012 p1025](https://archives.iw3c2.org/www2012/proceedings/companion/p1025.pdf)
- Navigation Objects Extraction (Zhao et al., arXiv 1708.07940) handles dynamic, page-specific navigation lists. It clusters hyperlinks by spatial position, DOM structure and link density, then classifies the clusters with an SVM. — [arXiv 1708.07940](https://arxiv.org/pdf/1708.07940v1.pdf)
- Crescenzi 2005 link collections already link page classes to one another, which yields a class-level site graph ("site model"). — [Birmingham](https://research.birmingham.ac.uk/en/publications/clustering-web-pages-based-on-their-structure/)

### Inferences
- Hub versus leaf can be estimated by out-link count to same-template pages, the share of the page that is link list, and the LLM index-vs-content classifier (section 2). Running PageRank or HITS over the template-level graph rather than the page graph would rank sections cheaply. This is my inference and is not sourced here.

### Gaps
- I found no primary source on how Google generates sitelinks, or on in-site PageRank/HITS used for IA. Neither was searched in depth.

## 4. Sampling one or a few pages per template, and detecting template change

### Takeaway
Cluster first, then sample. Structural clustering (Crescenzi), wrapper induction on sample pages per cluster (US8239387) and learned crawl paths (iRobot) all rely on a few samples standing in for a template. Template drift is detected by watching extraction output or structure statistics: wrapper verification (Lerman et al.) caught 35 of 37 real changes.

### Cited Findings
- Crescenzi 2005 crawls only a small part of the site to cluster it. — [Unpaywall/DKE](https://unpaywall.org/10.1016%2Fj.datak.2004.11.004)
- US8239387 runs wrapper induction on sample pages from each cluster and applies the template to the rest of the cluster. — [Google Patents](https://patents.google.com/patent/US8239387)
- Lerman, Minton & Knoblock, "Wrapper Maintenance: A Machine Learning Approach" (JAIR 2003). Verification learns structural patterns of the extracted data from positive examples only, and flags changes when the patterns shift. Monitoring 27 wrappers over a year, it detected 35 of 37 changes with 16 false alarms (precision 0.73, recall 0.95). Reinduction on 10 sources reached extraction precision 0.90 and recall 0.80. Kushmerick framed the "wrapper verification" problem earlier. — [arXiv 1106.4872](https://arxiv.org/pdf/1106.4872); [JAIR](https://www.jair.org/index.php/jair/article/view/10325)
- Blanco, Dalvi and Machanavajjhala also have follow-up work on template fingerprints with locality-sensitive hashing. — [Duke/Bohrium listing](https://www.bohrium.com/scholar/4692705B/Lorenzo_Blanco)

### Inferences
- A cheap change detector: store one structural fingerprint (shingle set or simhash of the tag sequence) per template. On recrawl, compare a few sampled pages against it, and reclassify or re-extract only when similarity drops below a threshold or the extracted-field statistics shift (the Lerman style).

### Gaps
- I found no sourced description of how Common Crawl or Google decide how many samples to take per template in production.
- The LSH template-fingerprint paper's title and results were not confirmed.
