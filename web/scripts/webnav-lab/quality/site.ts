// A test university site (fixture HTML), served by Playwright routes: no dev server. Realistic on purpose:
// header menu, a fee page with tabs and an accordion, a hostel page, eligibility, scholarships, placements,
// a 5-field enquiry form, and an apply page that needs an OTP.

export const ORIGIN = 'https://jkr-university.test'

const nav = `<header><a href="/" class="logo">JKR University</a><nav aria-label="Main"><ul>
<li><a href="/">Home</a></li><li><a href="/admissions">Admissions</a></li><li><a href="/fees">Fee structure</a></li>
<li><a href="/hostel">Hostel</a></li><li><a href="/scholarships">Scholarships</a></li><li><a href="/placements">Placements</a></li>
<li><a href="/enquire">Enquire now</a></li><li><a href="/apply">Apply online</a></li></ul></nav></header>`
const foot = `<footer><p>JKR University, Sitapura, Jaipur 302022 · Admissions helpline shown on the Contact page</p><a href="/contact">Contact</a></footer>`
const page = (title: string, body: string, lang = 'en') =>
  `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${title} | JKR University</title><meta name="description" content="JKR University, Jaipur: B.Tech, BBA, MBA admissions 2026-27"></head><body>${nav}<main>${body}</main>${foot}
<script>
document.querySelectorAll('[role=tab]').forEach(t=>t.addEventListener('click',()=>{document.querySelectorAll('[role=tab]').forEach(x=>x.setAttribute('aria-selected','false'));t.setAttribute('aria-selected','true');document.querySelectorAll('[role=tabpanel]').forEach(p=>p.hidden=p.id!==t.getAttribute('aria-controls'))}));
const f=document.querySelector('form#enquiry');if(f)f.addEventListener('submit',e=>{e.preventDefault();const d=new FormData(f);f.insertAdjacentHTML('beforebegin','<div role="status" class="ok"><h2>Enquiry received</h2><p>Thank you '+(d.get('name')||'')+'. A counsellor will call you on '+(d.get('phone')||'')+'.</p></div>')});
const o=document.querySelector('form#otp');if(o)o.addEventListener('submit',e=>{e.preventDefault();o.insertAdjacentHTML('afterend','<p role="status">OTP sent to your mobile.</p>')});
</script></body></html>`

