// Change reports and map updates (docs/MAP_STORAGE_PLAN.md §5–6).
// A browser (SDK / extension) whose page hash differs from its session's map sends one report. Here:
//   known hash (the map's, or an accepted A/B variant)  → nothing
//   first browser hash for the page                     → recorded, not a change
//   same change already queued / running / applied      → counted (coalesced), nothing else
//   A↔B flipping                                        → marked variant, both hashes accepted
//   over a site / user / org budget                     → page marked "may have changed" (she reads it live)
//   otherwise: the SERVER reads the page itself. Same structure as the map → client noise (an extension,
//   a banner). Different → a new version with that page's rows; running calls keep theirs.
// The client never supplies map content: only "something changed here".

import { db, withDb } from '#/server/db'
import type { Prisma } from '@prisma/client'
import { mapSite, type MapOptions } from '#/lib/sitemap/mapper/map'
import { httpFetchHtml, readPage, type FetchHtml } from '#/lib/sitemap/mapper/ondemand'
import { itemNamesOf, pageStructure, remainingOf, storeLocations, toStored } from '#/lib/sitemap/mapper/versioned'
import { loadVersion, mapFor, publish, recordClientHash, setClientHash, setPageState, type Published } from '#/server/sitemap/mapstore.server'

export type Report = { siteId: string; userId?: string | null; orgId?: string | null; url: string; mapVersion: number; oldHash: string; newHash: string }
export type ReportResult =
  | { status: 'known' | 'recorded' | 'coalesced' | 'variant' | 'over-budget' | 'noise' | 'unverified' | 'unknown-page' | 'no-map' }
  | { status: 'applied'; version: number }

// ── budgets (MapBudget rows override these defaults; null = no cap) ──
const DEFAULTS = {
  site: { pageUpdatesHour: 20, pageUpdatesDay: 200, fullMapsDay: 3 },
  verifiedSite: { pageUpdatesHour: 100, pageUpdatesDay: 2000, fullMapsDay: 10 },
  user: { pageUpdatesHour: null, pageUpdatesDay: null, fullMapsDay: null },
  org: { pageUpdatesHour: null, pageUpdatesDay: null, fullMapsDay: null },
} as const
type Scope = 'site' | 'user' | 'org'
type Work = 'pageUpdates' | 'fullMaps'

const hourOf = (d = new Date()) => new Date(Math.floor(d.getTime() / 3_600_000) * 3_600_000)

async function limits(scope: Scope, scopeId: string, verified: boolean) {
  const row = await withDb(() => db.mapBudget.findUnique({ where: { scope_scopeId: { scope, scopeId } } }))
  const d = scope === 'site' ? (verified ? DEFAULTS.verifiedSite : DEFAULTS.site) : DEFAULTS[scope]
  return {
    pageUpdatesHour: row ? row.pageUpdatesHour : d.pageUpdatesHour,
    pageUpdatesDay: row ? row.pageUpdatesDay : d.pageUpdatesDay,
    fullMapsDay: row ? row.fullMapsDay : d.fullMapsDay,
  }
}

async function used(scope: Scope, scopeId: string, work: Work, sinceMs: number) {
  const rows = await withDb(() => db.mapUsage.findMany({ where: { scope, scopeId, window: { gte: hourOf(new Date(Date.now() - sinceMs + 3_600_000)) } }, select: { pageUpdates: true, fullMaps: true } }))
  return rows.reduce((s: number, r: { pageUpdates: number; fullMaps: number }) => s + r[work], 0)
}

/** Every scope the work counts against: the site, and the account (user, org) whose flow reported it. */
const scopesOf = (r: { siteId: string; userId?: string | null; orgId?: string | null }) =>
  [['site', r.siteId], ...(r.userId ? [['user', r.userId]] : []), ...(r.orgId ? [['org', r.orgId]] : [])] as [Scope, string][]

