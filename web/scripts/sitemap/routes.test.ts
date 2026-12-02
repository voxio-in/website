// Route scores (fast vs intuitive). The car-wrap case: the brand is in a top-menu dropdown, in the footer, and in
// site search. She must go by the menu (the screen barely moves), not the footer (the page jumps away).
// node --experimental-strip-types --no-warnings --test scripts/sitemap/routes.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chooseRoutes, routesFor, sayRoute, siteHasSearch } from '../../src/lib/sitemap/mapper/routes.ts'
import type { Location } from '../../src/lib/sitemap/mapper/locate.ts'

const loc = (o: Partial<Location>): Location => ({
  id: 'x', kind: 'page', url: 'https://wraps.test/brand/audi', title: 'Audi', pageType: 'listing', navPath: ['Brands', 'Audi'],
  headingPath: [], heading: '', state: [], anchors: [], contains: [], summary: '', actions: [], docs: [], terms: '', ...o,
})
const menus = [
  { region: 'header', nodes: [{ label: 'Brands', url: 'https://wraps.test/#', children: [{ label: 'Audi', url: 'https://wraps.test/brand/audi', children: [] }] }] },
  { region: 'footer', nodes: [{ label: 'Audi', url: 'https://wraps.test/brand/audi/', children: [] }] },
]

test('every way the map knows, each scored', () => {
  const r = routesFor(loc({}), menus, { search: true })
  assert.deepEqual(r.map((x) => x.way), ['menu', 'search', 'footer', 'link'])
  const by = Object.fromEntries(r.map((x) => [x.way, x]))
  // Moves the screen least: menu, then search; the footer and a jump to an unseen page lose them
  assert.ok(by.menu!.intuitive > by.search!.intuitive)
  assert.ok(by.search!.intuitive > by.footer!.intuitive)
  assert.ok(by.footer!.intuitive > by.link!.intuitive)
  // Quickest: the direct link
  assert.ok(by.link!.fast > by.menu!.fast)
})

test('takes the menu; offers the direct link as the quick one', () => {
  const c = chooseRoutes(routesFor(loc({}), menus, { search: true }))!
  assert.equal(c.go.way, 'menu')
  assert.equal(c.quick?.way, 'link')
  assert.match(sayRoute(c.go), /^click "Brands > Audi" \[menu; intuitive \d+, fast \d+\]$/)
})

test('no menu entry: search (picking a suggestion) before the footer', () => {
  const c = chooseRoutes(routesFor(loc({}), [menus[1]!], { search: true }))!
  assert.equal(c.go.way, 'search')
  assert.match(sayRoute(c.go), /type "Audi" in the site search, then pick "Audi" from its suggestions/)
})

test('a tab to open on the page ends every route', () => {
  const r = routesFor(loc({ state: [{ action: 'click', role: 'tab', name: 'Decals' }] }), menus, { search: false })
  for (const x of r) assert.deepEqual(x.steps.at(-1), { do: 'click', name: 'Decals' })
})

test('a search box in the header is found from the map', () => {
  assert.equal(siteHasSearch([loc({ everyPage: true, actions: [{ role: 'form', name: 'Search' }] })]), true)
  assert.equal(siteHasSearch([loc({ actions: [{ role: 'form', name: 'Search' }] })]), false)
})

test('an "aside" on every page with the policy links is the footer (IDE Graphics: the brand list sits there)', async () => {
  const { menuPlace } = await import('../../src/lib/sitemap/mapper/routes.ts')
  const aside = { region: 'aside', nodes: ['BMW', 'Honda', 'Privacy Policy', 'Refund Policy'].map((label) => ({ label, url: 'https://wraps.test/x', children: [] })) }
  assert.equal(menuPlace(aside), 'footer')
  assert.equal(menuPlace({ region: 'aside', nodes: [{ label: 'BMW', url: 'https://wraps.test/b', children: [] }] }), 'side')
})

test('a banner on the home page beats the site search and the footer; search is found in the top menu', async () => {
  const { homeMenu } = await import('../../src/lib/sitemap/mapper/routes.ts')
  const home = homeMenu([
    { url: 'https://wraps.test/collections/curvv', label: 'link', region: 'main' },
    { url: 'https://wraps.test/collections/curvv', label: 'Explore Curvv →', region: 'main' },
    { url: 'https://wraps.test/pages/contact', label: 'Contact', region: 'footer' },
  ])
  assert.deepEqual(home.nodes, [{ label: 'Explore Curvv', url: 'https://wraps.test/collections/curvv', children: [] }])
  const ms = [
    { region: 'header', nodes: [{ label: 'WHAT ARE YOU LOOKING FOR?', children: [] }] },
    { region: 'aside', nodes: ['Curvv', 'Privacy Policy', 'Terms of Service'].map((label) => ({ label, url: label === 'Curvv' ? 'https://wraps.test/collections/curvv' : 'https://wraps.test/p', children: [] })) },
    home,
  ]
  assert.equal(siteHasSearch([], ms), true)
  const r = routesFor(loc({ url: 'https://wraps.test/collections/curvv', title: 'Curvv' }), ms, { search: true })
  assert.deepEqual(r.map((x) => x.way), ['home', 'search', 'footer', 'link'])
  const c = chooseRoutes(r)!
  assert.equal(c.go.way, 'home')
  assert.match(sayRoute(c.go), /go to the home page \(the logo\) if not on it, then click "Explore Curvv"/)
})
