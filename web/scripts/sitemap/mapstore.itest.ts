// Integration test for the versioned map store against the real DB (run after `prisma db push`).
// Uses a throwaway site "itest-<random>.voxio-test" and deletes it at the end.
// node --env-file=.env --experimental-strip-types --no-warnings --import ./scripts/sitemap/alias.mjs --test scripts/sitemap/mapstore.itest.ts
import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import * as mock from './mock/sites.ts'
import { mapSite } from '../../src/lib/sitemap/mapper/map.ts'
import { toStored } from '../../src/lib/sitemap/mapper/versioned.ts'
import { db } from '../../src/server/db.ts'
import { cleanup, loadVersion, mapFor, publish } from '../../src/server/sitemap/mapstore.server.ts'
import { handleReport } from '../../src/server/sitemap/update.server.ts'

const domain = `itest-${Math.random().toString(36).slice(2, 8)}.voxio-test`
const site = await db.site.create({ data: { domain } })
after(async () => {
  await db.mapUsage.deleteMany({ where: { scopeId: site.id } })
  await db.site.delete({ where: { id: site.id } })
  await db.$disconnect()
})

const clinicFetch = (edit?: (h: string) => string): typeof fetch => {
  const base = mock.mockFetch(mock.ALL)
  return (async (input: RequestInfo | URL, init?: RequestInit) => {
    const res = await base(input, init)
    const url = String(input instanceof Request ? input.url : input)
    if (!edit || !/sunrise-clinic\.test\/pricing\/?(\?|$)/.test(url)) return res
    return new Response(edit(await res.text()), { status: res.status, headers: res.headers })
  }) as typeof fetch
}
const htmlFetch = (f: typeof fetch) => async (u: string) => {
  const r = await f(u)
  return r.ok ? r.text() : null
}
const PRICING = 'https://sunrise-clinic.test/pricing'
const ADD_SECTION = (h: string) => h.replace('<div class="tab-content">', '<h2>Insurance accepted</h2><p>Star Health and HDFC Ergo cashless.</p><div class="tab-content">')

const v1map = toStored(await mapSite(mock.clinic.origin, { fetch: clinicFetch(), deadlineMs: 20_000 }))
const { id: mapId } = await mapFor(site.id)

test('first publish is v1; publishing the same map again is a no-op', async () => {
  const a = await publish(mapId, v1map, { all: true }, 'full-map')
  assert.equal(a.version, 1)
  const b = await publish(mapId, v1map, { all: true }, 'full-map')
  assert.equal(b.noop, true)
  assert.equal(b.version, 1)
  const v1 = await loadVersion(mapId, 1)
  assert.equal(v1!.locations.length, v1map.locations.length)
})

test('a report: first browser hash is recorded, the same hash again is known', async () => {
  const r1 = await handleReport({ siteId: site.id, url: PRICING, mapVersion: 1, oldHash: '0'.repeat(32), newHash: 'a'.repeat(32) }, htmlFetch(clinicFetch()))
  assert.equal(r1.status, 'recorded')
  const r2 = await handleReport({ siteId: site.id, url: PRICING, mapVersion: 1, oldHash: '0'.repeat(32), newHash: 'a'.repeat(32) }, htmlFetch(clinicFetch()))
  assert.equal(r2.status, 'known')
})

test('a browser differs but the server sees the same page: noise, no new version', async () => {
  const r = await handleReport({ siteId: site.id, url: PRICING, mapVersion: 1, oldHash: 'a'.repeat(32), newHash: 'b'.repeat(32) }, htmlFetch(clinicFetch()))
  assert.equal(r.status, 'noise')
  const m = await db.siteMap.findUniqueOrThrow({ where: { id: mapId } })
  assert.equal(m.currentVersion, 1)
})

