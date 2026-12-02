// Site map store (docs/SITE_KNOWLEDGE_PLAN.md 1.2–1.5). Every page a session reports is private to
// the flow's account. A page becomes public (shared with every account) only when a cookieless fetch
// from this server shows the same things: then no visitor's own data can be in it.

import { db, withDb } from '#/server/db'
import { drift, matchType, mergeInto, newType, normPath, personal, publicShare, PUBLIC_AT, type NavLink, type Observation, type PageType } from '#/lib/sitemap/pattern'

const REFETCH_EVERY_MS = 24 * 3600_000
const FETCH_MAX_BYTES = 1_500_000
const NAV_KEPT = 600

/** A public web host, or null (no IPs, no localhost, no ports: this server fetches it). */
const isLocal = (host: string) => host === 'localhost' || host === '127.0.0.1'

/**
 * `servedFrom`: this server's own host. The lab, on a server running on this machine, maps as "localhost"
 * (never refetched); on voxio.in a localhost Origin is refused, whatever it claims.
 */
export function siteDomain(origin: string | null, servedFrom?: string): string | null {
  if (!origin) return null
  try {
    const u = new URL(origin)
    if (isLocal(u.hostname)) return servedFrom && isLocal(servedFrom) ? 'localhost' : null
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null
    const host = u.hostname.toLowerCase().replace(/^www\./, '')
    if (u.port || !host.includes('.') || /^[\d.]+$/.test(host) || host.includes(':') || /(^|\.)(localhost|local|internal|test)$/.test(host)) return null
    return host
  } catch {
    return null
  }
}

type Raw = Record<string, unknown>
const arr = (v: unknown): Raw[] => (Array.isArray(v) ? v.filter((x): x is Raw => !!x && typeof x === 'object') : [])
const str = (v: unknown, n = 120) => (typeof v === 'string' ? v.slice(0, n) : '')

function asObservation(raw: unknown): Observation | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Raw
  if (typeof o.path !== 'string' || !o.path.startsWith('/')) return null
  return {
    path: str(o.path, 300),
    title: str(o.title),
    hash: str(o.hash, 64),
    loggedIn: o.loggedIn === true,
    fingerprint: (Array.isArray(o.fingerprint) ? o.fingerprint : []).filter((x): x is string => typeof x === 'string').map((x) => x.slice(0, 120)).slice(0, 200),
    elements: arr(o.elements)
      .filter((e) => typeof e.label === 'string')
      .map((e) => ({ role: str(e.role, 30), label: str(e.label), ...(e.within ? { within: str(e.within) } : {}) }))
      .slice(0, 150),
    forms: arr(o.forms)
      .map((f) => ({ name: str(f.name), fields: arr(f.fields).slice(0, 30).map((x) => ({ label: str(x.label), kind: str(x.kind, 20), required: x.required === true })) }))
      .slice(0, 5),
    links: arr(o.links)
      .filter((l) => typeof l.label === 'string' && typeof l.to === 'string' && l.to.startsWith('/'))
      .map((l) => ({ label: str(l.label), to: str(l.to, 300) }))
      .slice(0, 100),
  }
}

type Row = { id: string; pattern: string; examples: string[]; title: string; fingerprint: string[]; elements: unknown; forms: unknown; links: unknown; loggedIn: boolean; seen: number }
const toType = (row: Row): PageType => ({
  pattern: row.pattern,
  examples: row.examples,
  title: row.title,
  fingerprint: row.fingerprint,
  elements: row.elements as PageType['elements'],
  forms: row.forms as PageType['forms'],
  links: row.links as PageType['links'],
  loggedIn: row.loggedIn,
  seen: row.seen,
})

// One fold at a time per site: parallel fetchers otherwise delete a row another fold is updating.
const folding = new Map<string, Promise<unknown>>()
export function fold(siteId: string, scope: string, obs: Observation): Promise<PageType> {
  const key = `${siteId}|${scope}`
  const run = (folding.get(key) ?? Promise.resolve()).catch(() => {}).then(() => foldNow(siteId, scope, obs))
  folding.set(key, run)
  void run.finally(() => { if (folding.get(key) === run) folding.delete(key) }).catch(() => {})
  return run
}

async function foldNow(siteId: string, scope: string, obs: Observation): Promise<PageType> {
  const rows = await db.sitePageType.findMany({ where: { siteId, scope } })
  const hit = matchType(rows.map(toType), obs)
  const next = hit ? mergeInto(hit.type, obs, hit.pattern) : newType(obs)
  const data = {
    pattern: next.pattern,
    examples: next.examples,
    title: next.title,
    fingerprint: next.fingerprint,
    elements: next.elements,
    forms: next.forms,
    links: next.links,
    loggedIn: next.loggedIn,
    seen: next.seen,
  }
  if (hit) {
    const old = rows.find((r) => r.pattern === hit.type.pattern)!
    // 4.1: a page of a known type that no longer looks like it (an exact pattern only; merges vary by nature)
    if (hit.pattern === old.pattern && old.pattern === normPath(obs.path)) {
      const d = drift(old.fingerprint, obs.fingerprint)
      Object.assign(data, { drift: d.score, ...(d.kind === 'same' ? {} : { driftAt: new Date() }) })
    }
    // A wider pattern may now equal another type's: fold that one away.
    if (hit.pattern !== old.pattern) await db.sitePageType.deleteMany({ where: { siteId, scope, pattern: hit.pattern, NOT: { id: old.id } } })
    await db.sitePageType.update({ where: { id: old.id }, data })
  } else {
    await db.sitePageType.create({ data: { siteId, scope, ...data } })
  }
  return next
}

