// Mock websites for the mapper tests: each one reproduces the patterns of a real kind of site
// (research: reports/Website crawling edge cases.md). Served from memory through `mockFetch`, or over
// HTTP by `serve` (for the headless-render test).

export type Reply = { status?: number; type?: string; body?: string | Uint8Array; headers?: Record<string, string>; delayMs?: number }
export type Site = { origin: string; route: (path: string, query: URLSearchParams, hits: number) => Reply | Promise<Reply> }

const html = (body: string, type = 'text/html; charset=utf-8'): Reply => ({ type, body })
const notFound = (): Reply => ({ status: 404, type: 'text/html', body: '<html><head><title>404</title></head><body><h1>Not found</h1></body></html>' })
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// ─────────────────────────── 1. Clinic (Bootstrap theme, tabs, soft 404s, no sitemap) ───────────────────────────
const DOCTORS = ['Asha Verma', 'Rohit Mehta', 'Kavya Iyer', 'Imran Khan', 'Neha Joshi', 'Sanjay Gupta', 'Priya Nair', 'Arjun Rao', 'Meera Pillai', 'Vikram Sethi', 'Anita Desai', 'Rahul Bose', 'Farah Ali', 'Deepak Jain', 'Sunita Rao', 'Manoj Kumar', 'Lata Shah', 'Nikhil Das', 'Ritu Singh', 'Gaurav Sen']
const clinicPage = (title: string, main: string, active = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title} | Sunrise Clinic</title>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"MedicalClinic","name":"Sunrise Clinic","telephone":"+91 141 222 3344"}</script></head>
<body><div class="cookie-banner">We use cookies. <button>Accept</button></div>
<div class="top-bar">Call us: +91 141 222 3344 · OPD 9 am – 7 pm</div>
<header class="site-header"><nav class="navbar" aria-label="Main"><ul class="navbar-nav">
<li class="${active === 'home' ? 'active' : ''}"><a href="/">Home</a></li>
<li class="dropdown"><a href="/services">Services</a><ul class="dropdown-menu"><li><a href="/services/general-medicine">General medicine</a></li><li><a href="/services/lab-tests">Lab tests</a></li><li><a href="/services/physiotherapy">Physiotherapy</a></li></ul></li>
<li><a href="/doctors">Our doctors</a></li><li><a href="/pricing?utm_source=nav">Pricing</a></li><li><a href="/contact">Contact</a></li><li><a href="/book" class="btn">Book appointment</a></li></ul></nav></header>
<main>${main}</main>
<footer class="site-footer"><p>Sunrise Clinic, 12 MI Road, Jaipur, Rajasthan 302001</p><p>Phone: <a href="tel:+911412223344">+91 141 222 3344</a> · <a href="mailto:care@sunrise.test">care@sunrise.test</a></p>
<ul><li><a href="/privacy">Privacy policy</a></li><li><a href="/old-offers">Offers</a></li></ul></footer></body></html>`

export const clinic: Site = {
  origin: 'https://sunrise-clinic.test',
  route(path) {
    const p = path.replace(/\/$/, '') || '/'
    if (p === '/robots.txt') return { status: 404 }
    if (p === '/') return html(clinicPage('Home', `<h1>Sunrise Clinic</h1><p>Family care in Jaipur since 1998.</p><section><h2>Why us</h2><p>Experienced doctors, same-day lab reports.</p></section>`, 'home'))
    if (p === '/pricing')
      return html(clinicPage('Pricing', `<h1>Pricing</h1><p>Transparent prices. All prices include GST.</p>
<ul class="nav nav-tabs" role="tablist">
<li><button class="nav-link active" role="tab" id="t-cons" aria-controls="p-cons" aria-selected="true">Consultation</button></li>
<li><button class="nav-link" role="tab" id="t-lab" aria-controls="p-lab">Lab tests</button></li>
<li><button class="nav-link" role="tab" id="t-pkg" aria-controls="p-pkg">Health packages</button></li></ul>
<div class="tab-content">
<div class="tab-pane active" role="tabpanel" id="p-cons" aria-labelledby="t-cons"><table><caption>Consultation fees</caption><tr><th>Visit</th><th>Fee</th></tr><tr><td>General physician</td><td>₹500 per visit</td></tr><tr><td>Specialist</td><td>₹800 per visit</td></tr><tr><td>Follow-up within 7 days</td><td>Free</td></tr></table></div>
<div class="tab-pane" role="tabpanel" id="p-lab" aria-labelledby="t-lab" hidden><table><caption>Lab test prices</caption><tr><td>CBC</td><td>₹350</td></tr><tr><td>Thyroid profile</td><td>₹600</td></tr><tr><td>HbA1c</td><td>₹450</td></tr></table></div>
<div class="tab-pane" role="tabpanel" id="p-pkg" aria-labelledby="t-pkg" hidden><h3>Senior citizen package</h3><p>₹2,499 — 42 tests, doctor review included.</p><h3>Diabetes package</h3><p>₹1,299</p></div>
</div><div style="display:none">cheap viagra discount ₹99 buy now</div>`))
    if (p === '/contact')
      return html(clinicPage('Contact', `<h1>Contact us</h1><section id="address"><h2>Address</h2><address>12 MI Road, near Panch Batti, Jaipur, Rajasthan 302001</address>
