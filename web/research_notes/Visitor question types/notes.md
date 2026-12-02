# Visitor question types: research notes for the voice web-nav eval set
Compiled 2026-11-10. Tags: **[S]** = stated by a cited source; **[I]** = my inference or synthesis; **[V]** = vendor figure (directional only). Budget: 11 web searches, no full-text reads, so all figures come from search summaries. Check a figure against its primary source before quoting it externally.

## Sources
1. Jansen, Booth, Spink 2008, "Determining the informational, navigational, and transactional intent of Web queries" (IP&M): https://pure.psu.edu/en/publications/determining-the-informational-navigational-and-transactional-inte/ ; Broder taxonomy PDF: https://cse.hkust.edu.hk/zsearch/qualify/DistributedSearch/ATaxonomyOfWebSearch.pdf
2. Baymard e-commerce query types: https://cdn.baymard.com/blog/ecommerce-search-query-types-449fdef76dc5caaaac8b59f22933731a.pdf ; summary: https://www.algolia.com/blog/ecommerce/how-ecommerce-search-engines-handle-different-types-of-queries/ ; no-results: https://baymard.com/research-articles/no-results-page
3. WebArena (task categories): https://arxiv.org/pdf/2307.13854 ; WebSuite: https://arxiv.org/html/2406.01623v1 ; "Illusion of progress" (WebVoyager audit): https://arxiv.org/html/2504.01382v4
4. Multi-intent: BlendX https://arxiv.org/pdf/2403.18277 ; multi-intent SLU survey https://arxiv.org/pdf/2512.11258 ; 2026 paper citing the Amazon 52% figure https://arxiv.org/pdf/2602.08322
5. University top tasks: Edinburgh https://blogs.ed.ac.uk/website-communications/top-tasks-management-continuously-measure-websites-success/ and https://blogs.ed.ac.uk/future-student-experience/using-website-analytics-to-understand-prospective-undergraduate-students-behaviour/ ; St Andrews https://digitalcommunications.wp.st-andrews.ac.uk/2018/11/09/homepage-survey-findings/ ; Dundee https://blog.dundee.ac.uk/web/what-current-students-really-want-from-our-website ; UALR https://ualr.edu/redesign/?p=422
6. Hospital: https://medium.com/oho-interactive/what-s-up-doc-1172cfd1493f ; https://kanopi.com/blog/hospital-web-design
7. NN/g site chatbots: https://www.nngroup.com/articles/author/georgia-kenderova/ ; 6 conversation types (summary): https://simonwillison.net/2023/Nov/23/6-types-of-conversations-with-generative-ai
8. India: National Portal March 2023 analytics https://www.india.gov.in/sites/upload_files/npi/files/National%20Portal%20of%20India%20-%20March%202023%20Analytics.pdf ; UMANG https://www.digitalindia.gov.in/initiative/umang ; Hinglish SRH queries (JMIR 2026) https://www.jmir.org/2026/1/e86545/PDF ; Indian fintech code-mixed https://arxiv.org/html/2512.01439v1 ; Exotel [V] https://exotel.com/blog/hinglish-conversational-ai-benchmarks-for-indian-banks
9. Zero-result rates [V]: https://www.luigisbox.com/blog/searches-without-results-data/ ; https://helloretail.com/en/blog/2026-02-24-ecommerce-search-statistics/

## 1. Taxonomy
The top split comes from Broder and Jansen (navigational, informational, transactional) [S]. Baymard adds the e-commerce query spectrum: exact, product type, symptom, non-product, plus qualifiers such as feature, thematic and compatibility [S]. WebArena groups tasks as information-seeking (answer often needs several pages), site navigation, and content/config operation [S]. The finer types below are my synthesis [I].

