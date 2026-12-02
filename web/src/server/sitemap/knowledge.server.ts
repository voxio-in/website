// What a call may know about a site, mapping starts, and the owner claim (docs/SITE_KNOWLEDGE_PLAN.md 3.1, 5.1, 6.2).

import { randomBytes } from 'node:crypto'
import { resolveTxt } from 'node:dns/promises'

import { db, withDb } from '#/server/db'
import { siteDomain } from '#/server/sitemap/store.server'
import { crawlSite, type CrawlProgress } from '#/server/sitemap/crawl.server'

const NAV_SENT = 300
const FACTS_SENT = 400
const OWNER_PAGES = 500
const MAP_PAGES = 150
const MAP_FRESH_MS = 7 * 86_400_000
/** A "running" mapping older than this was cut off (a restart): it may start again. */
const MAP_STUCK_MS = 6 * 60_000

const LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/
export const domainOf = (input: string, servedFrom?: string) =>
  siteDomain(/^https?:\/\//.test(input) ? input : `https://${input}`, servedFrom) ??
  // The voice server (remote) asks about a lab page by its origin: the data is in the shared DB.
  (LOCAL.test(input) || input === 'localhost' ? 'localhost' : null)

const progressOf = (crawl: unknown) => ((crawl ?? {}) as { progress?: CrawlProgress }).progress ?? null

/** For the voice server: the map and facts (public + this flow's account), and how mapping is going. */
export async function forCall(flowKey: string, input: string) {
  const domain = domainOf(input)
  if (!domain) return { ok: false as const, reason: 'domain' }
  return withDb(async () => {
    const flow = await db.flow.findUnique({ where: { apiKey: flowKey }, select: { userId: true } })
    if (!flow) return { ok: false as const, reason: 'flow' }
    const site = await db.site.findUnique({ where: { domain } })
    if (!site || site.optOut) return { ok: false as const, reason: 'unknown_site', mapping: null }
    const scopes = ['public', `account:${flow.userId}`]
    const [nav, types, facts, notes] = await Promise.all([
      db.siteNav.findMany({ where: { siteId: site.id, scope: { in: scopes } }, take: NAV_SENT, orderBy: { seenAt: 'desc' } }),
      db.sitePageType.findMany({ where: { siteId: site.id, scope: { in: scopes } }, take: 100, orderBy: { seen: 'desc' } }),
      db.siteFact.findMany({ where: { siteId: site.id, scope: { in: scopes }, stale: false }, take: FACTS_SENT, orderBy: [{ sourceRank: 'asc' }, { checkedAt: 'desc' }] }),
      db.siteNote.findMany({ where: { siteId: site.id, scope: { in: scopes } }, take: 30 }),
    ])
    const owned = !!site.ownerVerifiedAt
    const p = progressOf(site.crawl)
    const map = await placesFor(site.id)
    return {
      ok: true as const,
      // The versioned location map (docs/MAP_STORAGE_PLAN.md): version to pin, mapping state, what is left.
      map,
      site: { domain, tier: owned ? 'native' : site.tier },
      mapping: p && { state: p.state, startedAt: p.startedAt, doneAt: p.doneAt, pages: p.pages, facts: p.facts },
      nav: dedupe(nav.map((n) => ({ label: n.label, path: n.path }))),
      types: types.map((t) => ({ pattern: t.pattern, title: t.title, stale: t.drift !== null && t.drift < 0.5 })),
      facts: facts.map((f) => ({
        topic: f.topic, subject: f.subject, key: f.key, value: f.value, validFor: f.validFor,
        url: f.sourceUrl, quote: f.quote, trust: f.trust, checkedAt: f.checkedAt.toISOString(),
      })),
      // Owner notes beat learned ones; learned notes count only after 2+ accounts (6.1).
      notes: notes.filter((n) => n.source === 'owner' || n.successAccounts.length >= 2).map((n) => ({ text: n.text, source: n.source })),
    }
  })
}

function dedupe<T extends { label: string; path: string }>(xs: T[]): T[] {
  const seen = new Set<string>()
  return xs.filter((x) => !seen.has(x.path + x.label) && (seen.add(x.path + x.label), true))
}

const running = new Map<string, Promise<CrawlProgress>>()

function start(domain: string, origin: string, max: number) {
  const job = crawlSite(domain, { origin, max, log: (s) => console.log(s) }).finally(() => running.delete(domain))
  running.set(domain, job)
  job.then((r) => console.log('[map] done', domain, JSON.stringify({ ...r, dropped: undefined }))).catch((e) => console.error('[map]', e))
}

/** A domain listed in the flow's `site-domains` (itself or a subdomain of it). */
export function listed(runtime: unknown, domain: string): boolean {
  const list = ((runtime ?? {}) as Record<string, unknown>)['site-domains']
  if (!Array.isArray(list)) return false
  return list.some((d) => {
    const want = String(d).toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '')
    return !!want && (domain === want || domain.endsWith(`.${want}`))
  })
}