/** One page from one session. */
export async function report(input: { flowKey: string; origin: string | null; page: unknown; nav?: unknown; servedFrom?: string }) {
  const domain = siteDomain(input.origin, input.servedFrom)
  if (!domain) return { ok: false as const, reason: 'origin' }
  const obs = asObservation(input.page)
  if (!obs) return { ok: false as const, reason: 'page' }

  return withDb(async () => {
    const flow = await db.flow.findUnique({ where: { apiKey: input.flowKey }, select: { userId: true } })
    if (!flow) return { ok: false as const, reason: 'flow' }
    const site = await db.site.upsert({ where: { domain }, create: { domain }, update: {} })
    if (site.optOut) return { ok: false as const, reason: 'opt_out' }

    const scope = `account:${flow.userId}`
    const hash = obs.hash || `${normPath(obs.path)}:${obs.fingerprint.join(',').length}`
    const fresh = await db.siteObservation.createMany({
      data: [{ siteId: site.id, accountId: flow.userId, path: normPath(obs.path), hash, data: obs as never }],
      skipDuplicates: true,
    })
    if (Array.isArray(input.nav)) await saveNav(site.id, scope, input.nav)
    if (!fresh.count) return { ok: true as const, stored: 'seen' }

    const type = await fold(site.id, scope, obs)
    if (!obs.loggedIn && domain !== 'localhost') void promote(site.id, domain, obs, type.pattern).catch(() => {})
    return { ok: true as const, stored: type.pattern }
  })
}

export async function saveNav(siteId: string, scope: string, raw: unknown[]) {
  const links: NavLink[] = arr(raw)
    .filter((l) => typeof l.label === 'string' && typeof l.path === 'string' && l.path.startsWith('/') && !personal(l.label))
    .map((l) => ({ label: str(l.label, 80), path: normPath(str(l.path, 300)), section: str(l.section, 10) }))
    .slice(0, NAV_KEPT)
  if (!links.length) return
  await db.siteNav.createMany({ data: links.map((l) => ({ siteId, scope, ...l })), skipDuplicates: true })
}

/** robots.txt: is this path disallowed for every agent (or ours)? Plain prefix rules only. */
async function allowed(domain: string, path: string): Promise<boolean> {
  try {
    const r = await fetch(`https://${domain}/robots.txt`, { signal: AbortSignal.timeout(4000) })
    if (!r.ok) return true
    let ours = false
    for (const line of (await r.text()).slice(0, 100_000).split(/\r?\n/)) {
      const at = line.indexOf(':')
      if (at < 0) continue
      const key = line.slice(0, at).trim().toLowerCase()
      const val = line.slice(at + 1).split('#')[0]!.trim()
      if (key === 'user-agent') ours = val === '*' || /voxio/i.test(val)
      else if (ours && key === 'disallow' && val && path.startsWith(val)) return false
    }
    return true
  } catch {
    return true
  }
}

/** 1.5: refetch the page with no cookies; when it shows what the visitor saw, the shared map gets it too. */
async function promote(siteId: string, domain: string, obs: Observation, pattern: string) {
  const pub = await db.sitePageType.findUnique({ where: { siteId_scope_pattern: { siteId, scope: 'public', pattern } } })
  if (pub?.checkedAt && Date.now() - pub.checkedAt.getTime() < REFETCH_EVERY_MS) return
  const path = normPath(obs.path)
  if (!(await allowed(domain, path))) return
  const r = await fetch(`https://${domain}${path}`, {
    signal: AbortSignal.timeout(8000),
    headers: { 'user-agent': 'VoxioSiteMap/1.0 (+https://voxio.in/bot)', accept: 'text/html' },
  })
  // A redirect to another host (a login wall, a parked domain) says nothing about this page.
  if (!r.ok || new URL(r.url).hostname.replace(/^www\./, '') !== domain) return
  if (!(r.headers.get('content-type') ?? '').includes('html')) return
  const html = (await r.text()).slice(0, FETCH_MAX_BYTES)
  if (publicShare(obs.fingerprint, html) < PUBLIC_AT) return
  const next = await fold(siteId, 'public', obs)
  await db.sitePageType.updateMany({ where: { siteId, scope: 'public', pattern: next.pattern }, data: { checkedAt: new Date() } })
}

/** What the agent may know about a site for one account: the public map plus the account's own pages. */
export async function mapFor(domain: string, userId: string) {
  return withDb(async () => {
    const site = await db.site.findUnique({ where: { domain } })
    if (!site || site.optOut) return null
    const scopes = ['public', `account:${userId}`]
    const [types, nav] = await Promise.all([
      db.sitePageType.findMany({ where: { siteId: site.id, scope: { in: scopes } }, orderBy: { seen: 'desc' }, take: 200 }),
      db.siteNav.findMany({ where: { siteId: site.id, scope: { in: scopes } }, take: NAV_KEPT }),
    ])
    return { site, types, nav }
  })
}
