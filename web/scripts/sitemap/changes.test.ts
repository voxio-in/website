// Change detection across site types (docs/MAP_STORAGE_PLAN.md §2–4, §10b). Each scenario edits a mock
// site, maps it again, and checks the verdict: value change (root same, S same, V moved), structure change
// (root moves, only the right page differs), membership change, menus, live data, prose, staged maps.
// node --experimental-strip-types --no-warnings --test scripts/sitemap/changes.test.ts
import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import * as mock from './mock/sites.ts'
import { mapSite, type MapOptions } from '../../src/lib/sitemap/mapper/map.ts'
import { diffBy, diffLocations, remainingOf, toStored, type StoredMap } from '../../src/lib/sitemap/mapper/versioned.ts'

type Edit = { url: RegExp; edit: (body: string, hit: number) => string }
/** The mock web with some responses rewritten. `hit` counts requests per URL (for data that moves per request). */
function web(edits: Edit[] = [], delayMs = 0): typeof fetch {
  const base = mock.mockFetch(mock.ALL)
  const hits = new Map<string, number>()
  return (async (input: RequestInfo | URL, init?: RequestInit) => {
    if (delayMs) await new Promise((r) => setTimeout(r, delayMs))
    const res = await base(input, init)
    const url = String(input instanceof Request ? input.url : input)
    const mine = edits.filter((e) => e.url.test(url))
    if (!mine.length) return res
    const n = (hits.get(url) ?? 0) + 1
    hits.set(url, n)
    let body = await res.text()
    for (const e of mine) body = e.edit(body, n)
    return new Response(body, { status: res.status, headers: res.headers })
  }) as typeof fetch
}
const map = (site: mock.Site, f: typeof fetch, o: MapOptions = {}) => mapSite(site.origin, { fetch: f, deadlineMs: 30_000, ...o }).then(toStored)

/** What changed between two maps, in the terms the store uses. */
function verdict(a: StoredMap, b: StoredMap) {
  const d = diffLocations(a.locations, b.locations)
  const byKey = new Map(a.locations.map((l) => [l.key, l]))
  const touched = d.insert.map((l) => ({ l, old: byKey.get(l.key) }))
  return {
    root: a.rootHash === b.rootHash ? 'same' : 'moved',
    menus: a.menusHash === b.menusHash ? 'same' : 'moved',
    structure: touched.filter((t) => !t.old || t.old.structHash !== t.l.structHash).map((t) => new URL(t.l.url).pathname),
    values: touched.filter((t) => t.old && t.old.structHash === t.l.structHash && t.old.valueHash !== t.l.valueHash).map((t) => new URL(t.l.url).pathname),
    removed: d.close.filter((k) => !b.locations.some((l) => l.key === k)).map((k) => new URL(byKey.get(k)!.url).pathname),
    pages: diffBy(a.pages, b.pages, (p) => p.url).insert.map((p) => new URL(p.url).pathname),
    templates: diffBy(a.templates, b.templates, (t) => t.key).insert.map((t) => ({ key: t.key, struct: a.templates.find((x) => x.key === t.key)?.structHash === t.structHash ? 'same' : 'moved', members: a.templates.find((x) => x.key === t.key)?.memberHash === t.memberHash ? 'same' : 'moved' })),
  }
}
const uniq = (xs: string[]) => [...new Set(xs)]

describe('every mock site: deterministic', () => {
  for (const site of [mock.clinic, mock.university, mock.government, mock.shop, mock.docs]) {
    test(site.origin, async () => {
      const [a, b] = await Promise.all([map(site, web()), map(site, web())])
      assert.equal(a.rootHash, b.rootHash)
      const v = verdict(a, b)
      assert.deepEqual([v.structure, v.values, v.removed], [[], [], []])
    })
  }
})