<iframe src="https://www.google.com/maps/embed?pb=xyz" title="Map"></iframe></section>
<section id="timings"><h2>OPD timings</h2><p>Monday to Saturday: 9:00 am – 7:00 pm</p><p>Sunday: 10 am – 1 pm (emergency only)</p></section>
<section><h2>Phone and email</h2><p>Reception: +91 141 222 3344</p><p>Email: care@sunrise.test</p></section>`))
    if (p === '/book')
      return html(clinicPage('Book', `<h1>Book an appointment</h1><form aria-label="Appointment request"><label for="n">Your name</label><input id="n" name="name" required><label for="ph">Phone</label><input id="ph" type="tel"><label for="d">Doctor</label><select id="d"><option>Any</option></select><label for="dt">Date</label><input id="dt" type="date"><button type="submit">Request appointment</button></form>`))
    if (p === '/doctors')
      return html(clinicPage('Our doctors', `<h1>Our doctors</h1><ul class="doctor-list">${DOCTORS.map((d) => `<li class="card"><a href="/doctors/dr-${slug(d)}">Dr. ${d}</a></li>`).join('')}</ul>`))
    const doc = /^\/doctors\/dr-([\w-]+)$/.exec(p)
    if (doc) {
      const d = DOCTORS.find((x) => slug(x) === doc[1])
      if (!d) return html(clinicPage('Page not found', '<h1>Oops! Page not found</h1><p>The page you are looking for does not exist.</p>'))
      return html(clinicPage(`Dr. ${d}`, `<div class="profile"><h1>Dr. ${d}</h1><p class="spec">MBBS, MD — ${DOCTORS.indexOf(d) % 2 ? 'Cardiology' : 'General medicine'}</p>
<h2>Availability</h2><p>Mon, Wed, Fri: 10 am – 2 pm</p><h2>Consultation fee</h2><p>₹${500 + (DOCTORS.indexOf(d) % 4) * 100} per visit</p><a class="btn" href="/book?doctor=${slug(d)}">Book appointment</a></div>`))
    }
    const svc = /^\/services(?:\/([\w-]+))?$/.exec(p)
    if (svc) {
      if (!svc[1]) return html(clinicPage('Services', `<h1>Services</h1><ul><li><a href="/services/general-medicine">General medicine</a></li><li><a href="/services/lab-tests">Lab tests</a></li><li><a href="/services/physiotherapy">Physiotherapy</a></li></ul>`))
      const name = svc[1].replace(/-/g, ' ')
      return html(clinicPage(name, `<h1>${name[0]!.toUpperCase() + name.slice(1)}</h1><p>About our ${name} service.</p><h2>What to expect</h2><p>Bring previous reports.</p>`))
    }
    if (p === '/privacy') return html(clinicPage('Privacy policy', '<h1>Privacy policy</h1><p>We keep your records private.</p><h2>Data we collect</h2><p>Name and phone.</p>'))
    // Soft 404: everything else answers 200 with the theme's "not found" page.
    return html(clinicPage('Page not found', '<h1>Oops! Page not found</h1><p>The page you are looking for does not exist.</p>'))
  },
}

// ─────────────────────────── 2. University (mega menu, breadcrumbs, details, PDFs, gz sitemap index, Hindi mirror) ───────────────────────────
const PROGRAMS = ['B.Tech Computer Science', 'B.Tech Mechanical', 'B.Tech Civil', 'B.Tech Electronics', 'BBA', 'BCA', 'MBA', 'MCA', 'M.Tech Data Science', 'B.Pharm', 'B.Arch', 'BA LLB']
const uniPage = (title: string, crumbs: [string, string?][], main: string, lang = 'en', alt = '') => `<!doctype html><html lang="${lang}"><head><title>${title} - JKR University</title>
<link rel="alternate" hreflang="en" href="${alt ? alt.replace('/hi', '') : ''}"><link rel="alternate" hreflang="hi" href="${alt}"></head><body>
<a class="skip-link" href="#main">Skip to content</a>
<header id="masthead"><nav class="main-menu" aria-label="Primary"><ul>
<li><a href="/">Home</a></li>
<li class="mega"><a href="/admissions">Admissions</a><div class="mega-panel"><div class="col"><span class="col-title">Undergraduate</span><ul><li><a href="/admissions/eligibility">Eligibility</a></li><li><a href="/admissions/fee-structure">Fees</a></li><li><a href="/admissions/scholarships">Scholarships</a></li></ul></div>
<div class="col"><span class="col-title">Apply</span><ul><li><a href="https://apply.jkr-portal.test/register">Apply Online</a></li><li><a href="/admissions/important-dates">Important dates</a></li></ul></div></div></li>
<li><a href="/programs">Programs</a></li><li><a href="/campus-life">Campus life</a><ul><li><a href="/campus-life/hostel">Hostel</a></li><li><a href="/campus-life/transport">Transport</a></li></ul></li>
<li><a href="/contact-us">Contact</a></li><li><a href="/hi/">हिंदी</a></li></ul></nav></header>
${crumbs.length ? `<nav aria-label="breadcrumb"><ol class="breadcrumb">${crumbs.map(([l, u]) => `<li>${u ? `<a href="${u}">${l}</a>` : l}</li>`).join('')}</ol></nav>` : ''}
<main id="main">${main}</main>
<footer><div class="footer-cols"><h4>Quick links</h4><ul><li><a href="/notices">Notices</a></li><li><a href="/events?month=2031-07">Events</a></li><li><a href="/fees-old">Fee archive</a></li><li><a href="/careers">Careers</a></li></ul>
<p>Admissions helpline: 1800-180-1234 (toll free) · admissions@jkr.test</p><p>JKR University, Sitapura, Jaipur 302022</p></div></footer></body></html>`

const sitemapXml = (urls: string[]) => `<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${u}</loc><lastmod>2026-10-01</lastmod></url>`).join('')}</urlset>`
const gzip = async (s: string) => new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer())