/**
 * 5.1 "map first": from a call (voice server or the page's SDK) with the flow key. Mapping starts only for
 * a domain the flow lists in `site-domains`, a site the flow's account owns (verified), or the lab on a
 * server running on this machine. A map under a week old is used as it is.
 */
export async function prepare(flowKey: string, input: string, servedFrom?: string) {
  const domain = domainOf(input, servedFrom)
  if (!domain) return { ok: false as const, reason: 'domain' }
  const local = domain === 'localhost'
  if (local && !(servedFrom && /^(localhost|127\.0\.0\.1)$/.test(servedFrom))) return { ok: false as const, reason: 'not_local' }
  const flow = await db.flow.findUnique({ where: { apiKey: flowKey }, select: { userId: true, runtime: true } })
  if (!flow) return { ok: false as const, reason: 'flow' }
  const site = await db.site.upsert({ where: { domain }, create: { domain }, update: {} })
  if (site.optOut) return { ok: false as const, reason: 'opt_out' }
  const owner = !!site.ownerVerifiedAt && site.ownerUserId === flow.userId
  if (!local && !owner && !listed(flow.runtime, domain)) return { ok: false as const, reason: 'not_listed', detail: `Add "${domain}" to the flow's site-domains.` }

  const p = progressOf(site.crawl)
  if (running.has(domain) || (p?.state === 'running' && Date.now() - Date.parse(p.startedAt) < MAP_STUCK_MS)) return { ok: true as const, state: 'running' as const, progress: p }
  if (p?.state === 'done' && p.pages > 0 && p.doneAt && Date.now() - Date.parse(p.doneAt) < MAP_FRESH_MS) return { ok: true as const, state: 'ready' as const, progress: p }

  const origin = local ? (LOCAL.test(input) ? input : `http://${servedFrom}`) : `https://${domain}`
  start(domain, origin, owner ? OWNER_PAGES : MAP_PAGES)
  // The versioned location map, published in stages (§10b). Runs beside the fact crawl until the voicebot reads places.
  void import('#/server/sitemap/update.server').then(({ mapAndPublish }) =>
    mapAndPublish({ siteId: site.id, userId: flow.userId }, origin, { maxPages: owner ? OWNER_PAGES : MAP_PAGES }).catch((e) => console.error('[map v2]', e)),
  )
  return { ok: true as const, state: 'started' as const, pages: owner ? OWNER_PAGES : MAP_PAGES }
}

/** From the dashboard: map a site the account owns or lists in one of its flows' `site-domains`. */
export async function startCrawl(userId: string, input: string, max?: number) {
  const domain = domainOf(input)
  if (!domain || domain === 'localhost') return { ok: false as const, reason: 'domain' }
  const site = await db.site.upsert({ where: { domain }, create: { domain }, update: {} })
  const owner = !!site.ownerVerifiedAt && site.ownerUserId === userId
  const flows = owner ? [] : await db.flow.findMany({ where: { userId }, select: { runtime: true } })
  if (!owner && !flows.some((f) => listed(f.runtime, domain))) return { ok: false as const, reason: 'not_listed', detail: `Add "${domain}" to a flow's site-domains, or claim the site.` }
  if (running.has(domain)) return { ok: true as const, started: false, detail: 'Already mapping this site.' }
  const cap = Math.min(max ?? Infinity, owner ? OWNER_PAGES : MAP_PAGES)
  start(domain, `https://${domain}`, cap)
  return { ok: true as const, started: true, pages: cap }
}

