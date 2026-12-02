# Institutional Websites: Where Facts Live, Seen by a Fact-Extracting Crawler (India-first, 2026)

Scope note: about 12 searches and fetches. Many claims rest on search snippets and on URL patterns seen in results rather than on full-page inspection, and they are labelled that way. Aggregator figures (Collegedunia, CollegeDekho, Careers360) are cited only to show that fact sources conflict, never as ground truth.

## Indian government sites (NIC, S3WaaS, GIGW, state portals)

### Takeaway
Most district and department sites now run on NIC's S3WaaS, a WordPress-based shared platform. That gives predictable structure: bilingual EN/HI themes, GIGW templates, and uploads on a CDN path. The facts themselves (fees, notifications, circulars) mostly sit in PDFs. These are often scanned images, sometimes in legacy non-Unicode Hindi fonts such as Kruti Dev, so OCR plus font handling is essential and "HTML-only" crawling will miss most facts.

### Cited Findings
- S3WaaS (Secure, Scalable and Sugamya Website as a Service) runs on NIC's National Cloud. It is built on WordPress CMS, Docker, Kubernetes and Ceph, with GIGW-conformant, responsive themes that districts choose and then customise — [Vikaspedia: S3WaaS](https://vikaspedia.in/e-governance/digital-india/s3waas-for-government-department-websites); [S3WaaS brochure](https://s3waas.gov.in/?p=10118)
- S3WaaS sites can be bilingual (for example West Champaran in English and Hindi). Other languages require the owner to translate interface terms and send them to S3WaaS support — [NIC West Champaran PDF](https://informatics.nic.in/uploads/pdfs/f1b34c0a_22_23_din_westchampa_jul_23.pdf); [Vikaspedia](https://vikaspedia.in/e-governance/digital-india/s3waas-for-government-department-websites)
- Scale: all 713 District Courts migrated to S3WaaS — [Informatics, Apr 2024](https://informatics.nic.in/files/websites/april-2024/district-courts-shift-to-nic-s3Waas-platform-for-enhanced-digital-accessibility.php). Kendriya Vidyalaya Sangathan migrated 153 websites — [Informatics, Jan 2025](https://informatics.nic.in/files/websites/jan-2025/kendriya-vidyalaya-sangathan-migrates-153-websites-to-nics-s3waas-framework.php)
- Observed URL pattern: S3WaaS uploads are served from a CDN host with a per-site hash folder and WordPress-style date paths, `cdnbbsr.s3waas.gov.in/s3<hash>/uploads/YYYY/MM/<numeric>.pdf`. The file names are numeric and opaque, so link anchor text is the only label — [example PDF](https://cdnbbsr.s3waas.gov.in/s3dcf6070a4ab7f3afbfd2809173e0824b/uploads/2025/09/20250901388403505.pdf)
- Observed: NIC sites also exist on IDN Hindi domains (e.g. `xn--...xn--h2brj9c`, the Punycode for .भारत) mirroring the `?p=<id>` WordPress permalinks of the English site — [nic.in ?p=4829](https://www.nic.in/?p=4829) vs [IDN mirror](https://xn--m1bet4hqd2b.xn--11b7cb3a6a.xn--h2brj9c/?p=4829). This is a duplicate-content risk for crawlers.
- GIGW 3.0 takes its accessibility success criteria from WCAG 2.1 — [GIGW 3.0 accessibility](https://guidelines.india.gov.in/accessibility-guidelines-and-attributes/)
- Usual workflow for official documents: create digitally, print, sign and stamp in ink, scan, upload as PDF. Gazette notifications are often image scans. The result cannot be searched, indexed or read by screen readers. CIS recommends Unicode for Indian-language documents — [CIS policy brief](https://cis-india.org/accessibility/blog/availability-and-accessibility-of-government-information-in-public-domain)
- NeGD's own accessibility statement admits that its PDFs are not accessible and that information in Hindi is not accessible — [NeGD help](https://negd.gov.in/help/)
- Kruti Dev is a glyph-based, non-Unicode Devanagari font that maps characters onto ASCII positions, so text extracted from such a PDF comes out as Latin gibberish without conversion — [Wikipedia: Kruti Dev](https://en.wikipedia.org/wiki/Kruti_Dev)
- Live example: the Central Selection Board of Constable, Bihar tells users to install specific Hindi fonts to read its PDFs, while its HTML Hindi uses Unicode — [CSBC Bihar fonts page](https://csbc.bihar.gov.in/HFonts.htm)
- Academic: the CIS 2016 report tested about 7,800 GoI websites against WCAG 2.0 — [UDRI summary](https://udri.org/library/accessibility-of-government-websites-in-india-a-report/). Paul (2023) evaluated 65 ministry sites against WCAG 2.1 — [PMC8743096](https://pmc.ncbi.nlm.nih.gov/articles/PMC8743096)

### Inferences
- Detect S3WaaS by its CDN host and `?p=` permalinks, then use WordPress conventions such as `/wp-json/` or sitemaps if exposed (not verified). Pair each PDF with its listing-page anchor text and date, because the file name carries no meaning.
- Every Hindi PDF needs a legacy-font check. If extracted text is mostly Latin characters with odd punctuation where Devanagari is expected, run a Kruti Dev or Chanakya to Unicode converter, or OCR it.
- Deduplicate English, Hindi and IDN mirrors, and prefer whichever language the voice assistant will answer in.
- Treat any page with a "last updated" footer as potentially stale (see the SBI example below).

### Gaps
- No primary source found on CAPTCHAs or rate limits on NIC hosting, or on measured uptime. No GIGW 3.0 clause specific to bilingual PDFs was found. India.gov.in and state portal structures were not inspected directly.

## Universities (Indian private, IITs, global)

### Takeaway
The authoritative fee data is usually a year-stamped PDF, broken out by entry batch, category and semester (IITs) or by programme and per annum with separate optional hostel and transport fees (private universities). Aggregators republish conflicting numbers that often outrank the official source in search. US universities publish per-credit-hour and cost-of-attendance tables in HTML, one page per academic year.

### Cited Findings
- IIT Delhi publishes `Fee Structure_2025-26_UG Entry Students.pdf` on `home.iitd.ac.in/uploads/ug/25-26/`. The fee is batch-specific ("2025 Entry B.Tech and Dual Degree"), with a "Nil" column for SC/ST/PwD — [IITD PDF](https://home.iitd.ac.in/uploads/ug/25-26/Fee%20Structure_2025-26_UG%20Entry%20Students.pdf)
- All SC/ST/PwD students at IIT Delhi are exempt from tuition fees regardless of income — [Business Today](https://www.businesstoday.in/education/story/worried-about-iit-tuition-delhi-campus-announces-major-scholarships-fee-waivers-check-key-details-481929-2025-06-26). The JoSAA seat-acceptance fee (₹30k Gen/OBC-NCL/EWS, ₹15k SC/ST/PwD) is paid on a separate portal and adjusted against the institute fee — [Vedantu](https://ftp.vedantu.com/jee-advanced/iits-btech-fee-structure)
- Aggregators conflict on IITD B.Tech fees: ₹1,31,000 per semester (Careers360) vs ₹1,00,000 tuition (JosaApp) — [Careers360](https://www.careers360.com/university/indian-institute-of-technology-delhi/courses?degree=70); [JosaApp](https://josaapp.com/college/indian-institute-of-technology-delhi/course-and-fees/)
- Other IITs follow similar patterns: Drupal-style `sites/default/files/YYYY-MM/<uuid>.pdf` paths with opaque UUID names (IIT Palakkad), and separate PG-admission subdomains — [IITPKD PDF](https://iitpkd.ac.in/sites/default/files/2025-04/2ccdee49-2b4c-4e4d-aad1-9c3ffe1b2cec.pdf); [pgadmit.iitpkd.ac.in](https://pgadmit.iitpkd.ac.in/sites/pg-admission.iitp-portal.local/files/2026-03/Fee%20Structure%20Aug-%20Dec%202026.pdf). IIT Bhubaneswar uses WordPress `wp-content/uploads` — [IITBBS PDF](https://www.iitbbs.ac.in/wp-content/uploads/2025/06/Fee-structure-Ph.D-and-MS.R_2025-26.pdf)
- JECRC University (private, Jaipur) as reported by aggregators: CSE about ₹2,45,000 per year (₹1,74,000 tuition plus ₹71,000 other) and a one-time ₹10,000 fee. Hostel is optional at ₹1,27,000 non-AC or ₹1,72,000 AC per annum, charged for 10 months, plus a bus fee of ₹42,000 per year — [Collegedunia](https://collegedunia.com/university/25820-jecrc-university-ju-jaipur/bachelor-of-technology-btech-computer-science-and-engineering-2049). Conflicting figures: B.Tech ₹1.39–2.20 lakh per annum, with AC single hostel at ₹1,20,000 — [CollegeDekho](https://www.collegedekho.com/colleges/jecrc-university/fee-structure). No official JECRC fee PDF surfaced in search.
- US pattern: per-credit-hour tables by residency (in-state or out-of-state) and level, with flat-rate bands (e.g. hours above 18 charged at the 18-hour rate), separate lab and course fees, and one page per academic year (e.g. `/tuition-fees-2024-2025-academic-year`) — [WNMU](https://css.wnmu.edu/?p=17635); [PSU](https://www.pdx.edu/student-finance/tuition-fees-2024-2025-academic-year); [Louisburg COA 25-26](https://www.louisburg.edu/admissions/financial-aid/cost25-26.php); [Samford worksheets](https://www.samford.edu/departments/financial-services/undergraduate-tuition-and-fees)

### Inferences
- Key every fee fact on (institution, programme, entry batch or academic year, category, period: semester or annum, component: tuition, hostel, mess, transport or one-time). A voice answer without the period and the category is wrong roughly half the time.
- Old year pages and PDFs stay online, so prefer the newest year in the URL or file name and reject older ones explicitly.
- Rank the official domain above aggregators, and flag disagreements rather than averaging them.

### Gaps
- Tabs and accordions and third-party ERP admission portals (for example NoPaperForms or Meritto, which are common in India) were not verified in this pass. UK fee pages (home vs international) were not researched.

## Hospitals and clinics

### Takeaway
Hospital chains split facts across domains: the brand site for packages and departments, a separate app domain (Apollo 24|7) for doctor fees and booking, and homecare subdomains. Prices vary by city and membership, and stale "-old" pages persist. Listings marketplaces (Practo, 1mg) expose per-doctor fee and timings, reportedly as JSON-LD.

### Cited Findings
- Apollo's health-check catalogue lives on apollohospitals.com (`/book-health-check`, `/pro-health-packages?page=N`). Stale duplicates such as `/pro-health-packages-oldd` and a `mediacdn.` host mirror are also indexed, and the same package appears at ₹14,800 and at ₹16,400 — [Apollo packages](https://www.apollohospitals.com/pro-health-packages?page=4); [oldd page](https://www.apollohospitals.com/pro-health-packages-oldd); [mediacdn mirror](https://mediacdn.apollohospitals.com/pro-health-packages?page=30)
- Doctor consultation fees appear on apollo247.com specialty listings, paginated to hundreds of pages (`/specialties/ctvs?page=614`), with membership pricing ("You pay ₹800, Circle member pays ₹40") — [Apollo 24|7](https://www.apollo247.com/specialties/general%20physician?page=63)
- Teleconsultation is priced on a separate domain, apollohomecare.com, at ₹1,700 struck through from ₹2,000 — [Apollo Homecare](https://apollohomecare.com/home-visit/doctor-at-home/teleconsultation/)
- Practo profile pages reportedly embed schema.org Physician JSON-LD with consultationFee, clinicName and address (scraper-vendor claim, unverified) — [Apify Practo scraper](https://apify.com/crawlergang/practo-scraper.md). A user complaint says the app-listed fee differed from the charged fee — [Trustpilot](https://ca.trustpilot.com/review/practo.com)
- 1mg doctor pages show clinic timings as weekday blocks next to the fee — [1mg](https://www.1mg.com/doctors/dr-hima-bindu-obstetrics-and-gynaecology-in-delhi/DR-19l36)

### Inferences
- For a hospital, crawl the brand domain plus its booking and app domains, and record the price as (amount, city or branch, member vs non-member, as-of date).
- Exclude URLs that contain `old`, `oldd`, `copy` or `test`, and deduplicate CDN mirrors.
- For small clinics, the facts usually exist only on a marketplace listing or Google Business Profile. Not verified here.

### Gaps
- Fortis and small-clinic sites were not inspected. No primary evidence was found on OPD timing formats or on booking-widget iframes.

## Banks and insurers

### Takeaway
Charges and rates are published as date-stamped PDF notices ("w.e.f." dates) in a single uploads folder, with years of superseded versions still live. Indian banks also changed domains (to .bank.in) during 2025–26, so old and new hosts coexist.

### Cited Findings
- The RBI circular of 22 Apr 2025 required banks to migrate to `.bank.in` by 31 Oct 2025, with IDRBT as the registrar — [Business Standard](https://www.business-standard.com/amp/finance/news/rbi-asks-banks-to-complete-migration-to-bank-in-domain-by-october-31-2025-125042201515_1.html). Over 400 banks had migrated, some after the deadline — [The Paypers](https://thepaypers.com/fraud-and-fincrime/news/over-400-indian-banks-migrate-to-bankin-domain)
- SBI documents now resolve on `sbi.bank.in`, `sbi.co.in` and `bank.sbi`, all using the Liferay-style path `/documents/16012/<folder>/<name>.pdf` — [ATM charges notice, w.e.f. 1 Dec 2025](https://sbi.bank.in/documents/16012/22770835/NOTICE%2B%2BREVISION%2BIN%2BATM%2B%2BADWM%2BTRANSACTION%2BSERVICE%2BCHARGES.pdf); [Forex charges, w.e.f. 01.10.2026](https://sbi.bank.in/documents/16012/22770835/01102026_FOREIGN+EXCHANGFE+TRANSACTION+RELATED+SERVICEW+CHARGES.pdf)
- Superseded schedules stay live and indexed: a 2019 list, a 2017 list and "Service_Charges_w.e.f+01.09.2017" — [2019 list](https://www.SBI.co.in/webfiles/uploads/index/30082019-UPDATED_LIST_OF_SERVICE_CHARGES.pdf); [2017](https://sbi.bank.in/documents/16012/75035/Service_Charges_w.e.f+01.09.2017.pdf)
- File names encode the effective date as DDMMYYYY and contain typos ("EXCHANGFE", "SERVICEW") — same forex URL as above
- HTML pages carry "Last Updated On" stamps that may be stale (the announcements page showed 30-06-2025) — [SBI announcements](https://sbi.co.in/web/home/announcements)
- Bank of India serves localized charge pages at language paths (e.g. `/te/service-charges`) — [BOI Telugu](https://bankofindia.bank.in/te/service-charges)

### Inferences
- Parse the w.e.f. date from the PDF text or file name, keep only the latest version per charge category, and have the voice assistant state the effective date.
- Canonicalise the old domain, the .bank.in domain and any vanity domain to a single host.

### Gaps
- No primary evidence was gathered on WAF or bot blocking (Akamai or Cloudflare) at SBI or HDFC, on JS-rendered rate widgets, or on insurer sites. These need live testing.