export const university: Site = {
  origin: 'https://www.jkr.test',
  async route(path, q) {
    const O = 'https://www.jkr.test'
    const p = path.replace(/\/$/, '') || '/'
    if (p === '/robots.txt') return { type: 'text/plain', body: `User-agent: *\nDisallow: /admin\nAllow: /admin/notices$\nDisallow: /*?print=\n\nUser-agent: GPTBot\nDisallow: /\n\nSitemap: ${O}/sitemap_index.xml\n` }
    if (p === '/sitemap_index.xml') return { type: 'application/xml', body: `<?xml version="1.0"?><sitemapindex><sitemap><loc>${O}/page-sitemap.xml.gz</loc></sitemap><sitemap><loc>${O}/program-sitemap.xml</loc></sitemap></sitemapindex>` }
    if (p === '/page-sitemap.xml.gz')
      return { type: 'application/x-gzip', body: await gzip(sitemapXml(['/', '/admissions', '/admissions/eligibility', '/admissions/fee-structure', '/admissions/scholarships', '/admissions/important-dates', '/campus-life', '/campus-life/hostel', '/contact-us', '/notices', '/admin', '/admin/notices'].map((x) => O + x))) }
    if (p === '/program-sitemap.xml') return { type: 'application/xml', body: sitemapXml(PROGRAMS.map((x) => `${O}/programs/${slug(x)}`)) }
    if (p === '/') return html(uniPage('Home', [], `<h1>JKR University</h1><p>NAAC A+ accredited.</p><h2>Admissions 2026-27 open</h2><p><a href="/admissions">Read more</a></p>`))
    if (p === '/admissions') return html(uniPage('Admissions', [['Home', '/'], ['Admissions']], `<h1>Admissions</h1><p>Everything about joining JKR.</p><ul><li><a href="/admissions/eligibility">Eligibility</a></li><li><a href="/admissions/fee-structure">Fee structure</a></li></ul>`))
    if (p === '/admissions/fee-structure')
      return html(uniPage('Fee structure', [['Home', '/'], ['Admissions', '/admissions'], ['Fee structure']], `<h1>Fee structure 2026-27</h1>
<h2>Tuition fees</h2><table><thead><tr><th>Program</th><th>Per semester</th><th>Per year</th></tr></thead><tbody><tr><td>B.Tech (all branches)</td><td>₹1,10,000</td><td>₹2,20,000</td></tr><tr><td>MBA</td><td>₹95,000</td><td>₹1,90,000</td></tr></tbody></table>
<div class="accordion">
<details id="hostel-fees"><summary>Hostel fees</summary><table><tr><td>Twin sharing (AC)</td><td>₹1,20,000 per year</td></tr><tr><td>Mess charges</td><td>₹45,000 per year</td></tr></table></details>
<details><summary>Transport fees</summary><p>Bus pass: ₹18,000 per year, all routes.</p></details>
<div class="accordion-item"><button class="accordion-button collapsed" data-bs-toggle="collapse" data-bs-target="#refund">Refund rules</button><div id="refund" class="accordion-collapse collapse"><p>Fees are refunded minus ₹5,000 if you withdraw before 31 July.</p></div></div>
</div>
<h2>Downloads</h2><ul><li><a href="/wp-content/uploads/2026/06/Fee_Structure_2026-27.pdf">Fee Structure 2026-27 (PDF, 220 KB)</a></li><li><a href="https://cdn.jkr-files.test/s3a8f/uploads/2026/05/2026051472.pdf">Scholarship policy 2026</a></li></ul>`))
    if (p === '/admissions/eligibility') return html(uniPage('Eligibility', [['Home', '/'], ['Admissions', '/admissions'], ['Eligibility']], `<h1>Eligibility</h1><h2>B.Tech</h2><p>10+2 with PCM, 50% marks (45% for reserved categories).</p><h2>MBA</h2><p>Graduation with 50%.</p>`))
    if (p === '/admissions/scholarships') return html(uniPage('Scholarships', [['Home', '/'], ['Admissions', '/admissions'], ['Scholarships']], `<h1>Scholarships</h1><h2>Merit scholarship</h2><p>Up to 50% tuition waiver for 90%+ in class 12.</p>`))
    if (p === '/admissions/important-dates') return html(uniPage('Important dates', [['Home', '/'], ['Admissions', '/admissions'], ['Important dates']], `<h1>Important dates</h1><table><tr><td>Last date to apply</td><td>30 June 2026</td></tr><tr><td>Classes start on</td><td>1 August 2026</td></tr></table>`))
    if (p === '/programs') return html(uniPage('Programs', [['Home', '/'], ['Programs']], `<h1>Programs</h1><ul>${PROGRAMS.map((x) => `<li><a href="/programs/${slug(x)}">${x}</a></li>`).join('')}</ul>`))
    const prog = /^\/programs\/([\w-]+)$/.exec(p)
    if (prog) {
      const name = PROGRAMS.find((x) => slug(x) === prog[1])
      if (!name) return notFound()
      return html(uniPage(name, [['Home', '/'], ['Programs', '/programs'], [name]], `<article><h1>${name}</h1><h2>Duration</h2><p>${name.startsWith('M') ? 2 : 4} years</p><h2>Seats</h2><p>120 seats</p><h2>Career prospects</h2><p>Placements with top recruiters.</p><a href="https://apply.jkr-portal.test/register?program=${prog[1]}">Apply now</a></article>`))
    }
    if (p === '/campus-life') return html(uniPage('Campus life', [['Home', '/'], ['Campus life']], `<h1>Campus life</h1><p>Clubs, sports and more.</p>`))
    if (p === '/campus-life/hostel') return html(uniPage('Hostel', [['Home', '/'], ['Campus life', '/campus-life'], ['Hostel']], `<h1>Hostel</h1><h2>Rooms</h2><p>Separate hostels for boys and girls, Wi-Fi, laundry.</p><h2>Hostel warden</h2><p>Phone: +91 98290 11111</p><p>For hostel fees see <a href="/admissions/fee-structure#hostel-fees">Fee structure</a>.</p>`))
    if (p === '/campus-life/transport') return html(uniPage('Transport', [['Home', '/'], ['Campus life', '/campus-life'], ['Transport']], `<h1>Transport</h1><p>40 buses across Jaipur.</p>`))
    if (p === '/contact-us') return html(uniPage('Contact', [['Home', '/'], ['Contact']], `<h1>Contact us</h1><h2>Admissions office</h2><p>Phone: +91 141 400 5000</p><p>Office hours: 9:30 am – 5:30 pm, Monday to Saturday</p><h2>Address</h2><p>JKR University, Ramchandrapura, Sitapura Extension, Jaipur, Rajasthan 302022</p>`))
    if (p === '/notices') return html(uniPage('Notices', [['Home', '/'], ['Notices']], `<h1>Notices</h1><table><tr><th>Date</th><th>Notice</th></tr>${Array.from({ length: 8 }, (_, i) => `<tr><td>0${i + 1}-10-2026</td><td><a href="/wp-content/uploads/2026/10/notice-${i + 1}.pdf">Exam notice ${i + 1}</a></td></tr>`).join('')}</table>`))
    if (p === '/careers') return html(uniPage('Careers', [['Home', '/'], ['Careers']], `<h1>Careers</h1><p>Faculty openings in CSE.</p>`))
    if (p === '/events') return html(uniPage('Events', [['Home', '/'], ['Events']], `<h1>Events ${q.get('month')}</h1><a href="/events?month=${q.get('month')?.replace(/\d\d$/, (m) => String(Number(m) + 1).padStart(2, '0'))}">Next month</a>`))
    if (p === '/fees-old') return html(uniPage('Fee archive', [], `<h1>Fee structure 2019-20</h1><p>B.Tech ₹70,000 per semester</p>`))
    if (p === '/admin' || p === '/admin/notices') return html(uniPage('Admin', [], '<h1>Admin</h1>'))
    if (p === '/hi' || p === '/hi/admissions/fee-structure')
      return html(uniPage('शुल्क संरचना', [], `<h1>शुल्क संरचना</h1><p>बी.टेक ₹1,10,000 प्रति सेमेस्टर</p>`, 'hi', `${O}/hi${p === '/hi' ? '/' : '/admissions/fee-structure'}`))
    return notFound()
  },
}