/** True when every scope still has room for one more unit of `work`. */
export async function withinBudget(r: { siteId: string; userId?: string | null; orgId?: string | null }, work: Work, verified = false) {
  for (const [scope, id] of scopesOf(r)) {
    const l = await limits(scope, id, verified)
    if (work === 'pageUpdates') {
      if (l.pageUpdatesHour != null && (await used(scope, id, work, 3_600_000)) >= l.pageUpdatesHour) return false
      if (l.pageUpdatesDay != null && (await used(scope, id, work, 86_400_000)) >= l.pageUpdatesDay) return false
    } else if (l.fullMapsDay != null && (await used(scope, id, work, 86_400_000)) >= l.fullMapsDay) return false
  }
  return true
}

/** Records work for every scope (also uncapped ones, so caps can be set later from real numbers). */
export async function spend(r: { siteId: string; userId?: string | null; orgId?: string | null }, add: { pageUpdates?: number; fullMaps?: number; fetches?: number; llmCalls?: number; usd?: number }) {
  const window = hourOf()
  for (const [scope, scopeId] of scopesOf(r)) {
    await withDb(() =>
      db.mapUsage.upsert({
        where: { scope_scopeId_window: { scope, scopeId, window } },
        create: { scope, scopeId, window, pageUpdates: add.pageUpdates ?? 0, fullMaps: add.fullMaps ?? 0, fetches: add.fetches ?? 0, llmCalls: add.llmCalls ?? 0, usd: add.usd ?? 0 },
        update: { pageUpdates: { increment: add.pageUpdates ?? 0 }, fullMaps: { increment: add.fullMaps ?? 0 }, fetches: { increment: add.fetches ?? 0 }, llmCalls: { increment: add.llmCalls ?? 0 }, usd: { increment: add.usd ?? 0 } },
      }),
    )
  }
}

// ── full map (first map, or a redesign), published in stages (§10b) ──
const fullRunning = new Map<string, Promise<Published | null>>()

export type MappingState = { state: 'running' | 'done' | 'failed'; startedAt: string; doneAt?: string; stage: number; version?: number; fetched: number; known: number; etaS: number | null; error?: string }

/** Map the whole site. While it runs, a partial map is published every `stageMs` (calls move up to each);
 *  the final map is the last version. One mapping per site at a time. */
export function mapAndPublish(r: { siteId: string; userId?: string | null; orgId?: string | null }, origin: string, opts: MapOptions = {}, reason = 'full-map') {
  const running = fullRunning.get(r.siteId)
  if (running) return running
  const job = (async () => {
    if (!(await withinBudget(r, 'fullMaps'))) return null
    const { id } = await mapFor(r.siteId)
    const startedAt = new Date().toISOString()
    const maxPages = opts.maxPages ?? 150
    const setMapping = (m: MappingState) => withDb(() => db.siteMap.update({ where: { id }, data: { mapping: m as unknown as Prisma.InputJsonValue } }))
    await setMapping({ state: 'running', startedAt, stage: 0, fetched: 0, known: 0, etaS: null })
    try {
      const map = await mapSite(origin, {
        maxPages,
        // Staged: no time cut; the page cap and budgets bound the work.
        deadlineMs: 15 * 60_000,
        stageMs: 45_000,
        ...opts,
        onStage: async (partial, p) => {
          const stored = toStored(partial)
          const remaining = remainingOf(partial, p, maxPages)
          const out = await publish(id, stored, { all: true }, 'stage', { remaining })
          await setMapping({ state: 'running', startedAt, stage: p.stage, version: out.version, fetched: p.fetched, known: p.known, etaS: remaining.etaS })
        },
      })
      const stored = toStored(map)
      const out = await publish(id, stored, { all: true }, reason, { remaining: { menus: [], templates: [], documents: 0, done: 1, etaS: 0 } })
      await setMapping({ state: 'done', startedAt, doneAt: new Date().toISOString(), stage: -1, version: out.version, fetched: map.coverage.fetched, known: map.coverage.discovered.total, etaS: 0 })
      await spend(r, { fullMaps: 1, fetches: map.coverage.fetched })
      return out
    } catch (e) {
      await setMapping({ state: 'failed', startedAt, doneAt: new Date().toISOString(), stage: -1, fetched: 0, known: 0, etaS: null, error: (e as Error).message.slice(0, 300) })
      throw e
    }
  })().finally(() => fullRunning.delete(r.siteId))
  fullRunning.set(r.siteId, job)
  return job
}