/** 6.2: the claim token, shown once to put on the site. */
export async function claim(userId: string, input: string) {
  const domain = domainOf(input)
  if (!domain) return { ok: false as const, reason: 'domain' }
  const site = await db.site.upsert({ where: { domain }, create: { domain }, update: {} })
  const token = `voxio-${randomBytes(12).toString('hex')}`
  await db.ownerClaim.upsert({
    where: { siteId_userId: { siteId: site.id, userId } },
    create: { siteId: site.id, userId, method: 'meta', token },
    update: { token, verifiedAt: null },
  })
  return {
    ok: true as const,
    token,
    meta: `<meta name="voxio-site-verification" content="${token}">`,
    dns: `TXT ${domain} "voxio-site-verification=${token}"`,
  }
}

export async function verify(userId: string, input: string) {
  const domain = domainOf(input)
  if (!domain) return { ok: false as const, reason: 'domain' }
  const site = await db.site.findUnique({ where: { domain } })
  const c = site && (await db.ownerClaim.findUnique({ where: { siteId_userId: { siteId: site.id, userId } } }))
  if (!site || !c) return { ok: false as const, reason: 'no_claim' }
  let method: 'meta' | 'dns' | null = null
  try {
    const txt = (await resolveTxt(domain)).map((r) => r.join(''))
    if (txt.includes(`voxio-site-verification=${c.token}`)) method = 'dns'
  } catch {}
  if (!method) {
    try {
      const r = await fetch(`https://${domain}/`, { signal: AbortSignal.timeout(10_000), headers: { 'user-agent': 'VoxioBot/1.0 (+https://voxio.in/bot)' } })
      const html = (await r.text()).slice(0, 500_000)
      const m = /<meta[^>]+name=["']voxio-site-verification["'][^>]*content=["']([^"']+)["']/i.exec(html) ?? /<meta[^>]+content=["']([^"']+)["'][^>]*name=["']voxio-site-verification["']/i.exec(html)
      if (m?.[1] === c.token && new URL(r.url).hostname.replace(/^www\./, '') === domain) method = 'meta'
    } catch {}
  }
  if (!method) return { ok: false as const, reason: 'not_found', detail: 'The meta tag or TXT record is not there yet.' }
  const at = new Date()
  await db.$transaction([
    db.ownerClaim.update({ where: { id: c.id }, data: { verifiedAt: at, method } }),
    db.site.update({ where: { id: site.id }, data: { ownerUserId: userId, ownerVerifiedAt: at, tier: 'native', optOut: false } }),
  ])
  return { ok: true as const, method }
}

/** 6.2: totals only. What kinds of pages visitors' agents opened, and how many pages and facts are known. */
export async function ownerReport(userId: string, input: string) {
  const domain = domainOf(input)
  const site = domain && (await db.site.findUnique({ where: { domain } }))
  if (!site || site.ownerUserId !== userId || !site.ownerVerifiedAt) return { ok: false as const, reason: 'not_owner' }
  const [byPath, facts, types] = await Promise.all([
    db.siteObservation.groupBy({ by: ['path'], where: { siteId: site.id }, _count: { _all: true }, orderBy: { _count: { path: 'desc' } }, take: 50 }),
    db.siteFact.groupBy({ by: ['topic'], where: { siteId: site.id, scope: 'public', stale: false }, _count: { _all: true } }),
    db.sitePageType.count({ where: { siteId: site.id, scope: 'public' } }),
  ])
  return {
    ok: true as const,
    // A path seen by fewer than 3 sessions is left out: small counts could point at one person.
    pages: byPath.filter((p) => p._count._all >= 3).map((p) => ({ path: p.path, sessions: p._count._all })),
    facts: Object.fromEntries(facts.map((f) => [f.topic, f._count._all])),
    pageTypes: types,
    crawl: site.crawl,
  }
}

/**
 * For the page's SDK (docs/MAP_STORAGE_PLAN.md §5): the map version this session pins and each page's
 * browser hash. Pages no browser has reported yet are listed with null (the first report records it).
 */
export async function mapHashes(flowKey: string, input: string, servedFrom?: string) {
  const domain = domainOf(input, servedFrom)
  if (!domain) return { ok: false as const, reason: 'domain' }
  const flow = await withDb(() => db.flow.findUnique({ where: { apiKey: flowKey }, select: { id: true } }))
  if (!flow) return { ok: false as const, reason: 'flow' }
  const site = await withDb(() => db.site.findUnique({ where: { domain }, select: { id: true, optOut: true } }))
  if (!site || site.optOut) return { ok: false as const, reason: 'no_map' }
  const { loadCurrent } = await import('#/server/sitemap/mapstore.server')
  const v = await loadCurrent(site.id)
  if (!v) return { ok: false as const, reason: 'no_map' }
  const pages: Record<string, string | null> = {}
  for (const p of v.pages) if (p.outcome === 'ok') pages[p.url] = p.clientHash
  return { ok: true as const, mapVersion: v.version, rootHash: v.rootHash, pages }
}

/** The current map version for a site, with mapping progress and what is left (§10b). Null when never mapped. */
export async function placesFor(siteId: string) {
  const sm = await withDb(() => db.siteMap.findUnique({ where: { siteId }, select: { id: true, currentVersion: true, mapping: true } }))
  if (!sm || !sm.currentVersion) return sm ? { version: 0, mapping: sm.mapping, remaining: null, places: 0 } : null
  const [ver, count] = await withDb(() =>
    Promise.all([
      db.mapVersion.findUnique({ where: { mapId_version: { mapId: sm.id, version: sm.currentVersion } }, select: { remaining: true, reason: true, createdAt: true } }),
      db.mapLocation.count({ where: { mapId: sm.id, toVersion: null } }),
    ]),
  )
  return { version: sm.currentVersion, mapping: sm.mapping, partial: ver?.reason === 'stage', remaining: ver?.remaining ?? null, places: count, at: ver?.createdAt.toISOString() }
}

/**
 * "Where is X" against one map version (the call's pinned version, or the current one): the best places
 * with how to reach them. Keyword search, no LLM; the voicebot picks from these.
 */
export async function wherePlaces(flowKey: string, input: string, query: string, version?: number) {
  const domain = domainOf(input)
  if (!domain || !query.trim()) return { ok: false as const, reason: 'input' }
  const flow = await withDb(() => db.flow.findUnique({ where: { apiKey: flowKey }, select: { id: true } }))
  if (!flow) return { ok: false as const, reason: 'flow' }
  const site = await withDb(() => db.site.findUnique({ where: { domain }, select: { id: true, optOut: true } }))
  if (!site || site.optOut) return { ok: false as const, reason: 'no_map' }
  const { loadCurrent, loadVersion } = await import('#/server/sitemap/mapstore.server')
  const { search, describe, matchingLines } = await import('#/lib/sitemap/mapper/locate')
  const sm = await withDb(() => db.siteMap.findUnique({ where: { siteId: site.id }, select: { id: true } }))
  const v = version && sm ? await loadVersion(sm.id, version) : await loadCurrent(site.id)
  if (!v) return { ok: false as const, reason: 'no_map' }
  const hits = search(v.locations, query, 8)
  const { routesFor, chooseRoutes, sayRoute, siteHasSearch } = await import('#/lib/sitemap/mapper/routes')
  const menus = (Array.isArray(v.menus) ? v.menus : []) as Parameters<typeof routesFor>[1]
  const searchable = siteHasSearch(v.locations, menus)
  return {
    ok: true as const,
    version: v.version,
    places: hits.map((h) => ({
      say: describe(h.location),
      url: h.location.url,
      state: h.location.state,
      kind: h.location.kind,
      // Values only from places that are not live (docs/MAP_STORAGE_PLAN.md §4): she reads live ones from the page.
      volatility: (h.location as { volatility?: string }).volatility ?? 'stable',
      score: Math.round(h.score * 10) / 10,
      // The place's lines that answer the question (a fee row, an eligibility line), unless its values are live.
      lines: ((h.location as { volatility?: string }).volatility ?? 'stable') === 'live' ? [] : matchingLines(h.location, query, 4),
      // The way to take (moves the screen least) and, when clearly quicker, the fast one (docs: routes.ts)
      ...((r) => (r ? { route: sayRoute(r.go), ...(r.quick ? { quick: sayRoute(r.quick) } : {}) } : {}))(chooseRoutes(routesFor(h.location, menus, { search: searchable }))),
    })),
  }
}
