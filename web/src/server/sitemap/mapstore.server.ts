// Versioned site map store (docs/MAP_STORAGE_PLAN.md §6–8).
// - publish(): under a per-site advisory lock, diff the new rows against the current version, close the
//   changed rows, insert the new ones, record the version and move `currentVersion`, all in one
//   transaction. Readers see a whole version or none of it.
// - loadVersion(): a call pins one version for its whole length; a published version never changes, so
//   it is cached by (map, version) without expiry worries.
// - cleanup(): closed rows no call can still be reading are deleted.

import { db, withDb } from '#/server/db'
import type { Prisma } from '@prisma/client'
import type { Location } from '#/lib/sitemap/mapper/locate'
import { hash, rootHash, type Hash } from '#/lib/sitemap/mapper/hash'
import { diffBy, diffLocations, type StoredLocation, type StoredMap, type StoredPage, type StoredTemplate } from '#/lib/sitemap/mapper/versioned'

type Tx = Prisma.TransactionClient

/** What one publish replaces: the whole map, or only the given pages (and their locations). */
export type Scope = { all: true } | { urls: string[] }

export type Published = { version: number; rootHash: Hash; changed: { added: number; removed: number; updated: number; kept: number }; noop: boolean }

const live = (v: number) => ({ fromVersion: { lte: v }, OR: [{ toVersion: null }, { toVersion: { gt: v } }] })
const current = { toVersion: null }

/** The map row for a site, created empty on first use. */
export async function mapFor(siteId: string) {
  return withDb(() => db.siteMap.upsert({ where: { siteId }, create: { siteId }, update: {} }))
}

const locRow = (mapId: string, v: number, l: StoredLocation) => ({
  mapId,
  fromVersion: v,
  key: l.key,
  kind: l.kind,
  url: l.url,
  title: l.title,
  pageType: l.pageType,
  templateKey: l.template ?? null,
  navPath: l.navPath,
  headingPath: l.headingPath,
  heading: l.heading,
  state: l.state as unknown as Prisma.InputJsonValue,
  anchors: l.anchors as unknown as Prisma.InputJsonValue,
  contains: l.contains,
  actions: l.actions as unknown as Prisma.InputJsonValue,
  docs: l.docs as unknown as Prisma.InputJsonValue,
  summary: l.summary,
  about: l.about ?? null,
  terms: l.terms.slice(0, 1500),
  flags: [l.everyPage ? 'everyPage' : '', l.inferred ? 'inferred' : '', l.rendered ? 'rendered' : ''].filter(Boolean),
  lang: l.lang ?? null,
  structHash: l.structHash,
  valueHash: l.valueHash,
  volatility: l.volatility,
})

type LocRow = ReturnType<typeof locRow> & { valueChanges?: number }
const fromLocRow = (r: LocRow & { id?: string }): StoredLocation => ({
  id: r.key,
  key: r.key,
  kind: r.kind as Location['kind'],
  url: r.url,
  title: r.title,
  pageType: r.pageType as Location['pageType'],
  ...(r.templateKey ? { template: r.templateKey } : {}),
  navPath: r.navPath,
  headingPath: r.headingPath,
  heading: r.heading,
  state: r.state as unknown as Location['state'],
  anchors: r.anchors as unknown as Location['anchors'],
  contains: r.contains as Location['contains'],
  summary: r.summary,
  actions: r.actions as unknown as Location['actions'],
  docs: r.docs as unknown as Location['docs'],
  ...(r.flags.includes('everyPage') ? { everyPage: true } : {}),
  ...(r.flags.includes('inferred') ? { inferred: true } : {}),
  ...(r.flags.includes('rendered') ? { rendered: true } : {}),
  ...(r.lang ? { lang: r.lang } : {}),
  ...(r.about ? { about: r.about } : {}),
  terms: r.terms,
  structHash: r.structHash,
  valueHash: r.valueHash,
  volatility: r.volatility as StoredLocation['volatility'],
})