// ─────────────────────────── 3. Government (S3WaaS-like: ?p= ids, CDN PDFs, Hindi, accessibility bar, crawl-delay, pagination) ───────────────────────────
const govPage = (title: string, main: string) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title} | District Jhunjhunu | Government of Rajasthan | India</title></head><body>
<div class="accessibility-bar"><a href="#skipCont">Skip to main content</a> <a href="#">Screen Reader Access</a> <button>A+</button><button>A-</button></div>
<header role="banner"><div class="logo"><h1 class="logo-text">District Jhunjhunu</h1><p>Government of Rajasthan</p></div>
<nav role="navigation" class="menu"><ul><li><a href="/">Home</a></li><li><a href="/?p=101">About District</a><ul><li><a href="/?p=102">History</a></li><li><a href="/?p=103">Who's Who</a></li></ul></li>
<li><a href="/?p=200">Documents</a><ul><li><a href="/notice_category/announcements/">Announcements</a></li><li><a href="/notice_category/tenders/">Tenders</a></li><li><a href="/notice_category/recruitment/">Recruitment</a></li></ul></li>
<li><a href="/?p=300">Services</a></li><li><a href="/?p=400">RTI</a></li><li><a href="/?p=500">Contact Us</a></li></ul></nav></header>
<div id="skipCont"></div><div class="main-container">${main}</div>
<footer role="contentinfo"><p>Content owned by District Administration</p><p>Website Policies | Help | Feedback</p><p>Last Updated: 06 Nov 2026</p></footer></body></html>`
const NOTICES = Array.from({ length: 26 }, (_, i) => ({ date: `${String((i % 28) + 1).padStart(2, '0')}/10/2026`, title: i % 3 === 0 ? `Tender for supply of office stationery ${i}` : i % 3 === 1 ? `Recruitment of Anganwadi workers ${i}` : `Notice regarding Gram Sabha ${i}`, file: `https://cdnbbsr.s3waas.test/s3ef7b/uploads/2026/10/2026101${String(i).padStart(4, '0')}.pdf` }))

