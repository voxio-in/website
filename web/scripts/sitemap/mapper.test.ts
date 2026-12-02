// Site mapper tests: unit checks per stage, then whole-site maps of the mock sites with "where is X?"
// questions whose answer (page, tab/accordion click, section) is known.
// node --experimental-strip-types --no-warnings --test scripts/sitemap/mapper.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { allowed, parseRobotsTxt, robotsFromStatus } from '../../src/lib/sitemap/mapper/robots.ts'
import { normalizeUrl, skipReason, trap } from '../../src/lib/sitemap/mapper/url.ts'
import { analyzePage } from '../../src/lib/sitemap/mapper/page.ts'
import { buildTemplates, prefixStats, templateKey } from '../../src/lib/sitemap/mapper/structure.ts'
import { describe as say, search, type Location } from '../../src/lib/sitemap/mapper/locate.ts'
import { mapSite, type SiteMap } from '../../src/lib/sitemap/mapper/map.ts'
import { playwrightRenderer } from '../../src/lib/sitemap/mapper/render.ts'
import * as mock from './mock/sites.ts'

// ── robots.txt (RFC 9309) ──
test('robots: longest match wins, allow wins ties, wildcards and $', () => {
  const r = parseRobotsTxt('User-agent: *\nDisallow: /admin\nAllow: /admin/notices$\nDisallow: /*?print=\nDisallow: /x\nAllow: /x\n\nUser-agent: GPTBot\nDisallow: /\n')
  assert.equal(allowed(r, 'https://a.test/'), true)
  assert.equal(allowed(r, 'https://a.test/admin/users'), false)
  assert.equal(allowed(r, 'https://a.test/admin/notices'), true)
  assert.equal(allowed(r, 'https://a.test/admin/notices/1'), false)
  assert.equal(allowed(r, 'https://a.test/page?print=1'), false)
  assert.equal(allowed(r, 'https://a.test/x'), true, 'allow wins a tie')
})
test('robots: our own group beats *; 4xx allows all, 5xx allows nothing', () => {
  const r = parseRobotsTxt('User-agent: *\nDisallow: /\n\nUser-agent: VoxioBot\nDisallow: /private\nCrawl-delay: 2\n')
  assert.equal(allowed(r, 'https://a.test/fees'), true)
  assert.equal(allowed(r, 'https://a.test/private/x'), false)
  assert.equal(r.crawlDelay, 2)
  assert.equal(allowed(robotsFromStatus(404), 'https://a.test/x'), true)
  assert.equal(allowed(robotsFromStatus(503), 'https://a.test/x'), false)
})

// ── URLs ──
test('urls: one spelling per page', () => {
  assert.equal(normalizeUrl('HTTPS://Www.A.test/Fees/?utm_source=x&b=2&a=1#top'), 'https://www.a.test/Fees?a=1&b=2')
  assert.equal(normalizeUrl('/about/index.html', 'https://a.test/x/'), 'https://a.test/about')
  assert.equal(normalizeUrl('javascript:void(0)', 'https://a.test/'), null)
  assert.equal(normalizeUrl('https://a.test/p?gclid=1&fbclid=2'), 'https://a.test/p')
})
test('urls: skip reasons and traps', () => {
  const o = 'https://a.test'
  assert.equal(skipReason('https://cdn.other.test/u/123.pdf', o), 'document')
  assert.equal(skipReason('https://other.test/x', o), 'offsite')
  assert.equal(skipReason('https://a.test/cart', o), 'junk')
  assert.equal(skipReason('https://a.test/c/shirts?sort_by=price', o), 'facet')
  assert.equal(skipReason('https://a.test/fees-old', o), 'stale-copy')
  assert.equal(skipReason('https://a.test/logo.png', o), 'asset')
  assert.equal(skipReason('https://a.test/notices?page=2', o), null)
  assert.equal(trap(new URL('https://a.test/events/calendar/2031/07')), true)
  assert.equal(trap(new URL('https://a.test/a/b/a/b/a/c')), true)
})

// ── templates ──
test('templates: ids and many siblings generalise; distinct pages and ?p= ids do not', () => {
  const urls = ['https://a.test/doctors', ...'abcdefgh'.split('').map((c) => `https://a.test/doctors/dr-${c}`), 'https://a.test/about', 'https://a.test/fees', 'https://a.test/?p=101', 'https://a.test/?p=102', 'https://a.test/news/2026/10/x']
  const st = prefixStats(urls)
  assert.equal(templateKey('https://a.test/doctors/dr-a', st), '/doctors/:x')
  assert.equal(templateKey('https://a.test/about', st), '/about')
  assert.equal(templateKey('https://a.test/?p=101', st), '/?p=101')
  assert.equal(templateKey('https://a.test/news/2026/10/x', st), '/news/:date/:n/x')
  const { templates } = buildTemplates(urls.map((u, i) => ({ url: u, key: templateKey(u, st), ...(i < 3 ? { fingerprint: ['main>h1', 'main>p'] } : {}) })))
  assert.equal(templates.length, 1)
  assert.equal(templates[0]!.members.length, 8)
})