const pageRow = (mapId: string, v: number, p: StoredPage) => ({ mapId, fromVersion: v, url: p.url, templateKey: p.templateKey ?? null, outcome: p.outcome, rendered: p.rendered, serverHash: p.serverHash })
const tplRow = (mapId: string, v: number, t: StoredTemplate) => ({ mapId, fromVersion: v, key: t.key, pageType: t.pageType, structHash: t.structHash, memberHash: t.memberHash, members: t.members })
const asPage = (r: { url: string; templateKey: string | null; outcome: string; rendered: boolean; serverHash: string | null }): StoredPage => ({ url: r.url, ...(r.templateKey ? { templateKey: r.templateKey } : {}), outcome: r.outcome, rendered: r.rendered, serverHash: r.serverHash })
const asTpl = (r: { key: string; pageType: string; structHash: string; memberHash: string; members: number }): StoredTemplate => ({ key: r.key, pageType: r.pageType as StoredTemplate['pageType'], structHash: r.structHash, memberHash: r.memberHash, members: r.members })

/**
 * Publish `next` as a new version. With `{urls}`, only those pages' rows are compared and replaced (the
 * rest of the map is shared); templates and menus are replaced only when `next` carries them.
 * Nothing changed → no new version (`noop`).
 */
export async function publish(mapId: string, next: Partial<StoredMap> & Pick<StoredMap, 'locations' | 'pages'>, scope: Scope, reason: string, meta: { remaining?: unknown } = {}): Promise<Published> {
  return withDb(() =>
    db.$transaction(
      async (tx: Tx) => {
        // One publisher per site at a time; a second waits here and diffs against the newer version.
        await tx.$executeRaw`select pg_advisory_xact_lock(hashtext(${'site-map:' + mapId}))`
        const map = await tx.siteMap.findUniqueOrThrow({ where: { id: mapId } })
        const v = map.currentVersion
        const nv = v + 1
        const urls = 'urls' in scope ? scope.urls : null
        const where = urls ? { mapId, ...current, url: { in: urls } } : { mapId, ...current }

        const oldLocs = (await tx.mapLocation.findMany({ where })) as unknown as LocRow[]
        const nextLocs = urls ? next.locations.filter((l) => urls.includes(l.url)) : next.locations
        const dl = diffLocations(oldLocs.map(fromLocRow), nextLocs)
        const oldPages = await tx.mapPage.findMany({ where })
        const nextPages = urls ? next.pages.filter((p) => urls.includes(p.url)) : next.pages
        const dp = diffBy(oldPages.map(asPage), nextPages, (p) => p.url)
        const oldTpls = next.templates ? await tx.mapTemplate.findMany({ where: { mapId, ...current } }) : []
        const dt = next.templates ? diffBy(oldTpls.map(asTpl), next.templates, (t) => t.key) : { close: [], insert: [], kept: 0 }
        const lastVersion = v ? await tx.mapVersion.findUnique({ where: { mapId_version: { mapId, version: v } } }) : null
        const menusChanged = !!next.menusHash && next.menusHash !== lastVersion?.menusHash

        if (v && !dl.close.length && !dl.insert.length && !dp.close.length && !dp.insert.length && !dt.close.length && !dt.insert.length && !menusChanged) {
          return { version: v, rootHash: map.rootHash, changed: { added: 0, removed: 0, updated: 0, kept: dl.kept }, noop: true }
        }

        // Values that moved on a place whose structure did not: count it, and learn volatility (§4).
        const valueMoved = new Map<string, number>()
        for (const o of oldLocs) {
          const n = nextLocs.find((x) => x.key === o.key)
          if (n && n.structHash === o.structHash && n.valueHash !== o.valueHash) valueMoved.set(o.key, (o.valueChanges ?? 0) + 1)
        }

        if (dl.close.length) await tx.mapLocation.updateMany({ where: { mapId, ...current, key: { in: dl.close } }, data: { toVersion: nv } })
        if (dl.insert.length) {
          await tx.mapLocation.createMany({
            data: dl.insert.map((l) => {
              const changes = valueMoved.get(l.key) ?? oldLocs.find((o) => o.key === l.key)?.valueChanges ?? 0
              // A stable place whose values moved 3+ times is daily; the next learned step (live) needs two quick reads.
              const volatility = l.volatility === 'stable' && changes >= 3 ? 'daily' : l.volatility
              return { ...locRow(mapId, nv, { ...l, volatility }), valueChanges: changes }
            }),
          })
        }
        if (dp.close.length) await tx.mapPage.updateMany({ where: { mapId, ...current, url: { in: dp.close } }, data: { toVersion: nv } })
        if (dp.insert.length) {
          // The browser-side hash and variant state belong to the page, not to one read of it: carry them over.
          const keep = new Map(oldPages.map((p) => [p.url, p]))
          await tx.mapPage.createMany({ data: dp.insert.map((p) => ({ ...pageRow(mapId, nv, p), clientHash: keep.get(p.url)?.clientHash ?? null, altHashes: keep.get(p.url)?.altHashes ?? [], state: 'ok' })) })
        }
        if (dt.close.length) await tx.mapTemplate.updateMany({ where: { mapId, ...current, key: { in: dt.close } }, data: { toVersion: nv } })
        if (dt.insert.length) await tx.mapTemplate.createMany({ data: dt.insert.map((t) => tplRow(mapId, nv, t)) })

        // Root over the version as it now stands (§3): menus + site chrome, template S, one-off pages' S.
        const [pagesNow, tplsNow, chromeNow] = await Promise.all([
          tx.mapPage.findMany({ where: { mapId, ...current }, select: { url: true, serverHash: true, templateKey: true } }),
          tx.mapTemplate.findMany({ where: { mapId, ...current }, select: { structHash: true } }),
          tx.mapLocation.findMany({ where: { mapId, ...current, flags: { has: 'everyPage' } }, select: { structHash: true } }),
        ])
        const menusHash = next.menusHash ?? lastVersion?.menusHash ?? ''
        const root = rootHash(
          hash([menusHash, hash(chromeNow.map((c: { structHash: string }) => c.structHash).sort())]),
          tplsNow.map((t: { structHash: string }) => t.structHash),
          pagesNow.filter((p: { templateKey: string | null; serverHash: string | null }) => !p.templateKey && p.serverHash).map((p: { serverHash: string | null }) => p.serverHash!),
        )
        const changed = { added: dl.insert.length - dl.close.filter((k) => dl.insert.some((l) => l.key === k)).length, removed: dl.close.filter((k) => !dl.insert.some((l) => l.key === k)).length, updated: dl.close.filter((k) => dl.insert.some((l) => l.key === k)).length, kept: dl.kept }
        await tx.mapVersion.create({
          data: {
            mapId,
            version: nv,
            rootHash: root,
            menusHash,
            menus: (next.menus ?? lastVersion?.menus ?? []) as unknown as Prisma.InputJsonValue,
            reason,
            changed: { ...changed, pages: dp.insert.map((p) => p.url).slice(0, 50) } as unknown as Prisma.InputJsonValue,
            ...(meta.remaining ? { remaining: meta.remaining as Prisma.InputJsonValue } : {}),
          },
        })
        await tx.siteMap.update({
          where: { id: mapId },
          data: {
            currentVersion: nv,
            rootHash: root,
            ...(next.lang !== undefined ? { lang: next.lang } : {}),
            ...(next.coverage ? { coverage: next.coverage as unknown as Prisma.InputJsonValue } : {}),
            ...('all' in scope ? { mappedAt: new Date() } : {}),
          },
        })
        return { version: nv, rootHash: root, changed, noop: false }
      },
      { timeout: 120_000, maxWait: 30_000 },
    ),
  )
}