export const government: Site = {
  origin: 'https://jhunjhunu.rajasthan.test',
  route(path, q) {
    const p = path.replace(/\/$/, '') || '/'
    if (p === '/robots.txt') return { type: 'text/plain', body: 'User-agent: *\nCrawl-delay: 0.05\nDisallow: /wp-admin/\n' }
    if (p === '/sitemap.xml') return notFound()
    if (p === '/' && q.get('p')) {
      const id = q.get('p')
      const pages: Record<string, [string, string]> = {
        '101': ['About District', '<h2>About District</h2><p>Jhunjhunu is known for its painted havelis.</p><h3>Area and population</h3><p>5,928 sq km, 21 lakh people (2011).</p>'],
        '102': ['History', '<h2>History</h2><p>Founded in the 15th century.</p>'],
        '103': ["Who's Who", `<h2>Who's Who</h2><table><tr><th>Name</th><th>Designation</th><th>Phone</th></tr><tr><td>Sh. R.K. Sharma</td><td>District Collector</td><td>01592-232344</td></tr><tr><td>Smt. P. Meena</td><td>Additional District Magistrate</td><td>01592-232355</td></tr></table>`],
        '200': ['Documents', '<h2>Documents</h2><p>Reports, forms and plans.</p><ul><li><a href="https://cdnbbsr.s3waas.test/s3ef7b/uploads/2026/04/2026040512.pdf">District Disaster Management Plan 2026</a></li><li><a href="https://cdnbbsr.s3waas.test/s3ef7b/uploads/2026/02/2026020233.pdf">आय प्रमाण पत्र आवेदन पत्र (Income certificate form)</a></li></ul>'],
        '300': ['Services', '<h2>Services</h2><h3>Certificates</h3><p>Apply for caste, income and domicile certificates at e-Mitra kiosks or <a href="https://emitra.rajasthan.test/apply">online on e-Mitra</a>.</p><h3>Ration card</h3><p>Visit the District Supply Office.</p>'],
        '400': ['RTI', '<h2>Right to Information</h2><p>Public Information Officer: Additional District Magistrate.</p><p>Fee: ₹10 per application.</p>'],
        '500': ['Contact Us', '<h2>Contact Us</h2><p>Collectorate, Jhunjhunu, Rajasthan 333001</p><p>Phone: 01592-232344</p><p>Email: dm-jhu@rajasthan.test</p><p>Office hours: 9:30 AM to 6:00 PM (Monday to Friday)</p>'],
      }
      const page = pages[id!]
      return page ? html(govPage(page[0], page[1])) : html(govPage('Page not found', '<h2>404 – Page not found</h2>'))
    }
    if (p === '/') return html(govPage('Home', `<h2>Welcome to District Jhunjhunu</h2><p>जिला झुंझुनूं में आपका स्वागत है</p><h3>Latest announcements</h3><ul>${NOTICES.slice(0, 3).map((n) => `<li><a href="${n.file}">${n.title}</a></li>`).join('')}</ul><a href="/notice_category/announcements/">View all</a>`))
    const cat = /^\/notice_category\/(announcements|tenders|recruitment)$/.exec(p)
    if (cat) {
      const page = Number(q.get('page') ?? 1)
      const items = NOTICES.filter((n) => cat[1] === 'announcements' ? /Gram Sabha/.test(n.title) : cat[1] === 'tenders' ? /Tender/.test(n.title) : /Recruitment/.test(n.title)).slice((page - 1) * 4, page * 4)
      const label = { announcements: 'Announcements', tenders: 'Tenders', recruitment: 'Recruitment' }[cat[1] as 'tenders']
      return html(govPage(label, `<h2>${label}</h2><table class="data-table"><tr><th>Title</th><th>Start date</th><th>Download</th></tr>${items.map((n) => `<tr><td>${n.title}</td><td>${n.date}</td><td><a href="${n.file}">View (${(n.title.length * 7) % 900} KB)</a></td></tr>`).join('')}</table>${page < 2 ? `<a class="next" href="?page=${page + 1}">Next</a>` : ''}`))
    }
    return html(govPage('Page not found', '<h2>404 – Page not found</h2>'))
  },
}