// ── one page ──
const page = (body: string, head = '') => analyzePage(`<!doctype html><html lang="en"><head><title>T</title>${head}</head><body>${body}</body></html>`, 'https://a.test/p')
test('page: tabs, details, accordions and Elementor tabs record the click that reveals them', () => {
  const p = page(`<main><h1>Fees</h1>
    <div role="tablist"><button role="tab" aria-controls="a">Tuition</button><button role="tab" aria-controls="b">Hostel</button></div>
    <div id="a" role="tabpanel"><p>₹1,00,000 per year</p></div><div id="b" role="tabpanel" hidden><p>₹60,000 per year</p></div>
    <details><summary>Transport</summary><p>Bus pass ₹18,000</p></details>
    <button data-bs-toggle="collapse" data-bs-target="#r">Refunds</button><div id="r" class="collapse"><p>Refund minus ₹5,000.</p></div>
    <div class="elementor-tab-title" data-tab="2">Mess</div><div class="elementor-tab-content" data-tab="2" style="display:none"><p>Mess ₹3,000 per month</p></div>
  </main>`)
  const by = (h: string) => p.sections.find((s) => s.heading === h)!
  assert.deepEqual(by('Tuition').state, [])
  assert.deepEqual(by('Hostel').state, [{ action: 'click', role: 'tab', name: 'Hostel' }])
  assert.deepEqual(by('Transport').state, [{ action: 'click', role: 'summary', name: 'Transport' }])
  assert.equal(by('Refunds').state[0]!.name, 'Refunds')
  assert.equal(by('Mess').state[0]!.name, 'Mess')
  assert.deepEqual(by('Hostel').headingPath, ['Fees', 'Hostel'])
  assert.ok(by('Hostel').kinds.includes('price'))
})
test('page: hidden text with no control is dropped (cloaking), responsive helpers are not hidden', () => {
  const p = page(`<main><h1>A</h1><div style="display:none">cheap pills ₹99</div><div class="d-none d-md-block"><p>Desktop banner ₹10</p></div></main>`)
  assert.equal(p.hiddenDropped, 1)
  assert.ok(!p.sections.some((s) => /pills/.test(s.text)))
  assert.ok(p.sections.some((s) => /Desktop banner/.test(s.text)))
})
test('page: menus as trees (mega-menu groups), breadcrumbs, header contacts, JSON-LD', () => {
  const p = page(`<header><div class="top-bar">Call: +91 98290 11111</div><nav><ul><li><a href="/admissions">Admissions</a><div><span>Undergraduate</span><ul><li><a href="/fees">Fees</a></li></ul></div></li><li>More<ul><li><a href="/x">X</a></li></ul></li></ul></nav></header>
    <nav aria-label="breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/admissions">Admissions</a></li><li>Fees</li></ol></nav><main><h1>Fees</h1><p>x</p></main>`,
    '<script type="application/ld+json">{"@type":"FAQPage"}</script>')
  assert.deepEqual(p.menus[0]!.nodes.map((n) => n.label), ['Admissions', 'More'])
  assert.equal(p.menus[0]!.nodes[0]!.children[0]!.label, 'Undergraduate')
  assert.equal(p.menus[0]!.nodes[0]!.children[0]!.children[0]!.url, 'https://a.test/fees')
  assert.deepEqual(p.breadcrumb.map((c) => c.label), ['Home', 'Admissions', 'Fees'])
  assert.ok(p.sections.find((s) => s.region === 'header')!.kinds.includes('phone'))
  assert.ok(p.ldTypes.includes('FAQPage'))
})
test('page: app shells and bot challenges are recognised', () => {
  assert.equal(page('<div id="root"></div><script src="/app.js"></script>').shell, true)
  assert.equal(page('<noscript>You need to enable JavaScript to run this app.</noscript><div id="app"></div>').shell, true)
  assert.equal(analyzePage('<html><head><title>Just a moment...</title></head><body>Checking your browser</body></html>', 'https://a.test/').challenge, true)
  assert.equal(page('<main><h1>Fees</h1><p>' + 'word '.repeat(200) + '</p></main>').shell, false)
})