export type LoadedVersion = { mapId: string; version: number; rootHash: Hash; lang: string; menus: unknown; pages: (StoredPage & { clientHash: string | null; altHashes: string[]; state: string })[]; locations: StoredLocation[] }

const cache = new Map<string, { at: number; v: LoadedVersion }>()
const CACHE_MS = 10 * 60_000

/** One version, whole. Published versions never change, so the cache only expires to free memory. */
export async function loadVersion(mapId: string, version: number): Promise<LoadedVersion | null> {
  const k = `${mapId}:${version}`
  const hit = cache.get(k)
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.v
  const [ver, pages, locs, map] = await withDb(() =>
    Promise.all([
      db.mapVersion.findUnique({ where: { mapId_version: { mapId, version } } }),
      db.mapPage.findMany({ where: { mapId, ...live(version) } }),
      db.mapLocation.findMany({ where: { mapId, ...live(version) } }),
      db.siteMap.findUnique({ where: { id: mapId }, select: { lang: true } }),
    ]),
  )
  if (!ver) return null
  const out: LoadedVersion = {
    mapId,
    version,
    rootHash: ver.rootHash,
    lang: map?.lang ?? '',
    menus: ver.menus,
    pages: pages.map((p: Parameters<typeof asPage>[0] & { clientHash: string | null; altHashes: string[]; state: string }) => ({ ...asPage(p), clientHash: p.clientHash, altHashes: p.altHashes, state: p.state })),
    locations: (locs as unknown as LocRow[]).map(fromLocRow),
  }
  cache.set(k, { at: Date.now(), v: out })
  if (cache.size > 200) for (const [ck, cv] of cache) if (Date.now() - cv.at > CACHE_MS) cache.delete(ck)
  return out
}