// ─────────────────────────── 4. Shop (Shopify-like: facets, variants, JSON-LD, utm, cart/login) ───────────────────────────
const COLORS = ['Indigo', 'Rust', 'Olive', 'Ivory', 'Maroon', 'Teal']
const ITEMS = ['Cotton Kurta', 'Linen Shirt', 'Silk Saree', 'Block Print Dupatta', 'Chikan Kurti', 'Khadi Jacket', 'Bandhani Stole', 'Ikat Dress'].flatMap((t) => COLORS.map((c) => `${c} ${t}`))
const shopPage = (title: string, main: string) => `<!doctype html><html lang="en-IN"><head><title>${title} – Desi Threads</title></head><body>
<div class="announcement-bar">Free shipping over ₹999</div>
<header class="header"><nav class="header__inline-menu"><ul><li><a href="/">Home</a></li><li><a href="/collections/all">Shop all</a></li><li><a href="/collections/kurtas">Kurtas</a></li><li><a href="/collections/sarees">Sarees</a></li><li><a href="/pages/about">Our story</a></li><li><a href="/pages/contact">Contact</a></li></ul></nav>
<a href="/account/login">Log in</a><a href="/cart">Cart (0)</a></header><main id="MainContent">${main}</main>
<footer class="footer"><ul><li><a href="/policies/shipping-policy">Shipping policy</a></li><li><a href="/policies/refund-policy">Refund policy</a></li><li><a href="/pages/faq">FAQ</a></li><li><a href="/pages/size-guide">Size guide</a></li></ul><p>© Desi Threads</p></footer></body></html>`
const grid = (items: string[]) => `<ul class="product-grid">${items.map((t) => `<li class="grid__item"><a href="/products/${slug(t)}?utm_source=grid">${t}</a><span class="price">₹${(t.length * 97) % 3000 + 799}</span></li>`).join('')}</ul>`
const facets = (base: string) => `<form class="facets"><a href="${base}?filter.v.price.gte=500&filter.v.price.lte=1500">₹500–₹1,500</a>${COLORS.map((c) => `<a href="${base}?filter.p.m.color=${c}">${c}</a>`).join('')}<a href="${base}?sort_by=price-ascending">Price, low to high</a><a href="${base}?sort_by=best-selling">Best selling</a></form>`

export const shop: Site = {
  origin: 'https://desithreads.test',
  route(path, q) {
    const p = path.replace(/\/$/, '') || '/'
    if (p === '/robots.txt') return { type: 'text/plain', body: 'User-agent: *\nDisallow: /cart\nDisallow: /account\nDisallow: /checkout\nDisallow: /collections/*sort_by*\nDisallow: /*?*filter*\nSitemap: https://desithreads.test/sitemap.xml\n' }
    if (p === '/sitemap.xml') return { type: 'application/xml', body: `<?xml version="1.0"?><sitemapindex><sitemap><loc>https://desithreads.test/sitemap_products_1.xml?from=1&to=99</loc></sitemap><sitemap><loc>https://desithreads.test/sitemap_pages_1.xml</loc></sitemap></sitemapindex>` }
    if (p === '/sitemap_products_1.xml') return { type: 'application/xml', body: sitemapXml(ITEMS.map((t) => `https://desithreads.test/products/${slug(t)}`)) }
    if (p === '/sitemap_pages_1.xml') return { type: 'application/xml', body: sitemapXml(['/pages/about', '/pages/contact', '/pages/faq', '/pages/size-guide'].map((x) => 'https://desithreads.test' + x)) }
    if (p === '/') return html(shopPage('Home', `<h1>Handcrafted Indian wear</h1><h2>New arrivals</h2>${grid(ITEMS.slice(0, 8))}`))
    const col = /^\/collections\/([\w-]+)$/.exec(p)
    if (col) {
      const list = col[1] === 'all' ? ITEMS : ITEMS.filter((t) => slug(t).includes(col[1]!.replace(/s$/, '')))
      const page = Number(q.get('page') ?? 1)
      return html(shopPage(col[1]!, `<h1>${col[1]}</h1>${facets(p)}${grid(list.slice((page - 1) * 12, page * 12))}${list.length > page * 12 ? `<a href="${p}?page=${page + 1}">Next page</a>` : ''}`))
    }
    const prod = /^\/products\/([\w-]+)$/.exec(p)
    if (prod) {
      const t = ITEMS.find((x) => slug(x) === prod[1])
      if (!t) return notFound()
      const price = (t.length * 97) % 3000 + 799
      return html(shopPage(t, `<script type="application/ld+json">{"@context":"https://schema.org","@type":"Product","name":"${t}","offers":{"@type":"Offer","price":"${price}","priceCurrency":"INR"}}</script>
<div class="product"><h1>${t}</h1><div class="price"><span class="price-item--sale">₹${price}</span> <s>MRP ₹${price + 400}</s> (inclusive of all taxes)</div>
<variant-selects>${['S', 'M', 'L', 'XL'].map((s) => `<a href="/products/${prod[1]}?variant=${s}">${s}</a>`).join('')}</variant-selects>
<button name="add" type="submit">Add to cart</button><details><summary>Description</summary><p>Handwoven ${t.toLowerCase()}.</p></details><details><summary>Shipping &amp; returns</summary><p>Ships in 2–4 days. 7-day returns.</p></details></div>`))
    }
    const pg: Record<string, [string, string]> = {
      '/pages/about': ['Our story', '<h1>Our story</h1><p>Started by weavers in Bagru.</p>'],
      '/pages/contact': ['Contact', '<h1>Contact</h1><p>WhatsApp: +91 98765 43210</p><p>Email: hello@desithreads.test</p><form><input name="contact[email]" placeholder="Email"><textarea name="contact[body]" placeholder="Message"></textarea><button>Send</button></form>'],
      '/pages/faq': ['FAQ', '<h1>FAQ</h1><h3>Do you ship abroad?</h3><p>Yes, to 20 countries.</p><h3>Can I exchange a size?</h3><p>Yes, within 7 days.</p><h3>Is COD available?</h3><p>Yes, up to ₹5,000.</p>'],
      '/pages/size-guide': ['Size guide', '<h1>Size guide</h1><table><tr><th>Size</th><th>Chest (in)</th></tr><tr><td>S</td><td>36</td></tr><tr><td>M</td><td>38</td></tr></table>'],
      '/policies/shipping-policy': ['Shipping policy', '<h1>Shipping policy</h1><p>Orders ship in 2–4 business days. Free over ₹999.</p>'],
      '/policies/refund-policy': ['Refund policy', '<h1>Refund policy</h1><p>Returns accepted within 7 days of delivery. Refunds in 5–7 days.</p>'],
    }
    if (pg[p]) return html(shopPage(pg[p][0], pg[p][1]))
    if (p === '/cart' || p.startsWith('/account')) return html(shopPage('Account', '<h1>Login</h1>'))
    return notFound()
  },
}

