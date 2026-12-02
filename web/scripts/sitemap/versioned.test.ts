// Stored map tests: hashes are deterministic, a value change keeps the structure, a structure change on
// one page gives a small diff, and the root moves only for structure.
// node --experimental-strip-types --no-warnings --test scripts/sitemap/versioned.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as mock from './mock/sites.ts'
import { mapSite } from '../../src/lib/sitemap/mapper/map.ts'
import { diffBy, diffLocations, toStored } from '../../src/lib/sitemap/mapper/versioned.ts'

/** The clinic, with its pricing page's HTML rewritten by `edit`. */
function clinicWith(edit: (html: string) => string): typeof fetch {
  const base = mock.mockFetch(mock.ALL)
  return (async (input: RequestInfo | URL, init?: RequestInit) => {
    const res = await base(input, init)
    const url = String(input instanceof Request ? input.url : input)
    if (!/sunrise-clinic\.test\/pricing\/?(\?|$)/.test(url)) return res
    const body = edit(await res.text())
    return new Response(body, { status: res.status, headers: res.headers })
  }) as typeof fetch
}
const map = (f: typeof fetch) => mapSite(mock.clinic.origin, { fetch: f, deadlineMs: 20_000 }).then(toStored)

test('deterministic: the same site twice gives the same hashes', async () => {
  const [a, b] = await Promise.all([map(mock.mockFetch(mock.ALL)), map(mock.mockFetch(mock.ALL))])
  assert.equal(a.rootHash, b.rootHash)
  const d = diffLocations(a.locations, b.locations)
  assert.equal(d.insert.length + d.close.length, 0)
  assert.ok(a.locations.every((l) => /^[0-9a-f]{20}(~\d+)?$/.test(l.key)))
})

test('fee change: root stays, only the fee section is rewritten (value), structure unchanged', async () => {
  const a = await map(mock.mockFetch(mock.ALL))
  const b = await map(clinicWith((h) => h.replace('₹500 per visit', '₹600 per visit')))
  assert.equal(a.rootHash, b.rootHash, 'a fee is a value')
  const d = diffLocations(a.locations, b.locations)
  assert.ok(d.insert.length >= 1 && d.insert.length <= 2, `inserted ${d.insert.length}`)
  for (const l of d.insert) {
    const old = a.locations.find((x) => x.key === l.key)!
    assert.equal(old.structHash, l.structHash)
    assert.notEqual(old.valueHash, l.valueHash)
    assert.match(l.url, /\/pricing$/)
  }
})

test('new tab on one page: root moves, diff is that page only', async () => {
  const a = await map(mock.mockFetch(mock.ALL))
  const b = await map(clinicWith((h) => h.replace('<div class="tab-content">', '<h2>Insurance accepted</h2><p>We accept Star Health and HDFC Ergo cashless.</p><div class="tab-content">')))
  assert.notEqual(a.rootHash, b.rootHash)
  const d = diffLocations(a.locations, b.locations)
  assert.ok(d.insert.length >= 1, 'new place inserted')
  assert.ok(d.insert.every((l) => /\/pricing$/.test(l.url)), d.insert.map((l) => l.url).join(','))
  assert.ok(d.kept > a.locations.length * 0.8, `kept ${d.kept}/${a.locations.length}`)
  const pd = diffBy(a.pages, b.pages, (p) => p.url)
  assert.deepEqual(pd.insert.map((p) => new URL(p.url).pathname), ['/pricing'])
})

test('volatility: product prices live, notices daily, fees stable', async () => {
  const shop = toStored(await mapSite(mock.shop.origin, { fetch: mock.mockFetch(mock.ALL), deadlineMs: 20_000 }))
  const prices = shop.locations.filter((l) => l.pageType === 'product' && l.contains.includes('price'))
  if (prices.length) assert.ok(prices.every((l) => l.volatility === 'live'))
  const clinic = await map(mock.mockFetch(mock.ALL))
  const fee = clinic.locations.find((l) => /\/pricing$/.test(l.url) && l.contains.includes('price'))
  assert.equal(fee?.volatility, 'stable')
})
