// Writes TripNest's plain pages (all made-up text) plus robots.txt and sitemap.xml. Run once: node make-pages.mjs
import { mkdirSync, writeFileSync, copyFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const SITE = join(dirname(fileURLToPath(import.meta.url)), 'site')
const page = (title, body) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | TripNest</title>
<link rel="stylesheet" href="/assets/style.css">
</head>
<body>
<main><div class="wrap"><article class="doc">
${body}
</article></div></main>
<script src="/assets/layout.js"></script>
</body>
</html>
`

const PAGES = {
  hotels: ['Hotels', `<h1>Hotels</h1><p>Search stays in 1,200 Indian cities. Hotel search on this test site is a sample: use the flight search to test booking.</p>
<h2>Popular stays</h2><table><tr><th>City</th><th>Hotels</th><th>From (per night)</th></tr>
<tr><td>Goa</td><td>420</td><td>₹1,850</td></tr><tr><td>Jaipur</td><td>310</td><td>₹1,400</td></tr><tr><td>Manali</td><td>190</td><td>₹1,200</td></tr><tr><td>Udaipur</td><td>160</td><td>₹2,100</td></tr></table>
<h2>Pay at hotel</h2><p>Many hotels let you book now and pay at check-in. Look for the "Pay at hotel" tag.</p>`],
  trains: ['Trains', `<h1>Trains</h1><p>Check PNR status, live train running status and seat availability. Train booking on this test site is a sample.</p>
<h2>Tatkal booking times</h2><table><tr><th>Class</th><th>Opens</th></tr><tr><td>AC classes</td><td>10:00 AM, one day before travel</td></tr><tr><td>Sleeper</td><td>11:00 AM, one day before travel</td></tr></table>`],
  holidays: ['Holiday Packages', `<h1>Holiday Packages</h1><p>Packages include flights, hotel, transfers and sightseeing.</p>
<ul><li><a href="/holidays/jaipur">Jaipur, 3 nights: from ₹14,999 per person</a></li><li><a href="/holidays/goa">Goa, 4 nights: from ₹18,499 per person</a></li><li><a href="/holidays/kerala">Kerala, 5 nights: from ₹24,999 per person</a></li><li><a href="/holidays/ladakh">Ladakh, 6 nights: from ₹32,999 per person</a></li></ul>`],
  'holidays/jaipur': ['Jaipur holiday', `<h1>Jaipur, 3 nights / 4 days</h1><p><b>From ₹14,999 per person</b> on twin sharing. Includes return flights, 3-star hotel, breakfast and a city tour.</p>
<h2>Day by day</h2><ol><li>Arrive, check in, evening at the bazaars.</li><li>Amber Fort and Jal Mahal.</li><li>City Palace, Jantar Mantar and Hawa Mahal.</li><li>Breakfast, fly home.</li></ol><p>Best time to visit: October to March.</p>`],
  'holidays/goa': ['Goa holiday', `<h1>Goa, 4 nights / 5 days</h1><p><b>From ₹18,499 per person</b>. Includes flights, a beach resort, breakfast and a North Goa tour.</p><p>Best time to visit: November to February.</p>`],
  'holidays/kerala': ['Kerala holiday', `<h1>Kerala, 5 nights / 6 days</h1><p><b>From ₹24,999 per person</b>. Munnar, Thekkady and a night on an Alleppey houseboat.</p>`],
  'holidays/ladakh': ['Ladakh holiday', `<h1>Ladakh, 6 nights / 7 days</h1><p><b>From ₹32,999 per person</b>. Leh, Nubra Valley and Pangong Lake. Two rest days for the altitude are built in.</p>`],
  offers: ['Offers', `<h1>Offers</h1><table><tr><th>Offer</th><th>Code</th><th>Valid till</th></tr>
<tr><td>Flat ₹600 off your first domestic flight</td><td>FIRSTFLY</td><td>31 Dec 2026</td></tr>
<tr><td>Students: extra 10 kg check-in baggage</td><td>STUDENTBAG</td><td>31 Mar 2027</td></tr>
<tr><td>15% off Goa hotels, 3 nights or more</td><td>GOASTAY</td><td>31 Mar 2027</td></tr>
<tr><td>Senior citizens: ₹500 off domestic flights</td><td>SENIOR500</td><td>31 Dec 2026</td></tr>
<tr><td>Armed forces: ₹600 off and free date change</td><td>FORCES600</td><td>31 Dec 2026</td></tr></table>
<p>One code per booking. Codes don't apply to taxes and fees.</p>`],
  flights: ['Flights', `<h1>Flights</h1><p>Search domestic flights on the <a href="/">home page</a>. Pick both cities from the list that opens as you type, choose a date from the calendar, then press Search Flights.</p>
<h2>Fare types</h2><table><tr><th>Fare</th><th>Cabin bag</th><th>Check-in bag</th><th>Date change</th></tr>
<tr><td>Saver</td><td>7 kg</td><td>15 kg</td><td>₹2,999 + fare difference</td></tr><tr><td>Flex</td><td>7 kg</td><td>15 kg</td><td>Free, fare difference only</td></tr><tr><td>Business</td><td>2 × 7 kg</td><td>35 kg</td><td>Free</td></tr></table>`],
  visa: ['Visa assistance', `<h1>Visa assistance</h1><p>We help with tourist visas for 40 countries. Processing usually takes 5 to 15 working days.</p><p>Fee: ₹1,499 service charge plus the embassy fee.</p>`],
  insurance: ['Travel insurance', `<h1>Travel insurance</h1><p>Domestic trip cover: ₹199 per traveller. Covers flight delay over 3 hours (₹1,000), lost baggage (up to ₹20,000) and trip cancellation for medical reasons.</p>`],
  'gift-cards': ['Gift cards', `<h1>Gift cards</h1><p>Gift cards from ₹1,000 to ₹50,000, valid for 12 months, usable on flights, hotels and holidays.</p>`],
  corporate: ['TripNest for business', `<h1>TripNest for business</h1><p>Company travel with GST invoices, approval flows and monthly billing. Write to business@tripnest.example.</p>`],
  'support/faq': ['FAQs', `<h1>Frequently asked questions</h1>
<details><summary>How do I cancel a flight?</summary><p>Go to My Trips, open the booking and press Cancel. The airline's cancellation fee and a ₹300 TripNest fee apply, unless you booked a Flex fare.</p></details>
<details><summary>When will I get my refund?</summary><p>Within 5 to 7 working days, to the card or UPI account you paid with.</p></details>
<details><summary>Can I change my travel date?</summary><p>Yes, up to 2 hours before departure. Saver fares pay ₹2,999 plus the fare difference; Flex fares pay only the difference.</p></details>
<details><summary>How much baggage can I carry?</summary><p>7 kg cabin bag and 15 kg check-in on economy. See <a href="/support/baggage">Baggage rules</a>.</p></details>
<details><summary>Do children need an ID?</summary><p>Children under 12 don't need a photo ID on domestic flights; a birth certificate copy is enough.</p></details>`],
  'support/cancellation': ['Cancellation & refunds', `<h1>Cancellation &amp; refunds</h1><table><tr><th>When you cancel</th><th>Saver fare</th><th>Flex fare</th></tr>
<tr><td>More than 72 hours before</td><td>₹3,000</td><td>₹0</td></tr><tr><td>24 to 72 hours before</td><td>₹3,500</td><td>₹0</td></tr><tr><td>Less than 24 hours before</td><td>Taxes only refunded</td><td>₹1,500</td></tr></table>
<p>A ₹300 TripNest fee applies on Saver fares. Refunds take 5 to 7 working days.</p>`],
  'support/baggage': ['Baggage rules', `<h1>Baggage rules</h1><table><tr><th>Cabin</th><th>Cabin bag</th><th>Check-in</th></tr><tr><td>Economy</td><td>7 kg</td><td>15 kg</td></tr><tr><td>Premium Economy</td><td>7 kg</td><td>20 kg</td></tr><tr><td>Business</td><td>2 × 7 kg</td><td>35 kg</td></tr></table>
<p>Extra baggage costs ₹550 per kg at the airport, or ₹400 per kg if added while booking. Students with code STUDENTBAG get 10 kg free.</p>`],
  'support/contact': ['Contact us', `<h1>Contact us</h1><p>Phone: 1800-000-0000 (toll free, 24×7)</p><p>Email: help@tripnest.example</p>
<form id="contact" onsubmit="event.preventDefault(); this.querySelector('.err').textContent = this.name.value && this.msg.value ? 'Thanks, we will write back within a day.' : 'Please fill in your name and message.'">
<p><label>Your name<br><input name="name" type="text"></label></p><p><label>Booking ID (if any)<br><input name="booking" type="text"></label></p>
<p><label>Message<br><textarea name="msg" rows="4" cols="40"></textarea></label></p><p><button type="submit">Send</button></p><p class="err" role="alert"></p></form>`],
  about: ['About us', `<h1>About TripNest</h1><p>TripNest is a made-up travel company, built only to test a voice assistant on a travel site. None of its flights, hotels, prices or phone numbers are real.</p>`],
  careers: ['Careers', `<h1>Careers</h1><p>No open roles: this is a test site.</p>`],
  press: ['Press', `<h1>Press</h1><p>No press releases: this is a test site.</p>`],
  terms: ['Terms of use', `<h1>Terms of use</h1><p>This test site sells nothing. Using it means you know that.</p>`],
  privacy: ['Privacy', `<h1>Privacy</h1><p>This test site stores nothing about you.</p>`],
  login: ['Log in', `<h1>Log in / Sign up</h1><p>Logins are not part of this test site. In a real booking the visitor would sign in here themselves.</p>`],
  '404': ['Page not found', `<h1>Page not found</h1><p>That page doesn't exist on TripNest. <a href="/">Go to the home page</a>.</p>`],
}

for (const [path, [title, body]] of Object.entries(PAGES)) {
  const file = path === '404' ? join(SITE, '404.html') : join(SITE, path, 'index.html')
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, page(title, body))
}
writeFileSync(join(SITE, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: /sitemap.xml\n')
const urls = ['', ...Object.keys(PAGES).filter((p) => p !== '404')]
writeFileSync(join(SITE, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>http://localhost:4400/${u}</loc></url>`).join('\n')}\n</urlset>\n`)
console.log(`wrote ${Object.keys(PAGES).length} pages, robots.txt, sitemap.xml`)