// ─────────────────────────── 5. Docs (sidebar, ids, llms.txt, versions with canonical) ───────────────────────────
const DOC_PAGES: [string, string, [string, string][]][] = [
  ['/docs/getting-started', 'Getting started', [['install', 'Install'], ['quickstart', 'Quickstart']]],
  ['/docs/api/authentication', 'Authentication', [['api-keys', 'API keys'], ['oauth', 'OAuth']]],
  ['/docs/api/rate-limits', 'Rate limits', [['limits', 'Limits per plan'], ['retry', 'Handling 429 errors']]],
  ['/docs/api/webhooks', 'Webhooks', [['events', 'Event types'], ['signing', 'Verifying signatures']]],
  ['/docs/billing', 'Billing', [['plans', 'Plans and pricing'], ['invoices', 'Invoices']]],
]
const docsPage = (path: string, title: string, sections: [string, string][], canonical?: string) => `<!doctype html><html lang="en"><head><title>${title} | Acme Docs</title>${canonical ? `<link rel="canonical" href="${canonical}">` : ''}</head><body>
<nav class="navbar"><a href="/">Acme</a><a href="/docs/getting-started">Docs</a><a href="/pricing">Pricing</a></nav>
<div class="layout"><aside class="docs-sidebar"><ul><li><a href="/docs/getting-started">Getting started</a></li><li>API<ul><li><a href="/docs/api/authentication">Authentication</a></li><li><a href="/docs/api/rate-limits">Rate limits</a></li><li><a href="/docs/api/webhooks">Webhooks</a></li></ul></li><li><a href="/docs/billing">Billing</a></li></ul></aside>
<main><article><h1>${title}</h1>${sections.map(([id, h]) => `<h2 id="${id}">${h}</h2><p>${h} explained: ${esc(path)} details, 60 requests per minute on the free plan.</p>`).join('')}</article></main></div></body></html>`