describe('university', () => {
  const FEES = /jkr\.test\/admissions\/fee-structure$/
  let base: StoredMap
  test('baseline', async () => {
    base = await map(mock.university, web())
    assert.ok(base.locations.some((l) => /fee-structure$/.test(l.url) && l.state.some((s) => s.name === 'Hostel fees')))
  })
  test('fee value change → values only, on the fee page; root same', async () => {
    const v = verdict(base, await map(mock.university, web([{ url: FEES, edit: (h) => h.replace('₹1,10,000', '₹1,25,000') }])))
    assert.equal(v.root, 'same')
    assert.deepEqual(v.structure, [])
    assert.deepEqual(uniq(v.values), ['/admissions/fee-structure'])
  })
  test('new session year (2026-27 → 2027-28) in heading and PDF label → values, root same', async () => {
    const v = verdict(base, await map(mock.university, web([{ url: FEES, edit: (h) => h.replaceAll('2026-27', '2027-28') }])))
    assert.equal(v.root, 'same')
    // The PDF's own URL changed (Fee_Structure_2027-28.pdf), so it is a new document; the page's sections are values only.
    assert.deepEqual(v.structure.filter((p) => !p.endsWith('.pdf')), [])
  })
  test('eligibility 50% → 55% → value', async () => {
    const v = verdict(base, await map(mock.university, web([{ url: /eligibility$/, edit: (h) => h.replace('50% marks', '55% marks') }])))
    assert.equal(v.root, 'same')
    assert.deepEqual(uniq(v.values), ['/admissions/eligibility'])
  })
  test('prose edit → nothing structural', async () => {
    const v = verdict(base, await map(mock.university, web([{ url: /jkr\.test\/admissions$/, edit: (h) => h.replace('Everything about joining JKR.', 'All you need to know before you join JKR University.') }])))
    assert.equal(v.root, 'same')
    assert.deepEqual(v.structure, [])
  })
  test('new accordion → structure, fee page only', async () => {
    const v = verdict(base, await map(mock.university, web([{ url: FEES, edit: (h) => h.replace('<details><summary>Transport fees</summary>', '<details><summary>Scholarship fees</summary><p>Merit waiver up to ₹50,000.</p></details><details><summary>Transport fees</summary>') }])))
    assert.equal(v.root, 'moved')
    assert.deepEqual(uniq(v.structure), ['/admissions/fee-structure'])
    assert.deepEqual(v.pages, ['/admissions/fee-structure'])
  })
  test('renamed heading → structure', async () => {
    const v = verdict(base, await map(mock.university, web([{ url: FEES, edit: (h) => h.replace('<h2>Tuition fees</h2>', '<h2>Tuition and academic fees</h2>') }])))
    assert.equal(v.root, 'moved')
    assert.ok(v.structure.includes('/admissions/fee-structure'))
  })
  test('new fee row (a new label: value line) → structure', async () => {
    const v = verdict(base, await map(mock.university, web([{ url: FEES, edit: (h) => h.replace('<tr><td>MBA</td>', '<tr><td>BCA</td><td>₹60,000</td><td>₹1,20,000</td></tr><tr><td>MBA</td>') }])))
    assert.equal(v.root, 'moved')
    assert.deepEqual(uniq(v.structure), ['/admissions/fee-structure'])
  })
  test('new menu item → menus moved, root moved', async () => {
    const v = verdict(base, await map(mock.university, web([{ url: /jkr\.test\//, edit: (h) => h.replace('<li><a href="/admissions/scholarships">Scholarships</a></li>', '<li><a href="/admissions/scholarships">Scholarships</a></li><li><a href="/admissions/placements">Placements</a></li>') }])))
    assert.equal(v.menus, 'moved')
    assert.equal(v.root, 'moved')
  })
})

describe('shop', () => {
  const PRODUCT = /desithreads\.test\/products\/[\w-]+$/
  let base: StoredMap
  test('baseline: products are one template', async () => {
    base = await map(mock.shop, web())
    assert.ok(base.templates.some((t) => t.key.startsWith('/products/')))
  })
  test('live price and stock (different on every request) → root same', async () => {
    const live = (h: string, n: number) => h.replace(/₹(\d+)<\/span>/, (_m, p) => `₹${Number(p) + n * 13}</span> <span class="stock">Only ${7 - (n % 5)} left</span>`)
    const a = await map(mock.shop, web([{ url: PRODUCT, edit: live }]))
    const b = await map(mock.shop, web([{ url: PRODUCT, edit: (h, n) => live(h, n + 3) }]))
    const v = verdict(a, b)
    assert.equal(v.root, 'same')
    assert.deepEqual(v.structure, [])
    assert.ok(v.values.length > 0, 'prices moved as values')
    assert.ok(a.locations.filter((l) => /\/products\//.test(l.url) && l.contains.includes('price')).every((l) => l.volatility === 'live'))
  })
  test('a product delisted from the sitemap → membership only; template structure and root same', async () => {
    // Delisted: gone from the sitemap and from every grid that linked it.
    const unlist = (h: string) => h.replace(/<url><loc>https:\/\/desithreads\.test\/products\/indigo-cotton-kurta<\/loc>(?:<lastmod>[^<]*<\/lastmod>)?<\/url>/, '').replace(/<li class="grid__item"><a href="\/products\/indigo-cotton-kurta[^"]*">[^<]*<\/a><span class="price">[^<]*<\/span><\/li>/g, '')
    const v = verdict(base, await map(mock.shop, web([{ url: /desithreads\.test/, edit: unlist }, { url: /products\/indigo-cotton-kurta/, edit: () => '<html><body><h1>Not found</h1></body></html>' }])))
    const t = v.templates.find((x) => x.key.startsWith('/products/'))
    assert.equal(t?.members, 'moved')
    assert.equal(t?.struct, 'same', 'template structure')
    assert.deepEqual(v.structure.filter((p) => !p.includes('indigo-cotton-kurta')), [], 'no other place changed structure')
    assert.equal(v.root, 'same', `root; menus ${v.menus}; pages ${v.pages.join(',')}`)
  })
  test('every product page gets a Warranty tab → template structure moved', async () => {
    const v = verdict(base, await map(mock.shop, web([{ url: PRODUCT, edit: (h) => h.replace('<details><summary>Shipping', '<details><summary>Warranty</summary><p>1 year on stitching.</p></details><details><summary>Shipping') }])))
    assert.equal(v.root, 'moved')
    assert.equal(v.templates.find((x) => x.key.startsWith('/products/'))?.struct, 'moved')
  })
})

describe('clinic', () => {
  let base: StoredMap
  test('baseline', async () => {
    base = await map(mock.clinic, web())
  })
  test('rotating testimonial on the home page (prose, different per request) → root same', async () => {
    const quotes = ['Great doctors.', 'Very caring staff and quick reports.', 'Clean and on time.']
    const v = verdict(base, await map(mock.clinic, web([{ url: /sunrise-clinic\.test\/?$/, edit: (h, n) => h.replace('</main>', `<p class="testimonial">${quotes[n % 3]}</p></main>`) }])))
    assert.equal(v.root, 'same')
    assert.deepEqual(v.structure, [])
  })
  test('a new button on the pricing page → structure', async () => {
    const v = verdict(base, await map(mock.clinic, web([{ url: /\/pricing(\?|$)/, edit: (h) => h.replace('<div class="tab-content">', '<button>Pay online</button><div class="tab-content">') }])))
    assert.equal(v.root, 'moved')
    assert.ok(v.structure.every((p) => p === '/pricing'), v.structure.join(','))
  })
  test('consultation fee change → value on /pricing', async () => {
    const v = verdict(base, await map(mock.clinic, web([{ url: /\/pricing(\?|$)/, edit: (h) => h.replace('₹500 per visit', '₹650 per visit') }])))
    assert.equal(v.root, 'same')
    assert.deepEqual(uniq(v.values), ['/pricing'])
  })
})

describe('staged maps', () => {
  test('partial maps while fetching, each storable; the final map equals an unstaged map', async () => {
    const stages: { stored: StoredMap; done: number; menus: number; templates: number }[] = []
    const slow = web([], 25)
    const final = toStored(
      await mapSite(mock.university.origin, {
        fetch: slow,
        deadlineMs: 60_000,
        concurrency: 2,
        stageMs: 60,
        firstStagePages: 2,
        onStage: (partial, p) => {
          const r = remainingOf(partial, p, 150)
          stages.push({ stored: toStored(partial), done: r.done, menus: r.menus.length, templates: r.templates.length })
        },
      }),
    )
    assert.ok(stages.length >= 2, `stages: ${stages.length}`)
    assert.ok(stages[0]!.done < 1, 'first stage is partial')
    assert.ok(stages[0]!.menus + stages[0]!.templates > 0, 'it says what is left')
    assert.ok(stages.at(-1)!.stored.locations.length >= stages[0]!.stored.locations.length, 'stages grow')
    const plain = await map(mock.university, web())
    assert.equal(final.rootHash, plain.rootHash, 'staging does not change the final map')
  })
})
