# What websites lose to complexity: abandonment and assisted-conversion evidence (as of Nov 2026)

Source quality: most numbers below come from vendors. Each item notes whether it is independent or vendor data. Peer-reviewed or neutral sources are Baymard, Luo et al. 2019, Google Chrome's autofill study, SaleCycle (a vendor, but it publishes aggregate benchmarks) and the IIT Jodhpur paper.

## 1. Cart, checkout and booking abandonment rates, and how much is UX versus price

### Takeaway
About 70% of carts are abandoned worldwide. Travel bookings are abandoned at 80–90%. After removing people who were just browsing, UX causes (account required, a long checkout, errors, total cost hidden up front, too few payment options) together rival or exceed price causes (about 40% name extra costs). Baymard estimates that a better checkout alone could lift conversion by about 35%. India data is thin and mostly from vendors: about 51% (survey), 60–70% (secondary sources) and about 85% on mobile (payment vendors).

### Cited Findings
- **Global average: 70.22% abandonment.** This is the unweighted mean of 50 studies published 2006–2025, ranging from 55% to 84%. Page dated Oct 28, 2026. — [Baymard](https://baymard.com/lists/cart-abandonment-rate)
- **Reasons, US shoppers (Baymard survey; the page shows no sample size).** 42% were "just browsing". Among the rest:
  - Price causes: extra costs too high 40%; delivery too slow 20%.
  - Trust: distrust of the site with card details 19%.
  - UX causes: account required 18%; checkout too long or complicated 17%; site errors 17%; couldn't see the total cost up front 12%; not enough payment methods 9%.
  - Other: returns policy 13%; card declined 10%. — [Baymard](https://baymard.com/lists/cart-abandonment-rate)
- **Potential gain from better checkout design.** Baymard estimates large sites could gain +35.26% conversion, about $260B of recoverable orders across $738B of US and EU e-commerce. — [Baymard](https://baymard.com/lists/cart-abandonment-rate)
- **India, survey: 51% abandonment** (Octane Research). Half of respondents called shipping costs added at the end a deal-breaker. The study estimates about $10bn a year in lost revenue. The publication date is unclear. — [WARC](https://www.warc.com/newsandopinion/news/indias-abandoned-carts-cost-billions/en-gb/35733)
- **India, secondary sources: 60–70% abandonment.** — [Indian Retailing, Aug 2023](https://www.indiaretailing.com/2023/08/05/why-customers-abandon-carts-and-what-to-do-about-it/)
- **India, mobile (vendor data, no methodology).** Clickpost reports about 85.65% mobile abandonment and 48% exiting on fee shock. Razorpay reports about 85% mobile abandonment in India. — [Clickpost](https://www.clickpost.ai/blog/cart-abandonment-reasons); [Razorpay](https://razorpay.com/blog/mobile-checkout-india-reduce-load-failures/)
- **India, academic: IIT Jodhpur study of 267 users of a large Indian retailer.** It separates cart abandonment from checkout abandonment. Drivers include cross-channel price gaps, free shipping, ratings and reviews, and the platform's look and design. — [IIT Jodhpur](https://research.iitj.ac.in/publication/following-you-wherever-you-go-mobile-shopping-cart-checkout)
- **Travel, global (SaleCycle).** Booking abandonment was 81.3% in 2018 and 90.74% in 2019. Hotels were 84.63%, airlines 87.8%, and Asia had the lowest regional rate at 85.46%. These figures predate 2022. — [The Drum / SaleCycle](https://www.thedrum.com/industry-insight/online-travel-booking-abandonment-rates-reach-90)
- **Indian OTA recovery is small.** Cleartrip converted about 5% of users who dropped out of its booking funnel (MoEngage case study). Yatra raised gross hotel bookings by 3.2% with journey nudges (WebEngage). — [Cleartrip/MoEngage](https://www.casestudies.com/company/moengage/case-study/cleartrip-converts-5-of-the-users-dropping-off-the-booking-funnel); [Yatra/WebEngage](https://webengage.com/resource/case-study/how-yatra-increased-gross-bookings-by-x/)

### Inferences
- Treat the 70% headline with care: about 42% of abandoners were just browsing, and about 40% of the rest left over price, which no assistant fixes. The part an assistant could plausibly address (complexity, errors, missing information, trust) looks like roughly 10–20% of reason mentions each. Respondents could pick several reasons, so these cannot be added together.
- Remarketing recovers only low single digits (Cleartrip about 5%, Yatra +3.2%). That gives a realistic benchmark for what an in-session assistant must beat.

### Gaps
- I found no authoritative, recent India-specific rate for e-commerce or travel abandonment. The figures above are vendor or undated.
- Baymard's sample size for the reasons survey was not on the page.
- The travel figures date from 2018–2019. I found no 2022+ figures for Indian OTAs.

## 2. Form and lead-form abandonment; admissions and KYC funnels

### Takeaway
Field-level data shows identifiable friction points: password, email and phone fields. In Indian fintech, KYC is a major leak. Vendor case studies report 30–70% drop-off at the video KYC step, and about 60% of signups abandoning before KYC is complete. I found no quantified data on Indian admissions funnels.

### Cited Findings
- **Zuko field-level abandonment (about 2024–25).** Password fields have the highest mean abandonment at 10.5%, then email at 6.4% and phone at 6.3%. — [Zuko](https://www.zuko.io/blog/25-conversion-rate-statistics-you-need)
- **Google Chrome autofill study (Dec 2024; millions of US page loads; correlational).** Autofill, even partial, goes with significantly lower form abandonment and shorter completion times. — [Chrome Developers](https://developer.chrome.com/blog/autofill-insights-2024)
- **Many form statistics are unreliable.** Crazy Egg warns that the widely repeated "81% abandon forms" figure is old and poorly sourced. — [Crazy Egg](https://www.crazyegg.com/blog/form-statistics/)
- **Indian private bank (Cashfree case study, vendor).**
  - Drop-off at the video KYC stage was nearly 70%.
  - Completion rose from 40% to 80% after the fix.
  - Average call time fell from 10 to 3 minutes.
  - Cost per video KYC call fell from INR 400 to INR 150. — [Cashfree](https://www.cashfree.com/case-study/leading-private-bank-cuts-video-kyc-drop-offs-by-50-with-unified-onboarding/)
- **Top private bank (Signzy case study, vendor).** Video KYC success was 20–30% before the fix and 80% after. Causes were unstable connections and complex workflows. — [Signzy via casestudies.com](https://www.casestudies.com/company/signzy/case-study/80-onboarding-success-with-signzys-vkyc)
- **HyperVerge (vendor; 10M+ video KYC verifications).** The main cause of failure is the customer's network. It cites a 37% savings-account approval rate. — [HyperVerge](https://hyperverge.co/blog/video-kyc-myths/)
- **Indian fintech signups (Product Growth India, 2026).** About 60% of users who start signup abandon before completing KYC. Signup-to-KYC conversion benchmarks at about 45%. — [productgrowth.in](https://productgrowth.in/insights/fintech/why-users-drop-off-before-kyc/)
- **Admissions (qualitative only).** Many students start applications but never finish, often because they feel unsure or unsupported. — [FullFabric](https://www.fullfabric.com/articles/why-students-abandon-applications-what-you-can-do-about-it); [DreamApply](https://dreamapply.com/edtech/prevent-applicant-drop-offs)

### Inferences
- Much of the KYC drop-off is technical (network, camera) rather than navigation, so a voice guide would address only part of it.
- The fact that applicants feel "unsure or unsupported" in admissions does fit an assistant that answers questions. There are no numbers to size it, though.

### Gaps
- I found no quantified data on Indian university or edtech application funnels.
- I found no data on government-services portal drop-off (for example Aadhaar, passport, GST). This was not searched in depth.
- I found no independent industry-wide benchmark for video KYC drop-off, for example from RBI.

## 3. Measured conversion lift from conversational and assisted commerce

### Takeaway
Nearly all lift figures are vendor-reported comparisons of engaged and non-engaged shoppers. These are confounded by intent, because people who engage were already more likely to buy. Typical claims: live chat +8–20% conversion, chatters "2.8x more likely to convert", live video 2–4.7x among engaged viewers. Randomized holdouts are rare.

### Cited Findings
- **Live chat claims (repeated by aggregators; primary reports not verified).**
  - ICMI: chatters are 2.8x more likely to convert.
  - Forrester-attributed: 305% ROI and a six-month payback from sales chat; about 10% higher average order value.
  - Conversion lift from adding chat: Invesp about 20%, Gorgias 12%, others 8–20%. — [Userlike](https://userlike.com/blog/live-chat-research-overview); [Gorgias](https://gorgias.com/blog-old/live-chat-statistics); [Ringly 2026](https://www.ringly.io/blog/live-chat-statistics-2026)
- **Live video and co-browsing (vendor case studies).**
  - Samsung/Bambuser: +127% conversion against its benchmark.
  - Anker/Firework: +100% conversion among stream viewers.
  - VOLOOM/Terrific: 9.55% conversion for engaged shoppers against a 2.04% baseline.
  - Lucchese/Immerss: 29.7% of live consultations ended in a purchase; +62% average order value.
  - Hughes/Confer With: two-way video doubled conversion compared with its earlier one-way video.
  - Uptok/Kwanso: +30% conversion with live video plus co-browsing. — [Samsung](https://www.casestudies.com/company/bambuser/case-study/samsung-beats-conversion-goals-by-127-with-bambuser-live-video-shopping); [Anker](https://www.casestudies.com/company/firework/case-study/242c-anker-creates-an-immersive-shopping-experience-achieving-a-100-lift-in-conversion-rate); [VOLOOM](https://www.terrificlive.com/case-study/voloom-a-4-7x-conversion-lift-from-terrific-engaged-shoppers); [Lucchese](https://www.casestudies.com/company/immerss/case-study/lucchese-lifts-average-order-value-62-with-immerss); [Hughes](https://www.casestudies.com/company/confer-with/case-study/hughes-delivers-customer-excellence-with-live-video-shopping); [Uptok](https://www.casestudies.com/company/kwanso/case-study/uptok-boosts-conversions-by-30-with-kwanso)
- **India conversational commerce (Haptik, vendor).**
  - CEAT (WhatsApp bot): leads +542%, 28% lead-to-conversion, cost per lead down 70% compared with social channels.
  - BankBazaar: 28% conversion, 96% automation. — [CEAT](https://www.casestudies.com/company/haptik/case-study/how-ceat-tailored-a-frictionless-customer-experience-using-ai); [BankBazaar](https://www.casestudies.com/company/haptik/case-study/how-haptik-redefined-customer-engagement-for-bankbazaar)
- **Causal studies (randomized field experiment).** Luo et al., Marketing Science 2019, with more than 6,200 customers, found AI chatbots on undisclosed outbound sales calls were as effective as proficient human workers, and in some comparisons about four times better than inexperienced ones. — [INFORMS](https://www.informs.org/News-Room/INFORMS-Releases/News-Releases/Artificial-Intelligence-Can-Improve-Sales-by-Four-Times-Compared-to-Some-Human-Employees)
- **Methodology warning: lift figures based on engagement are inflated by self-selection, so holdouts are needed.** A sitewide average can also hide a strong effect on considered purchases and none on commodity products. — [Anagram](https://feed.anagram.ai/prove-ai-shopping-assistant-ecommerce-roi)

### Inferences
- The plausible pitch is a lift on considered, multi-step tasks such as financial products, bookings and applications. It is not a broad sitewide conversion multiplier.
- Buyers will ask for holdout evidence. Building A/B holdouts into the product would be a differentiator.

### Gaps
- I found no independent randomized test of an on-site web assistant, voice or text, measuring e-commerce conversion.
- I found no data on voice-specific web assistance.

## 4. Support cost of "how do I" queries; call-centre deflection economics in India

### Takeaway
India data is vendor-reported. Deflection claims run from 15% (OYO, specific) to 60–90% (generic). The cost per human contact in India can be inferred to be around INR 15–400 depending on channel, with a video KYC call at INR 150–400. Haptik itself warns that containment is not the same as resolution.

### Cited Findings
- **OYO/Haptik.** WhatsApp support handled 85k+ monthly conversations and cut call-centre traffic by 15%. — [casestudies.com](https://www.casestudies.com/company/haptik/case-study/how-haptik-enabled-oyo-to-leverage-whatsapp-for-customer-service)
- **Haptik claims for BFSI and telecom.**
  - Cost per call down 40–60% on call types AI can handle, within 90 days.
  - Haptik's own caveat: "containment without resolution is deflection".
  - A Haptik report cites 90% call deflection and a 67% reduction in queries, with no client named. — [Haptik blog](https://www.haptik.ai/blog/how-to-measure-voice-ai-roi); [Haptik report PDF](https://www.haptik.ai/hubfs/Content%20Assets/Content%20Assets%20-%20Reports/%5BHaptik%20Report%5D%20How%20Global%20Brands%20Elevated%20CX%20with%20Conversational%20AI.pdf)
- **Caller.Digital estimate (vendor model, not measured).** AI handles about 70% of contacts at about INR 5 each, which brings the blended cost to INR 15–18 per conversation. It cites 60–75% deflection for FAQ-type calls. — [Caller.Digital](https://caller.digital/blog/ai-innovations-future-of-customer-support)
- **Video KYC agent call cost: INR 400, falling to INR 150** after the fix. — [Cashfree](https://www.cashfree.com/case-study/leading-private-bank-cuts-video-kyc-drop-offs-by-50-with-unified-onboarding/)

### Inferences
- Support cost savings at Indian labour costs are small per contact. The stronger argument for the agent is recovering lost conversions, not deflecting support calls.

### Gaps
- I found no independent India benchmark for cost per contact, and no share of tickets that are "how do I" or navigation queries.

## 5. Evidence against: assistants that did not help or did harm

### Takeaway
Clear counter-evidence exists. Disclosing a bot reduced purchases by about 80% in a field experiment. An AI-first homepage lost an A/B test on conversion. Klarna partly reversed its AI-only support. Only a minority of e-commerce A/B tests produce a significant winner at all.

### Cited Findings
- **Luo et al. 2019 (n > 6,200, randomized).** Disclosing the chatbot before the conversation cut purchase rates by 79.7%. Customers saw the bot as less knowledgeable and less empathetic. Disclosing later, or customers' prior experience with AI, softened the effect. — [EconPapers](https://econpapers.repec.org/RePEc:inm:ormksc:v:38:y:2019:i:6:p:937-947); [Temple Fox](https://www.fox.temple.edu/news/2020/01/chatbots-can-help-improve-salesprovided-you-dont-reveal-its-chatbot)
  - Relevance today: India and many other jurisdictions increasingly expect AI disclosure, so this penalty is a real design constraint.
- **Contentsquare A/B test.** In a six-week 50/50 test, an AI conversational homepage hero lost on conversion to the standard homepage, even though session time rose 35%. — [Contentsquare](https://contentsquare.com/en/blog/homepage-ab-test-learnings/)
- **Alby (vendor, tested with 15M+ consumers).** Reports no revenue lift for chatbots, while other AI experiences showed small gains. — [Alby](https://alby.com/?p=924)
- **iAdvize (a vendor of conversational tools) argues "fire the chatbot"**, criticising scripted bots. — [iAdvize](https://www.iadvize.com/en/blog/its-time-to-fire-the-chatbot?hsLang=en)
- **Klarna.**
  - Its AI handled two-thirds of chats (2.3M) in its first month, February 2024.
  - In 2025 the CEO admitted Klarna had "overestimated" AI and began rehiring humans.
  - Klarna says AI still handles about 80% of chats, so the result is a hybrid model, not a retreat. — [CX Dive](https://www.customerexperiencedive.com/news/klarna-reinvests-human-talent-customer-service-AI/747586/); [Gizmodo](https://gizmodo.com/klarna-hiring-back-human-help-after-going-all-in-on-ai-2000600767); [CMSWire](https://www.cmswire.com/contact-center/klarna-ceo-were-giving-ai-more-customer-service-work-not-less/)
- **Gartner.** Predicts half of companies that cut service staff for AI will need to rehire by 2027. The claim that about two-thirds of customers prefer companies not use AI for service could not be checked against Gartner's own release. — [ITPro](https://www.itpro.com/technology/artificial-intelligence/digital-first-but-not-digital-only-customer-service-workers-were-first-on-the-ai-chopping-block-but-half-of-enterprises-are-now-backtracking-amid-a-torrent-of-consumer-complaints-and-poor-returns-on-ai)
- **Verint survey.** More than two-thirds of customers have had a bad chatbot experience, most often because it could not answer their question. — [ITPro](https://www.itpro.com/technology/artificial-intelligence/digital-first-but-not-digital-only-customer-service-workers-were-first-on-the-ai-chopping-block-but-half-of-enterprises-are-now-backtracking-amid-a-torrent-of-consumer-complaints-and-poor-returns-on-ai)
- **Base rate.** Only 20–30% of e-commerce A/B tests produce a significant winner (DRIP 2026 benchmarks, cited by a vendor). — [Alhena](https://alhena.ai/blog/ai-ecommerce-didnt-work-what-went-wrong/)

### Inferences
- An assistant that blocks the page or replaces the normal UI, as the Contentsquare hero did, can hurt conversion. An opt-in overlay that does not obstruct the page is safer.
- The disclosure penalty argues for proving competence early in the conversation, for example by completing an action fast, rather than hiding that the agent is AI.

### Gaps
- I found no published test of a voice web-navigation agent, for or against.
- The original Gartner survey and the Forrester reports were not accessible, only secondary citations of them.