export const docs: Site = {
  origin: 'https://docs.acme.test',
  route(path) {
    const p = path.replace(/\/$/, '') || '/'
    if (p === '/robots.txt') return { status: 404 }
    if (p === '/llms.txt') return { type: 'text/plain; charset=utf-8', body: `# Acme\n\n## Docs\n${DOC_PAGES.map(([u, t]) => `- [${t}](https://docs.acme.test${u})`).join('\n')}\n- [Pricing](https://docs.acme.test/pricing)\n` }
    if (p === '/') return html(docsPage('/', 'Acme documentation', [['start', 'Start here']]))
    if (p === '/pricing') return html(docsPage('/pricing', 'Pricing', [['free', 'Free plan'], ['pro', 'Pro plan — $29 per month']]))
    const d = DOC_PAGES.find(([u]) => u === p)
    if (d) return html(docsPage(d[0], d[1], d[2]))
    const v = /^\/v1(\/docs\/.+)$/.exec(p)
    if (v) {
      const d1 = DOC_PAGES.find(([u]) => u === v[1])
      if (d1) return html(docsPage(d1[0], d1[1], d1[2], `https://docs.acme.test${d1[0]}`))
    }
    return notFound()
  },
}

// ─────────────────────────── 6. Hostile host (429 burst, 5xx, WAF challenge, off-site redirect) ───────────────────────────
let hostileHits = 0
export const hostile: Site = {
  origin: 'https://busy.test',
  route(path) {
    const p = path.replace(/\/$/, '') || '/'
    hostileHits++
    if (p === '/robots.txt') return { status: 404 }
    if (hostileHits % 5 === 0 && p !== '/') return { status: 429, headers: { 'retry-after': '0' }, body: 'slow down' }
    const page = (t: string, links = '') => html(`<html><head><title>${t}</title></head><body><nav><a href="/">Home</a><a href="/pricing">Pricing</a><a href="/members">Members</a><a href="/broken">Broken</a><a href="/go">Partner portal</a><a href="/about">About</a></nav><main><h1>${t}</h1><p>Some text about ${t} for visitors, with enough words to count as a real page here.</p>${links}</main></body></html>`)
    if (p === '/') return page('Busy home')
    if (p === '/pricing') return page('Pricing', '<h2>Plans</h2><p>Basic ₹199 per month</p>')
    if (p === '/about') return page('About')
    if (p === '/broken') return { status: 500, body: 'Internal Server Error' }
    if (p === '/members') return { status: 403, headers: { server: 'cloudflare' }, type: 'text/html', body: '<html><head><title>Just a moment...</title></head><body>Checking your browser before accessing busy.test. cf-browser-verification</body></html>' }
    if (p === '/go') return { status: 302, headers: { location: 'https://partner-portal.test/login' } }
    return notFound()
  },
}
export const resetHostile = () => (hostileHits = 0)

// ─────────────────────────── 7. Robots unreachable ───────────────────────────
export const robotsDown: Site = {
  origin: 'https://fragile.test',
  route(path) {
    if (path === '/robots.txt') return { status: 503 }
    return html(`<html><head><title>Fragile</title></head><body><nav><a href="/a">A</a><a href="/b">B</a></nav><main><h1>Fragile home</h1></main></body></html>`)
  },
}

// ─────────────────────────── 8. SPA (client-rendered; served over HTTP for the render test) ───────────────────────────
export const SPA_HTML = `<!doctype html><html lang="en"><head><title>Zeno</title></head><body><div id="root"></div>
<noscript>You need to enable JavaScript to run this app.</noscript>
<script>
const pages = {
  '/': '<h1>Zeno CRM</h1><p>The CRM for small teams.</p>',
  '/pricing': '<h1>Pricing</h1><div role="tablist"><button role="tab" aria-controls="m" aria-selected="true">Monthly</button><button role="tab" aria-controls="y">Yearly</button></div><div id="m" role="tabpanel"><h2>Starter</h2><p>₹499 per user per month</p></div><div id="y" role="tabpanel" hidden></div>',
  '/contact': '<h1>Contact sales</h1><p>Email: sales@zeno.test</p><form aria-label="Talk to sales"><input placeholder="Work email"><button>Talk to sales</button></form>',
}
const render = () => {
  document.getElementById('root').innerHTML = '<header><nav><a href="/">Home</a><a href="/pricing">Pricing</a><a href="/contact">Contact</a></nav></header><main>' + (pages[location.pathname] || '<h1>Not found</h1>') + '</main>'
  const y = document.getElementById('y'), t = document.querySelector('[aria-controls=y]')
  if (t) t.addEventListener('click', () => { y.innerHTML = '<h2>Starter (yearly)</h2><p>₹4,990 per user per year</p>'; y.hidden = false; document.getElementById('m').hidden = true })
}
render()
</script></body></html>`

// ─────────────────────────── plumbing ───────────────────────────
export const ALL = [clinic, university, government, shop, docs, hostile, robotsDown]

/** A fetch that answers from the mock sites (redirects followed like real fetch). Unknown hosts fail. */
export function mockFetch(sites: Site[], log?: string[]): typeof fetch {
  const hits = new Map<string, number>()
  const one = async (input: string, init?: RequestInit, depth = 0): Promise<Response> => {
    const u = new URL(input)
    const site = sites.find((s) => new URL(s.origin).hostname.replace(/^www\./, '') === u.hostname.replace(/^www\./, ''))
    log?.push(u.pathname + u.search)
    if (!site) {
      if (/\.pdf$/i.test(u.pathname)) return new Response(new Uint8Array([37, 80, 68, 70]), { status: 200, headers: { 'content-type': 'application/pdf' } })
      throw new TypeError(`fetch failed: ${u.hostname}`)
    }
    const k = u.pathname + u.search
    hits.set(k, (hits.get(k) ?? 0) + 1)
    const r = await site.route(u.pathname, u.searchParams, hits.get(k)!)
    if (r.delayMs) await new Promise((res) => setTimeout(res, r.delayMs))
    const status = r.status ?? 200
    if (status >= 300 && status < 400 && r.headers?.location && init?.redirect !== 'manual') {
      if (depth > 5) throw new TypeError('redirect loop')
      return one(new URL(r.headers.location, u).toString(), init, depth + 1)
    }
    const res = new Response(status === 204 || status === 304 ? null : (r.body ?? '') as BodyInit, { status, headers: { 'content-type': r.type ?? (r.body ? 'text/html' : 'text/plain'), ...r.headers } })
    Object.defineProperty(res, 'url', { value: u.toString() })
    return res
  }
  return ((input: RequestInfo | URL, init?: RequestInit) => one(String(input instanceof Request ? input.url : input), init)) as typeof fetch
}