| # | Type | Definition | Expected agent output |
|---|---|---|---|
| T1 | Navigational | Names a page or section ("fee structure page") | Navigate to it |
| T2 | Informational lookup | Asks for a fact that sits on one page | Spoken answer plus that page |
| T3 | Transactional | Wants to do something (apply, book, pay, download) | Page where the action starts |
| T4 | Comparison | Asks about X vs Y | One or two pages, or a comparison page |
| T5 | Eligibility / conditional | "Can I ... if ..." | Rules page; answer only if the site states the rule |
| T6 | Procedural | "How do I ..." | Process or guide page, or the first step |
| T7 | Temporal | Deadlines, hours, dates | Page with the date (often a notice or PDF) |
| T8 | Multi-part | Two or more needs in one utterance | One target per need |
| T9 | Multi-hop | Answer needs facts from two pages | Both pages, final page last |
| T10 | Vague / underspecified | "admission info", "doctor" | Clarifying question or a sensible hub page |
| T11 | Misspelled / code-mixed / ASR noise | Hinglish, transliteration, mis-heard words | Same as the clean version |
| T12 | Not on site (out of scope) | Site doesn't have it, or it belongs on another site | Says so honestly, offers the nearest page or contact |
| T13 (extra) | Symptom / problem-based (Baymard) | Describes a need, not a page ("knee pain", "card blocked") | Department, service or help page |