// ── one report ──
const pageRunning = new Map<string, Promise<ReportResult>>()

/** Handles one browser report. Returns at once for anything but a real update; callers need not wait. */
export async function handleReport(r: Report, fetchHtml: FetchHtml = httpFetchHtml(), verified = false): Promise<ReportResult> {
  const map = await withDb(() => db.siteMap.findUnique({ where: { siteId: r.siteId }, select: { id: true, currentVersion: true } }))
  if (!map || !map.currentVersion) return { status: 'no-map' }
  const cur = await loadVersion(map.id, map.currentVersion)
  if (!cur) return { status: 'no-map' }
  const page = cur.pages.find((p) => p.url === r.url)
  if (!page) return { status: 'unknown-page' }

  // The map's hash, or a variant we accept: nothing changed.
  if (page.clientHash === r.newHash || page.altHashes.includes(r.newHash)) {
    if (page.state === 'may-have-changed') await setPageState(map.id, r.url, 'ok')
    return { status: 'known' }
  }
  // No browser hash yet: this one becomes it.
  if (!page.clientHash) {
    await recordClientHash(map.id, r.url, r.newHash)
    return { status: 'recorded' }
  }

  // Coalesce: one row per (page, new hash), counting reporters.
  const report = await withDb(() =>
    db.mapReport.upsert({
      where: { mapId_url_newHash: { mapId: map.id, url: r.url, newHash: r.newHash } },
      create: { mapId: map.id, url: r.url, oldHash: r.oldHash, newHash: r.newHash, version: r.mapVersion },
      update: { reporters: { increment: 1 }, lastAt: new Date() },
    }),
  )
  // A hash the server already read as "same page" (noise), from 3+ browsers: a variant of the page (A/B test,
  // region, logged-in chrome). Accepted, so those browsers stop reporting it.
  if (report.status === 'noise' && report.reporters >= 3) {
    await setPageState(map.id, r.url, 'variant', r.newHash)
    return { status: 'variant' }
  }
  if (report.reporters > 1 && report.status !== 'over-budget' && report.status !== 'unverified') return { status: 'coalesced' }

  // A↔B: the reverse change was seen in the last day, 3+ times → both are the page.
  const reverse = await withDb(() => db.mapReport.findUnique({ where: { mapId_url_newHash: { mapId: map.id, url: r.url, newHash: page.clientHash! } } }))
  if (reverse && reverse.oldHash === r.newHash && Date.now() - reverse.lastAt.getTime() < 86_400_000 && reverse.reporters + report.reporters >= 3) {
    await setPageState(map.id, r.url, 'variant', r.newHash)
    await withDb(() => db.mapReport.update({ where: { id: report.id }, data: { status: 'noise' } }))
    return { status: 'variant' }
  }

  if (!(await withinBudget(r, 'pageUpdates', verified))) {
    await setPageState(map.id, r.url, 'may-have-changed')
    await withDb(() => db.mapReport.update({ where: { id: report.id }, data: { status: 'over-budget' } }))
    return { status: 'over-budget' }
  }

  // One update per page at a time (a second report for the same page waits for the first).
  const k = `${map.id}|${r.url}`
  const already = pageRunning.get(k)
  if (already) return already
  const job = applyPage(map.id, cur, r, report.id, fetchHtml).finally(() => pageRunning.delete(k))
  pageRunning.set(k, job)
  return job
}