// ── whole sites ──
const maps = new Map<string, SiteMap>()
async function mapped(site: mock.Site, opts: Parameters<typeof mapSite>[1] = {}) {
  if (!maps.has(site.origin)) maps.set(site.origin, await mapSite(site.origin, { fetch: mock.mockFetch(mock.ALL), deadlineMs: 30_000, ...opts }))
  return maps.get(site.origin)!
}
/** The top answer to a question is this place. */
function where(map: SiteMap, q: string, want: { url: RegExp; state?: string; heading?: RegExp; kind?: Location['kind'] }) {
  const hits = search(map.locations, q, 3)
  const top = hits[0]?.location
  const msg = `${q} → ${hits.map((h) => `${h.location.url} [${say(h.location)}]`).join(' | ')}`
  assert.ok(top, msg)
  assert.match(top.url, want.url, msg)
  if (want.state !== undefined) assert.equal(top.state.at(-1)?.name ?? '', want.state, msg)
  if (want.heading) assert.match(top.heading, want.heading, msg)
  if (want.kind) assert.equal(top.kind, want.kind, msg)
}

test('clinic: tabs, soft 404s, doctors as one template, header/footer once', async () => {
  const m = await mapSite(mock.clinic.origin, { fetch: mock.mockFetch(mock.ALL), seeds: ['https://sunrise-clinic.test/summer-camp'] })
  maps.set(mock.clinic.origin, m)
  assert.equal(m.templates.length, 1)
  assert.equal(m.templates[0]!.key, '/doctors/:x')
  assert.equal(m.templates[0]!.members.length, 20)
  assert.ok(m.templates[0]!.sampled.length >= 3, 'sampled (more when budget is left over)')
  assert.equal(m.pages.find((p) => p.url.endsWith('/summer-camp'))?.outcome, 'soft-404')
  assert.ok(!m.locations.some((l) => /viagra/.test(l.summary + l.terms)), 'cloaked text never indexed')
  assert.equal(m.locations.filter((l) => l.heading === 'Footer').length, 1)
  where(m, 'consultation fee', { url: /\/pricing$/, state: '', heading: /Consultation/ })
  where(m, 'lab test prices', { url: /\/pricing$/, state: 'Lab tests' })
  where(m, 'health package price', { url: /\/pricing$/, state: 'Health packages' })
  where(m, 'OPD timings', { url: /\/contact$/, heading: /timings/i })
  where(m, 'book an appointment', { url: /\/book$/ })
  where(m, 'Dr Farah Ali availability', { url: /dr-farah-ali$/, heading: /Availability/ })
  assert.match(say(search(m.locations, 'lab test prices')[0]!.location), /Pricing, under the “Lab tests” tab/)
})

test('university: mega menu, breadcrumbs, accordions, gz sitemap index, robots groups, PDFs, portal', async () => {
  const m = await mapped(mock.university)
  assert.ok(m.coverage.sitemapFiles >= 3, 'index + gz child + xml child')
  assert.ok(!m.pages.some((p) => /\/admin|\/events|fees-old|\?print/.test(p.url)), 'robots, traps and stale copies skipped')
  assert.equal(m.pages.find((p) => p.url.endsWith('/admissions/fee-structure'))?.navPath?.join(' > '), 'Admissions > Fee structure')
  where(m, 'hostel fee', { url: /fee-structure$/, state: 'Hostel fees' })
  where(m, 'refund rules', { url: /fee-structure$/, state: 'Refund rules' })
  where(m, 'fee structure pdf', { url: /Fee_Structure_2026-27\.pdf$/, kind: 'document' })
  where(m, 'scholarship policy', { url: /cdn\.jkr-files\.test/, kind: 'document' })
  where(m, 'apply online', { url: /apply\.jkr-portal\.test/, kind: 'offsite' })
  where(m, 'last date to apply', { url: /important-dates$/ })
  where(m, 'MBA duration', { url: /\/programs\/mba$/, heading: /Duration/ })
  const portal = m.locations.find((l) => l.kind === 'offsite')!
  assert.deepEqual(portal.navPath, ['Admissions', 'Apply', 'Apply Online'])
})