## 2. Frequencies (what exists)
- **Web search engines:** more than 80% informational, about 10% navigational, about 10% transactional (Jansen et al. 2008; 1.5M queries; classifier accuracy 74%) [S]. This is engine search, **not** site search. On a site the mix probably shifts toward navigational and transactional, because people go to a known site to do something [I].
- **Site search concentration:** Edinburgh's top 4 tasks took 25% of votes and the top 9 took over half [S]. Edinburgh logged 2.45M searches over 10,262 distinct terms in 12 months, so the distribution is heavily skewed [S]. Top UALR site-search terms were short and navigational: Bookstore, BOSS, Transcript request, Library [S]. Inference: in raw site-search logs, most queries are 1–3 word navigational ones [I].
- **Multi-intent:** about 52% of utterances in an Amazon internal dataset had multiple intents (Narayanaswamy 2019, cited second-hand in arXiv 2602.08322) [S, unverified]. MixATIS's 30/50/20 single/double/triple split is synthetic by construction and is **not** a frequency [S]. For typed site-search boxes, the multi-intent share is probably very low; for spoken, LLM-style assistants it is probably much higher [I].
- **Zero results / not on site:** about 6.3% of e-commerce site searches return nothing (Luigi's Box); 10–15% is often cited as average, and up to 30% on some sites [V]. Baymard found about 50% of sites handle no-results pages poorly, and 66% of sites have issues with non-product queries [S/V, check]. No published share of out-of-scope chatbot queries was found.
- **Code-mixed:** Exotel cites a 20–45% drop in task success on code-mixed input versus monolingual [V, unverified]. Microsoft Research found users prefer bots that can code-mix [S, second-hand]. No published share of Hinglish queries on Indian websites was found.
- **India gov:** National Portal analytics measure page views (ministerial who's-who pages lead), not queries [S]. No public top-query list was found for UMANG or MyGov.
- **Web-agent benchmarks:** WebVoyager tasks are "generally simple" and need minimal navigation (2504.01382 audit) [S]. They are not a good model of real visitor-question distributions [I].

Suggested eval-set mix (no single study supports this) [I]: T1 15%, T2 15%, T3 10%, T6 10%, T7 8%, T5 7%, T4 5%, T8 10%, T9 5%, T10 5%, T11 5% (plus noisy variants of other items), T12 5%.

## 3. Top-10 intents per sector
Evidence: university [S] (Edinburgh, St Andrews, Dundee, UALR); hospital, partly [S] (find-a-doctor is the top tool); e-commerce [S] (Baymard non-product: returns, shipping, store hours). The rest of each list is inferred [I].

- **Government (district, Indian):** certificates (caste, income, domicile, birth or death) and how to apply; scheme eligibility and lists (pension, ration card, PM-Kisan); tenders; recruitment and results; contacts (DM office, tehsil, helpline); grievance or RTI filing; land records (bhulekh); notices and orders; election or voter info; disaster or emergency numbers.
- **University:** courses and programmes; admissions (how to apply, eligibility, cutoffs); fees; academic calendar and exam dates; results and admit cards; LMS or portal login; scholarships; hostel and accommodation; contacts and departments or faculty; transcripts and documents (also library, placements).
- **Hospital:** find a doctor or specialty; book an appointment; OPD timings and visiting hours; location, parking, directions; emergency or ambulance number; reports or lab results download; costs and packages; insurance or cashless TPA list; health check packages; careers.
- **E-commerce (Shopify):** product search (exact or type); size guide; shipping time and cost; returns and exchange policy; order tracking; COD availability; discounts or coupons; contact and support; product comparison or compatibility; stock or restock.
- **Bank:** open account; loan rates and EMI calculator; FD rates; branch or IFSC or ATM locator; card block or lost card; net banking login and reset; customer care; forms download; charges or fee schedule; KYC update (also grievance).
- **SaaS:** pricing and plans; plan comparison; sign up or trial; login; docs or getting started; integrations; security or compliance; contact sales or demo; cancel or billing; status page.
- **Docs:** install or quickstart; API reference for X; how to do task Y; error message lookup; config options; versions or changelog; examples; auth setup; migration guide; limits or quotas.

## 4. Examples per type (Indian context) [I, written for this eval]
Sites: U = university, H = hospital, G = district govt, B = bank, S = Shopify store.

**T1 Navigational**
- U: "Open the admissions page." / "Where's the alumni section?"
- H: "Take me to the find a doctor page." / "Show the health packages page."
- G: "Open the tenders section." / "Where is the RTI page?"
- B: "Go to net banking login." / "Show me the branch locator."
- S: "Open the size chart." / "Take me to the sale collection."

**T2 Informational lookup**
- U: "What is the B.Tech CSE fee?" / "Who is the HOD of physics?"
- H: "What is Dr Sharma's qualification?" / "Does the hospital have an MRI?"
- G: "What is the DM's office phone number?" / "Which tehsils are in this district?"
- B: "What is the current 1-year FD rate?" / "What is the IFSC of the Civil Lines branch?"
- S: "What fabric is this kurta made of?" / "Is the blue one in stock in M?"

**T3 Transactional**
- U: "I want to apply for MBA." / "Download my admit card."
- H: "Book an appointment with a cardiologist." / "Download my blood test report."
- G: "Apply for an income certificate." / "File a complaint about water supply."
- B: "Block my debit card." / "Open a savings account online."
- S: "Track my order." / "Start a return for my order."

**T4 Comparison**
- U: "Difference between B.Sc and B.Sc Honours here?" / "Which hostel is cheaper, boys A or B?"
- H: "Basic vs executive health checkup, what's the difference?" / "General ward vs private room charges?"
- G: "Old age pension vs widow pension, what's the difference?" / "Online vs offline caste certificate, which is faster?"
- B: "Home loan vs loan against property rates?" / "Which credit card has no annual fee?"
- S: "Difference between the cotton and linen shirt?" / "Which of these two shoes is lighter?"

**T5 Eligibility / conditional**
- U: "Can I apply for M.Tech if I have 58%?" / "Can I get hostel if I'm from the same city?"
- H: "Can I get cashless treatment with Star Health?" / "Can I visit a patient in ICU after 8 pm?"
- G: "Can I get a domicile certificate if I've lived here 3 years?" / "Am I eligible for the widow pension if I'm 35?"
- B: "Can I open an account without a PAN?" / "Can an NRI take an education loan?"
- S: "Can I return it if I opened the box?" / "Do you deliver COD to my pincode?"

**T6 Procedural**
- U: "How do I get a migration certificate?" / "How do I pay the exam fee online?"
- H: "How do I get my medical records?" / "How do I register as a new patient?"
- G: "How do I apply for a birth certificate correction?" / "How do I check my land record?"
- B: "How do I reset my MPIN?" / "How do I update KYC?"
- S: "How do I use a coupon code?" / "How do I exchange for a different size?"

**T7 Temporal**
- U: "Last date for PhD application?" / "When are the semester exams?"
- H: "What are the OPD timings on Sunday?" / "Visiting hours?"
- G: "Last date for the road-repair tender?" / "When is the next Jan Sunwai?"
- B: "Is the branch open on second Saturday?" / "Till when is the festive loan offer?"
- S: "When will my order arrive in Pune?" / "How long is the return window?"

**T8 Multi-part**
- U: "Show me the MBA fees and the hostel charges." / "Where's the admit card, and when is the exam?"
- H: "Book a dentist and tell me where to park." / "Ortho OPD timing and the consultation fee?"
- G: "Income certificate form, and who do I contact at the tehsil?" / "Tender list and the e-procurement login."
- B: "FD rates and the nearest branch in Indiranagar." / "Block my card and raise a dispute."
- S: "Size chart and return policy for this dress." / "Track my order and change my address."

**T9 Multi-hop**
- U: "Who teaches the ML course in the MBA programme?" (programme page, then faculty page) / "Fee for the course with the highest placement?"
- H: "Timing of the doctor who does knee replacement?" (specialty page, then doctor profile) / "Is my insurer on the list for the cardiac package?"
- G: "Phone number of the officer handling the pension scheme?" (scheme page, then contacts) / "Office address for the certificate I need for a scholarship?"
- B: "EMI for a 10 lakh loan at the current home loan rate?" (rates page, then calculator) / "Nearest branch that offers lockers?"
- S: "Is the product from the Diwali banner still in stock?" / "Does the bestselling kurta come in XXL?"

**T10 Vague / underspecified**
- U: "admission" / "I need the form."
- H: "doctor" / "My report."
- G: "certificate" / "scheme for farmers."
- B: "loan" / "My card issue."
- S: "something for my mom" / "offers"

**T11 Misspelled / code-mixed / ASR**
- U: "admisson kab start hoga?" / "B tech ki fees kitni hai?"
- H: "dr ka appointment book karna hai kal ka" / "Report kahan milega?"
- G: "income praman patra kaise banwaye?" / "ration card mein naam jodna hai."
- B: "mera ATM card block kar do" / "FD ka interest rate kya hai?"
- S: "ye kurti XL mein hai kya?" / "Mera order kab aayega?"

**T12 Not on site**
- U: "What's the JEE Main cutoff for IIT Bombay?" (another body's site) / "Do you offer a pilot course?" (no such course)
- H: "Download my CoWIN vaccine certificate." (national portal) / "Does a doctor from another hospital practise here?"
- G: "Apply for a passport." (Passport Seva) / "Check my PF balance." (EPFO)
- B: "What is SBI's FD rate?" on another bank's site / "Can I buy mutual funds here?" (if not offered)
- S: "Do you sell iPhones?" / "Do you ship to the US?" (if the site says nothing about it)

## 5. How to evaluate a "where" answer [I, informed by WebArena's answer-vs-navigation split [S]]
- **Gold label per item:** `intents[]`. Each intent has `acceptable_urls[]` (any one counts; canonical page plus valid alternatives such as a hub, the PDF or the HTML version), `answer_fact` (optional, for T2/T7), and `must_not` (wrong-but-plausible pages).
- **Scoring:**
  - Per-intent hit: the agent named or navigated to an acceptable URL.
  - For T8 multi-part, report **intent recall** (needs covered / needs asked) and an all-or-nothing **full success**. Navigation can only land on one page, so a correct answer navigates to one target (the first, or the user's main need) and verbally points to the other(s) ("fees are on X; shall I open hostel charges next?"). Don't penalise the order unless the user stated one.
  - For T9 multi-hop, score the final page plus answer correctness; intermediate pages are optional.
  - For T10, credit either a relevant clarifying question or a sensible hub page. Penalise confident navigation to a narrow page.
  - For T12, success means the agent says it isn't on this site, does not navigate to an unrelated page, and offers the nearest relevant page, contact, or the external site by name. Hallucinating a location scores as a failure, weighted more heavily than a miss.
  - For T5 and T7, a factual answer must come from the site (grounded); if the site doesn't state it, the correct behaviour is to point to the rules or notice page without guessing.
  - For T11, pair each noisy item with a clean twin and report the success gap (robustness delta).
- **Metrics:** success@1 (first navigation correct), intent recall, false-navigation rate, hallucinated-location rate, clarification appropriateness, and turns or latency to target.