async function applyPage(mapId: string, cur: NonNullable<Awaited<ReturnType<typeof loadVersion>>>, r: Report, reportId: string, fetchHtml: FetchHtml): Promise<ReportResult> {
  const setStatus = (status: string, appliedIn?: number) => withDb(() => db.mapReport.update({ where: { id: reportId }, data: { status, ...(appliedIn ? { appliedIn } : {}) } }))
  await setStatus('running')
  const page = cur.pages.find((p) => p.url === r.url)!
  const old = cur.locations.filter((l) => l.url === r.url && !l.everyPage)
  const like = old.find((l) => !l.inferred) ?? old[0]
  // A page that needed a browser can't be re-read by a plain fetch: mark it, never guess from the client.
  if (!like || page.rendered) {
    await setPageState(mapId, r.url, 'may-have-changed')
    await setStatus('unverified')
    return { status: 'unverified' }
  }
  const fresh = await readPage(like, fetchHtml, 'U')
  await spend(r, { fetches: 1 })
  if (!fresh.length) {
    await setPageState(mapId, r.url, 'may-have-changed')
    await setStatus('unverified')
    return { status: 'unverified' }
  }
  // Lines the map took out as site chrome (div-built headers) are taken out here too, so the hash compares like for like.
  const chrome = new Set(cur.locations.filter((l) => l.everyPage).flatMap((l) => l.terms.split('\n')))
  const cleaned = fresh
    .map((l) => ({ ...l, terms: l.terms.split('\n').filter((t, i) => i === 0 || !chrome.has(t)).join('\n') }))
    .filter((l) => l.terms.split('\n').length > 1)
  const items = itemNamesOf(cur.locations)
  const next = storeLocations(cleaned, items)
  const serverHash = pageStructure(next, items)
  if (serverHash && serverHash === page.serverHash) {
    // The server sees the map's page: the browser's difference is local (an extension, a banner, a login).
    await setStatus('noise')
    return { status: 'noise' }
  }
  const out = await publish(mapId, { locations: next, pages: [{ ...page, serverHash }] }, { urls: [r.url] }, 'page')
  await spend(r, { pageUpdates: 1 })
  // The reporting browser's hash is the page's hash in the new version.
  await setClientHash(mapId, r.url, r.newHash)
  await setStatus('applied', out.version)
  return { status: 'applied', version: out.version }
}

/** Reports that ran over budget or could not be verified, to retry when a budget window resets. */
export async function pendingReports(mapId: string) {
  return withDb(() => db.mapReport.findMany({ where: { mapId, status: { in: ['over-budget', 'queued'] } }, orderBy: { firstAt: 'asc' }, take: 50 }))
}


/**
 * From POST /api/site-map-changed: who may report. The flow must exist, the site must be one the flow may
 * map (listed in `site-domains`, owned by the flow's account, or the lab on this machine), and the page
 * must be on that site. The update runs in the background; the browser never waits for it.
 */
export async function acceptReport(input: { flowKey: string; origin: string | null; url: unknown; mapVersion: unknown; oldHash: unknown; newHash: unknown; servedFrom?: string }) {
  const { domainOf, listed } = await import('#/server/sitemap/knowledge.server')
  const hex = (x: unknown) => typeof x === 'string' && /^[0-9a-f]{32}$/.test(x)
  if (typeof input.url !== 'string' || !hex(input.newHash) || !hex(input.oldHash) || !Number.isInteger(input.mapVersion)) return { ok: false as const, reason: 'body' }
  let url: URL
  try {
    url = new URL(input.url)
  } catch {
    return { ok: false as const, reason: 'url' }
  }
  if (!input.origin || new URL(input.origin).host !== url.host) return { ok: false as const, reason: 'origin' }
  const domain = domainOf(input.origin, input.servedFrom)
  if (!domain) return { ok: false as const, reason: 'domain' }
  const flow = await withDb(() => db.flow.findUnique({ where: { apiKey: input.flowKey }, select: { userId: true, runtime: true } }))
  if (!flow) return { ok: false as const, reason: 'flow' }
  const site = await withDb(() => db.site.findUnique({ where: { domain } }))
  if (!site || site.optOut) return { ok: false as const, reason: 'site' }
  const verified = !!site.ownerVerifiedAt && site.ownerUserId === flow.userId
  const local = domain === 'localhost'
  if (!local && !verified && !listed(flow.runtime, domain)) return { ok: false as const, reason: 'not_listed' }
  const { normalizeUrl } = await import('#/lib/sitemap/mapper/url')
  const key = normalizeUrl(url.toString()) ?? url.toString()
  const job = handleReport({ siteId: site.id, userId: flow.userId, url: key, mapVersion: input.mapVersion as number, oldHash: input.oldHash as string, newHash: input.newHash as string }, undefined, verified)
  job.then((r) => r.status !== 'known' && r.status !== 'coalesced' && console.log('[map-change]', domain, url.pathname, JSON.stringify(r))).catch((e) => console.error('[map-change]', e))
  return { ok: true as const }
}