test('government: ?p= pages stay distinct, CDN PDFs are documents, pagination is one place', async () => {
  const m = await mapped(mock.government)
  const ids = m.pages.filter((p) => /\?p=\d+/.test(p.url) && p.info)
  assert.ok(ids.length >= 6)
  assert.ok(ids.every((p) => !p.template), 'WordPress ?p= pages are separate pages')
  assert.ok(m.coverage.documents >= 20)
  where(m, 'tender notice', { url: /notice_category\/tenders/ })
  where(m, 'income certificate form', { url: /\.pdf$/, kind: 'document' })
  where(m, 'RTI application fee', { url: /\?p=400$/ })
  assert.ok(search(m.locations, 'district collector phone number', 2).some((h) => /\?p=103$/.test(h.location.url)))
})

test('shop: facets, tracking parameters, carts skipped; products are one template', async () => {
  const m = await mapped(mock.shop)
  assert.ok((m.coverage.skipped.facet ?? 0) > 0)
  assert.ok(!m.pages.some((p) => /utm_|\/cart|\/account|sort_by|filter\./.test(p.url)))
  const products = m.templates.find((t) => t.key === '/products/:x')!
  assert.ok(products.members.length >= 40 && products.sampled.length >= 3)
  assert.equal(products.pageType, 'product')
  where(m, 'return policy', { url: /refund-policy$/ })
  where(m, 'cash on delivery', { url: /\/pages\/faq$/, heading: /COD/ })
  where(m, 'indigo silk saree', { url: /indigo-silk-saree$/ })
})

test('docs: llms.txt, sidebar groups, heading ids as anchors', async () => {
  const m = await mapped(mock.docs)
  assert.ok(m.coverage.discovered.llms >= 5)
  const side = m.menus.find((x) => x.region === 'aside')!
  assert.deepEqual(side.nodes.find((n) => n.label === 'API')!.children.map((c) => c.label), ['Authentication', 'Rate limits', 'Webhooks'])
  where(m, 'verify webhook signature', { url: /webhooks$/, heading: /Verifying signatures/ })
  const sig = search(m.locations, 'verify webhook signature')[0]!.location
  assert.ok(sig.anchors.some((a) => a.kind === 'id' && a.value === 'signing'))
  where(m, 'pro plan price', { url: /\/pricing$/ })
})

test('busy host: backs off on 429, reports challenge pages and off-site redirects without fetching them', async () => {
  mock.resetHostile()
  const seen: string[] = []
  const m = await mapSite(mock.hostile.origin, { fetch: mock.mockFetch(mock.ALL, seen) })
  assert.equal(m.pages.find((p) => p.url.endsWith('/members'))?.outcome, 'blocked')
  assert.equal(m.pages.find((p) => p.url.endsWith('/go'))?.outcome, 'redirect-offsite')
  assert.equal(m.pages.find((p) => p.url.endsWith('/pricing'))?.outcome, 'ok', 'retried after 429')
  assert.ok(!seen.some((s) => s.includes('/login')), 'the partner portal was never fetched')
  assert.ok(m.locations.some((l) => l.kind === 'offsite' && /partner-portal/.test(l.url)))
})

test('robots.txt unreachable: nothing is crawled, and the map says why', async () => {
  const m = await mapSite(mock.robotsDown.origin, { fetch: mock.mockFetch(mock.ALL) })
  assert.equal(m.coverage.fetched, 0)
  assert.equal(m.coverage.access, 'blocked')
  assert.match(m.coverage.notes.join(' '), /robots\.txt unreachable/)
})

test('speed: every mock site maps well inside the budget', async () => {
  for (const s of [mock.clinic, mock.university, mock.government, mock.shop, mock.docs]) {
    const m = await mapped(s)
    assert.ok(m.coverage.elapsedMs < 10_000, `${s.origin} took ${m.coverage.elapsedMs} ms`)
  }
})

// ── a client-rendered app, rendered headlessly ──
test('SPA: without a renderer it is reported as needing JavaScript; with one, tabs filled by script are mapped', async (t) => {
  const server = createServer((_, res) => res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(mock.SPA_HTML))
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
  const origin = `http://127.0.0.1:${(server.address() as { port: number }).port}`
  try {
    const plain = await mapSite(origin, { maxPages: 5 })
    assert.equal(plain.pages[0]?.outcome, 'shell')
    assert.match(plain.coverage.notes.join(' '), /need JavaScript/)
    const render = await playwrightRenderer()
    if (!render) return t.skip('playwright not installed')
    try {
      const m = await mapSite(origin, { maxPages: 5, render })
      assert.ok(m.coverage.rendered >= 3)
      where(m, 'pricing', { url: /\/pricing$/ })
      where(m, 'yearly price', { url: /\/pricing$/, state: 'Yearly' })
      where(m, 'talk to sales', { url: /\/contact$/ })
    } finally {
      await render.close()
    }
  } finally {
    server.close()
  }
})
