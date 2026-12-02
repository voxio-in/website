// node --experimental-strip-types --test scripts/sitemap/*.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { academicYear, amountOf, check, expired, type Proposed } from '../../src/lib/sitemap/facts.ts'
import { cloaked, contentBlocks, dedupeBlocks, parseRobots, parseSitemap, siteWideBlocks, softNotFound } from '../../src/lib/sitemap/crawl.ts'

test('Indian amounts', () => {
  for (const s of ['₹3,00,000', '300000', '3 lakh', 'Rs. 3,00,000/-', '3 लाख', '3.0 Lakhs']) assert.equal(amountOf(s), 300000, s)
  assert.equal(amountOf('₹ 1.2 Cr'), 12000000)
  assert.equal(amountOf('45k'), 45000)
})

test('robots and sitemaps', () => {
  const r = parseRobots('User-agent: Googlebot\nDisallow: /g\n\nUser-agent: *\nDisallow: /admin\nCrawl-delay: 2\nSitemap: https://x.in/sitemap_index.xml')
  assert.deepEqual(r, { disallow: ['/admin'], sitemaps: ['https://x.in/sitemap_index.xml'], crawlDelay: 2 })
  const idx = parseSitemap('<sitemapindex><sitemap><loc>https://x.in/page-sitemap.xml</loc></sitemap></sitemapindex>')
  assert.deepEqual(idx.sitemaps, ['https://x.in/page-sitemap.xml'])
  const set = parseSitemap('<urlset><url><loc>https://x.in/a?x=1&amp;y=2</loc><lastmod>2026-10-01</lastmod></url></urlset>')
  assert.deepEqual(set.pages, [{ url: 'https://x.in/a?x=1&y=2', lastmod: '2026-10-01' }])
})

const page = `<html><head><title>B.Tech CSE | JECRC</title></head><body>
  <header><a>Home</a></header><nav><a>Fees</a></nav>
  <main><h1>B.Tech Computer Science 2026-27</h1>
  <table><tr><th>Programme</th><th>Tuition fee</th><th>Period</th></tr>
  <tr><td>B.Tech CSE</td><td>₹2,75,000</td><td>per year</td></tr>
  <tr><td>B.Tech CSE (AI)</td><td>₹1,50,000</td><td>per semester</td></tr></table>
  <p>Hostel fee &amp; mess: ₹1,10,000 per year.</p><form><input></form></main>
  <footer>Call 1800 123 4567</footer></body></html>`

test('content blocks: rows stay together, chrome goes', () => {
  const { title, blocks } = contentBlocks(page)
  assert.equal(title, 'B.Tech CSE | JECRC')
  assert.ok(blocks.includes('B.Tech CSE | ₹2,75,000 | per year'))
  assert.ok(blocks.includes('Hostel fee & mess: ₹1,10,000 per year.'))
  assert.ok(!blocks.join(' ').includes('1800'))
  assert.ok(!blocks.includes('Home'))
})

test('soft 404, site-wide blocks, cloaking', () => {
  assert.ok(softNotFound(200, 'Page not found', ['Sorry, this page does not exist']))
  assert.ok(!softNotFound(200, 'Fees', ['Fees 2026-27']))
  const wide = siteWideBlocks([['Fee table', 'a'], ['Fee table', 'b'], ['Fee table', 'c'], ['d']])
  assert.deepEqual(dedupeBlocks(['Fee table', 'a', 'a'], wide), ['a'])
  assert.ok(cloaked(['Buy cheap pills'], ['Fees', 'Courses']))
  assert.ok(!cloaked(['Fees', 'Courses'], ['Fees', 'Courses']))
})

const { blocks } = contentBlocks(page)
const heading = 'B.Tech Computer Science 2026-27'
const p = (x: Partial<Proposed>): Proposed => ({ topic: 'fees', subject: 'B.Tech CSE', label: 'tuition fee', value: '₹2,75,000', unit: 'per year', year: '2026-27', quote: 'B.Tech CSE | ₹2,75,000 | per year', ...x })

test('a fact tied to its row is kept, in any number format', () => {
  const r = check(p({ value: '2.75 lakh' }), blocks, heading)
  assert.ok(r.ok)
  assert.equal(r.ok && r.fact.amount, 275000)
  assert.equal(r.ok && r.fact.period, 'year')
})

test('mismatches are dropped: wrong row, wrong period, wrong year, invented quote', () => {
  assert.deepEqual(check(p({ value: '₹1,50,000' }), blocks, heading), { ok: false, reason: 'value_not_in_block' })
  assert.deepEqual(check(p({ quote: 'B.Tech CSE (AI) | ₹1,50,000 | per semester', value: '₹1,50,000', unit: 'per year' }), blocks, heading), { ok: false, reason: 'period_mismatch' })
  assert.deepEqual(check(p({ year: '2027-28' }), blocks, heading), { ok: false, reason: 'year_mismatch' })
  assert.deepEqual(check(p({ quote: 'B.Tech CSE costs ₹2,75,000 a year' }), blocks, heading), { ok: false, reason: 'quote_not_on_page' })
  assert.deepEqual(check(p({ subject: 'MBA', label: 'hostel' , quote: 'B.Tech CSE | ₹2,75,000 | per year' }), blocks, heading).ok, false)
})

test('academic year rollover expires old fees', () => {
  assert.equal(academicYear(new Date('2026-11-08')), '2026-27')
  assert.equal(academicYear(new Date('2027-03-01')), '2026-27')
  assert.ok(expired('2025-26', new Date('2026-11-08')))
  assert.ok(!expired('2026-27', new Date('2026-11-08')))
})

import { linksIn, structureOf } from '../../src/lib/sitemap/crawl.ts'
test('links and structure from server HTML match the SDK shapes', () => {
  const html = '<header><a href="/">Home</a></header><nav><a href="/courses">Courses</a><a href="https://x.example/">Out</a></nav><main><h1>Fees 2027</h1><a href="/apply?x=1">Apply now</a><button aria-label="Download brochure">⬇</button><form aria-label="Enquiry"><label for="n">Name</label><input id="n" required><input type="hidden" name="t"></form></main><footer><a href="/contact/">Contact</a></footer>'
  const links = linksIn(html, 'https://jecrc.test/fees')
  assert.deepEqual(links.map((l) => `${l.section}:${l.path}:${l.label}`), ['nav:/courses:Courses', 'header:/:Home', 'footer:/contact:Contact', 'main:/apply:Apply now'])
  const s = structureOf(html)
  assert.deepEqual(s.fingerprint, ['heading|fees #', 'link|apply now', 'button|download brochure'])
  assert.deepEqual(s.forms, [{ name: 'Enquiry', fields: [{ label: 'Name', kind: 'input', required: true }] }])
})