export const PAGES: Record<string, string> = {
  '/': page('Home', `<h1>JKR University, Jaipur</h1><p>NAAC A+ accredited. Admissions 2026-27 are open for B.Tech, BBA and MBA.</p>
<a href="/apply">Apply online</a> <a href="/enquire">Enquire now</a>
<h2>Programmes</h2><ul><li><a href="/programmes/btech-cse">B.Tech Computer Science</a></li><li><a href="/programmes/btech-ece">B.Tech Electronics</a></li><li><a href="/programmes/bba">BBA</a></li><li><a href="/programmes/mba">MBA</a></li></ul>
<p><a href="/hostel-booking">Hostel booking</a> · <a href="/results">JKRAT exam results</a></p>
<h2>Important dates</h2><p>Last date to apply: 30 June 2026. JKR entrance test (JKRAT): 12 July 2026.</p>`),

  '/admissions': page('Admissions', `<h1>Admissions 2026-27</h1>
<h2>Eligibility</h2><table><tr><th>Programme</th><th>Eligibility</th></tr>
<tr><td>B.Tech (all branches)</td><td>12th with Physics, Maths and Chemistry/Computer Science, minimum 50% aggregate (45% for SC/ST/OBC of Rajasthan)</td></tr>
<tr><td>B.Tech lateral entry (2nd year)</td><td>3-year diploma in engineering, minimum 45%</td></tr>
<tr><td>BBA</td><td>12th in any stream, minimum 45%</td></tr><tr><td>MBA</td><td>Graduation with 50% and a valid CAT/MAT/CMAT score</td></tr></table>
<h2>How to apply</h2><ol><li>Fill the online application and pay the ₹1,200 application fee.</li><li>Appear in JKRAT on 12 July 2026, or apply on JEE Main percentile.</li><li>Counselling and seat allotment from 25 July 2026.</li></ol>
<a href="/apply">Apply online</a>`),

  '/fees': page('Fee structure', `<h1>Fee structure 2026-27</h1>
<div role="tablist"><button role="tab" id="t-ug" aria-controls="p-ug" aria-selected="true">Undergraduate</button><button role="tab" id="t-pg" aria-controls="p-pg" aria-selected="false">Postgraduate</button></div>
<div role="tabpanel" id="p-ug" aria-labelledby="t-ug"><h2>Undergraduate tuition</h2><table><tr><th>Programme</th><th>Per semester</th><th>Per year</th></tr>
<tr><td>B.Tech Computer Science</td><td>₹1,37,500</td><td>₹2,75,000</td></tr><tr><td>B.Tech Electronics</td><td>₹1,10,000</td><td>₹2,20,000</td></tr><tr><td>BBA</td><td>₹65,000</td><td>₹1,30,000</td></tr></table></div>
<div role="tabpanel" id="p-pg" aria-labelledby="t-pg" hidden><h2>Postgraduate tuition</h2><table><tr><th>Programme</th><th>Per semester</th><th>Per year</th></tr><tr><td>MBA</td><td>₹1,25,000</td><td>₹2,50,000</td></tr></table></div>
<details><summary>One-time charges</summary><p>Admission fee ₹25,000 (non-refundable). Caution money ₹10,000 (refundable).</p></details>
<details><summary>Refund rules</summary><p>Tuition is refunded minus ₹5,000 if you withdraw before 31 July 2026. No refund after the semester starts.</p></details>
<p><a href="/files/fee-structure-2026-27.pdf">Fee structure 2026-27 (PDF)</a></p>`),

  '/hostel': page('Hostel', `<h1>Hostels</h1><button type="button" id="avail">Check room availability</button><p>Separate hostels for boys and girls inside the campus, with 24x7 security and a resident warden.</p>
<h2>Hostel fees 2026-27 (per year, with mess)</h2><table><tr><th>Room</th><th>Per year</th></tr><tr><td>Triple sharing (non-AC)</td><td>₹95,000</td></tr><tr><td>Twin sharing (AC)</td><td>₹1,40,000</td></tr></table>
<p>Rooms are allotted first come, first served after the admission fee is paid.</p>`),

  '/scholarships': page('Scholarships', `<h1>Scholarships 2026-27</h1><table><tr><th>Basis</th><th>Waiver on tuition</th></tr>
<tr><td>JEE Main percentile 95 and above</td><td>50%</td></tr><tr><td>12th aggregate 90% and above</td><td>25%</td></tr><tr><td>12th aggregate 85–89.9%</td><td>10%</td></tr><tr><td>Single girl child</td><td>10%</td></tr></table>
<p>Only one scholarship applies (the highest). It continues each year if you keep a CGPA of 7.5.</p>`),

  '/placements': page('Placements', `<h1>Placements 2025</h1><p>Batch of 2025, B.Tech: 86% of eligible students placed. Highest package ₹24 LPA, median ₹5.2 LPA.</p>
<p>Recruiters included TCS, Infosys, Amazon and Deloitte.</p><p>Placement depends on the student's performance; the university does not guarantee a job.</p>`),

  '/programmes/btech-cse': page('B.Tech Computer Science', `<h1>B.Tech Computer Science</h1><p>4 years, 240 seats. Specialisations in AI and data science, cloud computing and cyber security.</p>
<a href="/fees">See fees</a> <a href="/enquire">Enquire now</a>`),
  '/programmes/btech-ece': page('B.Tech Electronics', `<h1>B.Tech Electronics and Communication</h1><p>4 years, 120 seats. Labs in VLSI and embedded systems.</p><a href="/fees">See fees</a>`),
  '/programmes/bba': page('BBA', `<h1>BBA</h1><p>3 years, 180 seats.</p><a href="/fees">See fees</a> <a href="/placements">Scholarship details</a>`),
  '/programmes/mba': page('MBA', `<h1>MBA</h1><p>2 years, 120 seats.</p><a href="/fees">See fees</a> <a href="/downloads/mba-brochure">Download brochure</a>`),

  '/enquire': page('Enquire now', `<h1>Admission enquiry</h1><p>Leave your details and a counsellor will call you within one working day.</p>
<form id="enquiry"><label>Full name <input name="name" required></label>
<label>Mobile number <input name="phone" type="tel" required></label>
<label>Email <input name="email" type="email"></label>
<label>Programme <select name="programme"><option value="">Select a programme</option><option>B.Tech Computer Science</option><option>B.Tech Electronics</option><option>BBA</option><option>MBA</option></select></label>
<label>City <input name="city"></label>
<button type="submit">Submit enquiry</button></form>`),

  '/apply': page('Apply online', `<h1>Apply online</h1><p>Sign in with your mobile number. We will send a one-time password (OTP).</p>
<form id="otp"><label>Mobile number <input name="mobile" type="tel"></label><button type="submit">Send OTP</button>
<label>Enter OTP <input name="code" inputmode="numeric" autocomplete="one-time-code"></label><button type="button">Verify and continue</button></form>`),

  // * Trouble on purpose (unexpected-behaviour cases) : a sign-in wall behind a redirect , a dead button
  '/login': page('Sign in', `<h1>Sign in to continue</h1><p>Hostel booking is for admitted students. Sign in with your application number.</p>
<form id="login"><label>Application number <input name="appno"></label><label>Password <input type="password" name="pw"></label><button>Sign in</button></form>`),
  // * A callback form whose first submit fails (server hiccup) ; the second goes through
  '/callback': page('Request a callback', `<h1>Request a callback</h1><p>We will call you back within 24 hours.</p>
<form id="callback"><label>Full name <input name="name" required></label><label>Mobile number <input name="phone" required></label><button type="submit">Request callback</button></form>
<script>let tries=0;document.querySelector('#callback').addEventListener('submit',e=>{e.preventDefault();document.querySelectorAll('#cb-msg').forEach(x=>x.remove());const ok=++tries>1;e.target.insertAdjacentHTML('beforebegin',ok?'<div id="cb-msg" role="status"><h2>Request received</h2><p>We will call you within 24 hours.</p></div>':'<div id="cb-msg" role="alert"><p>Could not submit your request. Please try again.</p></div>')})</script>`),
  '/contact': page('Contact', `<h1>Contact admissions</h1><p>Admissions office: Monday to Saturday, 9 am to 5 pm.</p><p>Phone: 0141 4071500</p>`),
}

