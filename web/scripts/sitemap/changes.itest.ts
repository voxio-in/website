// Change handling against the real DB: staged full maps, variants, budgets, unverifiable pages, report intake.
// Throwaway sites "itest-<random>.voxio-test", deleted at the end.
// node --env-file=.env --experimental-strip-types --no-warnings --import ./scripts/sitemap/alias.mjs --test scripts/sitemap/changes.itest.ts
import { after, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import * as mock from './mock/sites.ts'
import { db } from '../../src/server/db.ts'
import { loadVersion, mapFor, publish } from '../../src/server/sitemap/mapstore.server.ts'
import { acceptReport, handleReport, mapAndPublish, type MappingState } from '../../src/server/sitemap/update.server.ts'
import { mapSite } from '../../src/lib/sitemap/mapper/map.ts'
import { toStored } from '../../src/lib/sitemap/mapper/versioned.ts'

const made: string[] = []
const newSite = async () => {
  const s = await db.site.create({ data: { domain: `itest-${Math.random().toString(36).slice(2, 8)}.voxio-test` } })
  made.push(s.id)
  return s
}
after(async () => {
  await db.mapUsage.deleteMany({ where: { scopeId: { in: made } } })
  await db.mapBudget.deleteMany({ where: { scopeId: { in: made } } })
  await db.site.deleteMany({ where: { id: { in: made } } })
  await db.$disconnect()
})

const slowWeb = (ms: number): typeof fetch => {
  const base = mock.mockFetch(mock.ALL)
  return (async (i: RequestInfo | URL, n?: RequestInit) => {
    await new Promise((r) => setTimeout(r, ms))
    return base(i, n)
  }) as typeof fetch
}
const pageFetch = (edit?: (h: string) => string) => async (u: string) => {
  const r = await mock.mockFetch(mock.ALL)(u)
  if (!r.ok) return null
  const t = await r.text()
  return edit && /\/pricing$/.test(u) ? edit(t) : t
}
const PRICING = 'https://sunrise-clinic.test/pricing'
const H = (c: string) => c.repeat(32)

describe('staged full map', () => {
  test('stage versions while mapping, then the final one; a pinned stage stays readable', async () => {
    const site = await newSite()
    const out = await mapAndPublish({ siteId: site.id }, mock.university.origin, { fetch: slowWeb(25), concurrency: 2, stageMs: 60, firstStagePages: 2 })
    assert.ok(out && out.version >= 2, `final version ${out?.version}`)
    const { id } = await mapFor(site.id)
    const versions = await db.mapVersion.findMany({ where: { mapId: id }, orderBy: { version: 'asc' } })
    const stages = versions.filter((v) => v.reason === 'stage')
    assert.ok(stages.length >= 1, 'at least one stage published')
    assert.equal(versions.at(-1)!.reason, 'full-map')
    const firstRemaining = stages[0]!.remaining as { done: number; menus: string[]; templates: string[] }
    assert.ok(firstRemaining.done < 1 && firstRemaining.menus.length + firstRemaining.templates.length > 0, 'a stage says what is left')
    assert.equal((versions.at(-1)!.remaining as { done: number }).done, 1)
    const m = await db.siteMap.findUniqueOrThrow({ where: { id } })
    const mapping = m.mapping as unknown as MappingState
    assert.equal(mapping.state, 'done')
    assert.equal(mapping.version, m.currentVersion)
    const [stage1, last] = await Promise.all([loadVersion(id, stages[0]!.version), loadVersion(id, m.currentVersion)])
    assert.ok(stage1!.locations.length > 0 && stage1!.locations.length <= last!.locations.length, 'stage readable, final has more or equal')
    // The final stored map is the unstaged map.
    const plain = toStored(await mapSite(mock.university.origin, { fetch: mock.mockFetch(mock.ALL), deadlineMs: 30_000 }))
    assert.equal(m.rootHash, plain.rootHash)
  })
  test('a second call while one runs joins it', async () => {
    const site = await newSite()
    const a = mapAndPublish({ siteId: site.id }, mock.clinic.origin, { fetch: slowWeb(5) })
    const b = mapAndPublish({ siteId: site.id }, mock.clinic.origin, { fetch: slowWeb(5) })
    assert.equal(a, b)
    await a
  })
})

describe('reports', async () => {
  const site = await newSite()
  const { id: mapId } = await mapFor(site.id)
  await publish(mapId, toStored(await mapSite(mock.clinic.origin, { fetch: mock.mockFetch(mock.ALL), deadlineMs: 20_000 })), { all: true }, 'full-map')
  const report = (oldHash: string, newHash: string, f = pageFetch()) => handleReport({ siteId: site.id, url: PRICING, mapVersion: 1, oldHash, newHash }, f)
  const pageRow = () => db.mapPage.findFirstOrThrow({ where: { mapId, url: PRICING, toVersion: null } })

  test('unknown page and first hash', async () => {
    assert.equal((await handleReport({ siteId: site.id, url: 'https://sunrise-clinic.test/nope', mapVersion: 1, oldHash: H('0'), newHash: H('1') }, pageFetch())).status, 'unknown-page')
    assert.equal((await report(H('0'), H('a'))).status, 'recorded')
  })
  test('A/B variant: the server reads the same page; from 3 browsers the hash is accepted', async () => {
    assert.equal((await report(H('a'), H('b'))).status, 'noise')
    assert.equal((await report(H('a'), H('b'))).status, 'coalesced')
    assert.equal((await report(H('a'), H('b'))).status, 'variant')
    assert.equal((await report(H('a'), H('b'))).status, 'known', 'variant B is now a known hash')
    assert.equal((await report(H('b'), H('a'))).status, 'known', 'and A still is')
    assert.equal((await pageRow()).state, 'variant')
  })
  test('page cannot be read (fetch fails): unverified, page marked may-have-changed, no version', async () => {
    const before = (await db.siteMap.findUniqueOrThrow({ where: { id: mapId } })).currentVersion
    assert.equal((await report(H('a'), H('c'), async () => null)).status, 'unverified')
    assert.equal((await pageRow()).state, 'may-have-changed')
    assert.equal((await db.siteMap.findUniqueOrThrow({ where: { id: mapId } })).currentVersion, before)
    // A browser with the map's hash again clears it.
    assert.equal((await report(H('c'), H('a'))).status, 'known')
    assert.equal((await pageRow()).state, 'ok')
  })
  test('over budget: the real change waits, page marked; when the cap lifts the same report applies', async () => {
    await db.mapBudget.create({ data: { scope: 'site', scopeId: site.id, pageUpdatesHour: 0 } })
    const changed = pageFetch((h) => h.replace('<div class="tab-content">', '<h2>Insurance accepted</h2><p>Cashless.</p><div class="tab-content">'))
    assert.equal((await report(H('a'), H('d'), changed)).status, 'over-budget')
    assert.equal((await pageRow()).state, 'may-have-changed')
    await db.mapBudget.update({ where: { scope_scopeId: { scope: 'site', scopeId: site.id } }, data: { pageUpdatesHour: null } })
    const r = await report(H('a'), H('d'), changed)
    assert.equal(r.status, 'applied')
    const now = (await loadVersion(mapId, (r as { version: number }).version))!
    assert.ok(now.locations.some((l) => l.heading === 'Insurance accepted'))
    assert.equal((await pageRow()).state, 'ok')
  })
  test('a page rendered by a browser at map time is never re-read by fetch: unverified', async () => {
    const row = await db.mapPage.findFirstOrThrow({ where: { mapId, toVersion: null, url: { not: PRICING } } })
    await db.mapPage.update({ where: { id: row.id }, data: { rendered: true, clientHash: H('e') } })
    const { invalidate } = await import('../../src/server/sitemap/mapstore.server.ts')
    invalidate(mapId)
    const r = await handleReport({ siteId: site.id, url: row.url, mapVersion: 1, oldHash: H('e'), newHash: H('f') }, pageFetch())
    assert.equal(r.status, 'unverified')
  })
})

describe('report intake (POST /api/site-map-changed)', () => {
  const base = { flowKey: 'no-such-flow', origin: 'https://sunrise-clinic.test', url: PRICING, mapVersion: 1, oldHash: H('a'), newHash: H('b') }
  test('bad bodies are refused before any lookup', async () => {
    assert.equal((await acceptReport({ ...base, newHash: 'not-a-hash' })).reason, 'body')
    assert.equal((await acceptReport({ ...base, mapVersion: 1.5 })).reason, 'body')
    assert.equal((await acceptReport({ ...base, url: 'not a url' })).reason, 'url')
  })
  test('a page on another host than the calling page is refused', async () => {
    assert.equal((await acceptReport({ ...base, origin: 'https://evil.test' })).reason, 'origin')
    assert.equal((await acceptReport({ ...base, origin: null })).reason, 'origin')
  })
  test('reserved hosts (.test) are not sites; an unknown flow key on a real host is refused', async () => {
    assert.equal((await acceptReport(base)).reason, 'domain')
    assert.equal((await acceptReport({ ...base, origin: 'https://www.example.org', url: 'https://www.example.org/fees' })).reason, 'flow')
  })
})