/** The version a new call should pin, and its rows. */
export async function loadCurrent(siteId: string): Promise<LoadedVersion | null> {
  const map = await withDb(() => db.siteMap.findUnique({ where: { siteId }, select: { id: true, currentVersion: true } }))
  return map && map.currentVersion ? loadVersion(map.id, map.currentVersion) : null
}

/** Delete rows closed at or before `keepFrom` (the oldest version a running call may still read). */
export async function cleanup(mapId: string, keepFrom: number) {
  const where = { mapId, toVersion: { lte: keepFrom } }
  const [l, p, t] = await withDb(() => Promise.all([db.mapLocation.deleteMany({ where }), db.mapPage.deleteMany({ where }), db.mapTemplate.deleteMany({ where })]))
  return { locations: l.count, pages: p.count, templates: t.count }
}

/** A browser reported this page's hash for the first time: record it (not a change). Same version, no publish. */
export async function recordClientHash(mapId: string, url: string, clientHash: string) {
  await withDb(() => db.mapPage.updateMany({ where: { mapId, url, ...current, clientHash: null }, data: { clientHash } }))
  invalidate(mapId)
}

/** Page flags (client hash, state) change in place on current rows: cached versions of this map are dropped. */
export function invalidate(mapId: string) {
  for (const k of cache.keys()) if (k.startsWith(mapId + ':')) cache.delete(k)
}

/** The reporting browser's hash becomes the page's hash in the current version. */
export async function setClientHash(mapId: string, url: string, clientHash: string) {
  await withDb(() => db.mapPage.updateMany({ where: { mapId, url, ...current }, data: { clientHash, state: 'ok' } }))
  invalidate(mapId)
}

/** Mark a page "may have changed" (or clear it) in place: a flag on the current row, not a new version. */
export async function setPageState(mapId: string, url: string, state: 'ok' | 'variant' | 'may-have-changed', alt?: string) {
  await withDb(() =>
    db.mapPage.updateMany({ where: { mapId, url, ...current }, data: { state, ...(alt ? { altHashes: { push: alt } } : {}) } }),
  )
  for (const k of cache.keys()) if (k.startsWith(mapId + ':')) cache.delete(k)
}