test('the page really changed: v2 with only that page, v1 still readable as it was', async () => {
  const r = await handleReport({ siteId: site.id, url: PRICING, mapVersion: 1, oldHash: 'a'.repeat(32), newHash: 'c'.repeat(32) }, htmlFetch(clinicFetch(ADD_SECTION)))
  assert.deepEqual(r, { status: 'applied', version: 2 })
  const [v1, v2] = await Promise.all([loadVersion(mapId, 1), loadVersion(mapId, 2)])
  assert.ok(!v1!.locations.some((l) => l.heading === 'Insurance accepted'), 'v1 unchanged')
  assert.ok(v2!.locations.some((l) => l.heading === 'Insurance accepted'), 'v2 has the new place')
  assert.equal(v2!.locations.filter((l) => !/\/pricing$/.test(l.url)).length, v1!.locations.filter((l) => !/\/pricing$/.test(l.url)).length, 'other pages shared')
  const ver = await db.mapVersion.findUniqueOrThrow({ where: { mapId_version: { mapId, version: 2 } } })
  assert.equal(ver.reason, 'page')
  // The reporting browser's hash is now the page's.
  const known = await handleReport({ siteId: site.id, url: PRICING, mapVersion: 2, oldHash: 'a'.repeat(32), newHash: 'c'.repeat(32) }, htmlFetch(clinicFetch(ADD_SECTION)))
  assert.equal(known.status, 'known')
})

test('a burst of reports for one change: one update, the rest coalesce', async () => {
  const f = htmlFetch(clinicFetch((h) => ADD_SECTION(h).replace('<h2>Insurance accepted</h2>', '<h2>Insurance accepted</h2><h3>Cashless</h3>')))
  const rs = await Promise.all(Array.from({ length: 30 }, () => handleReport({ siteId: site.id, url: PRICING, mapVersion: 2, oldHash: 'c'.repeat(32), newHash: 'd'.repeat(32) }, f)))
  const applied = rs.filter((r) => r.status === 'applied')
  assert.equal(new Set(applied.map((r) => (r as { version: number }).version)).size, 1, 'one version')
  assert.ok(rs.every((r) => r.status === 'applied' || r.status === 'coalesced'), JSON.stringify([...new Set(rs.map((r) => r.status))]))
  const report = await db.mapReport.findUniqueOrThrow({ where: { mapId_url_newHash: { mapId, url: PRICING, newHash: 'd'.repeat(32) } } })
  assert.equal(report.reporters, 30)
})

test('two publishes at once: serialised, nothing lost', async () => {
  const before = (await db.siteMap.findUniqueOrThrow({ where: { id: mapId } })).currentVersion
  const cur = (await loadVersion(mapId, before))!
  const pageA = cur.locations.filter((l) => /\/contact$/.test(l.url))
  const pageB = cur.locations.filter((l) => /\/doctors$/.test(l.url))
  const bump = (ls: typeof pageA, s: string) => ls.map((l, i) => (i === 0 ? { ...l, summary: l.summary + s, structHash: l.structHash.replace(/.$/, s) } : l))
  const [x, y] = await Promise.all([
    publish(mapId, { locations: bump(pageA, '1'), pages: [] }, { urls: [pageA[0]!.url] }, 'page'),
    publish(mapId, { locations: bump(pageB, '2'), pages: [] }, { urls: [pageB[0]!.url] }, 'page'),
  ])
  assert.deepEqual([x.version, y.version].sort(), [before + 1, before + 2])
  const now = (await loadVersion(mapId, before + 2))!
  assert.ok(now.locations.some((l) => l.summary.endsWith('1')) && now.locations.some((l) => l.summary.endsWith('2')))
})

test('cleanup removes only rows no version >= keepFrom can read', async () => {
  const cur = (await db.siteMap.findUniqueOrThrow({ where: { id: mapId } })).currentVersion
  const before = (await loadVersion(mapId, cur))!.locations.length
  await cleanup(mapId, cur)
  const after = await db.mapLocation.count({ where: { mapId, OR: [{ toVersion: null }, { toVersion: { gt: cur } }] } })
  assert.equal(after, before)
})