/** What the site owner tells her about the site (the flow's own prompt, as for the clinic lab). */
export const FLOW_PROMPT = `You are the admissions guide on the JKR University website (Jaipur). You talk to students and parents and move around the site for them.

## The site

Pages (use these URLs with navigate):
- / : Home. Buttons "Apply online" and "Enquire now". Programme links. Important dates.
- /admissions : Admissions 2026-27: eligibility table per programme, how to apply.
- /fees : Fee structure 2026-27. Tabs "Undergraduate" and "Postgraduate" (tuition per semester and per year). Accordions "One-time charges" and "Refund rules". A PDF link.
- /hostel : Hostels and hostel fees (per year, with mess).
- /scholarships : Scholarship waivers on tuition.
- /placements : Placement figures for the 2025 batch.
- /programmes/btech-cse, /programmes/btech-ece, /programmes/bba, /programmes/mba : programme pages.
- /enquire : Admission enquiry form: Full name, Mobile number, Email, Programme (dropdown), City; button "Submit enquiry". A counsellor calls back.
- /apply : Apply online: sign-in with mobile number and OTP.
- /contact : Admissions office hours and phone.

Every page has the top menu Home, Admissions, Fee structure, Hostel, Scholarships, Placements, Enquire now, Apply online.

## Rules

- Never fill an OTP or password. The visitor types those themselves.
- When a question needs a person (a special case, a decision about one student), offer the enquiry form so a counsellor calls back.`

/** Not a page : what the server answers (redirects , errors , a site 404 with its menu) */
export const SPECIAL: Record<string, { status: number; location?: string; body?: string }> = {
  // * A real 302 through a Playwright route lands on chrome-error ; sites often redirect in script anyway
  '/hostel-booking': { status: 200, body: `<!doctype html><title>Redirecting</title><script>location.replace('/login')</script>` },
  // * An old bookmark : the bare server 404 , no menu , no links
  '/2024/fee-list': { status: 404, body: `<!doctype html><title>404</title><h1>404 Not Found</h1><p>nginx</p>` },
  '/results': { status: 500, body: page('Error', `<h1>Something went wrong</h1><p>We are unable to process your request right now. Please try again later.</p>`) },
}
export const NOT_FOUND = page('Page not found', `<h1>Page not found</h1><p>The page you are looking for does not exist or has been moved.</p>`)
