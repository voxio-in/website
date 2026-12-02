// The map as it is stored (docs/MAP_STORAGE_PLAN.md §2–4, §7–8): every location, page and template with
// its hashes, a stable key and a volatility label, plus the site's menus and root hash. Pure: a SiteMap
// in, rows out. Also the diff between two versions' rows, which is what a publish writes.

import type { Location } from './locate.ts'
import type { SiteMap } from './map.ts'
import { hash, locationKey, membershipHash, menusHash, pageHash, rootHash, sectionHash, sectionValueHash, templateHash, type Hash, type MenuShape, type SectionShape } from './hash.ts'
import type { PageType } from './structure.ts'
import { homeMenu } from './routes.ts'

/** The home page's own links as a stored menu (region 'home'), when the home page was read. */
function homeLinks(map: SiteMap): SiteMap['menus'] {
  const home = map.pages.find((p) => {
    try {
      return p.info && new URL(p.url).pathname === '/'
    } catch {
      return false
    }
  })
  if (!home?.info) return []
  const m = homeMenu(home.info.links)
  return m.nodes.length ? [{ region: 'home', nodes: m.nodes, pages: 1 }] : []
}

export type Volatility = 'live' | 'daily' | 'stable'

export type StoredLocation = Location & { key: string; structHash: Hash; valueHash: Hash | null; volatility: Volatility }
export type StoredPage = { url: string; templateKey?: string; outcome: string; rendered: boolean; serverHash: Hash | null }
export type StoredTemplate = { key: string; pageType: PageType; structHash: Hash; memberHash: Hash; members: number }
export type StoredMap = {
  origin: string
  lang: string
  rootHash: Hash
  menusHash: Hash
  menus: SiteMap['menus']
  pages: StoredPage[]
  templates: StoredTemplate[]
  locations: StoredLocation[]
  coverage: SiteMap['coverage']
}

/** Names of template members (product names, profile names): a listing line naming one is an item, not layout. */
export function itemNamesOf(locs: Pick<Location, 'template' | 'terms' | 'heading' | 'headingPath'>[]): Set<string> {
  const names = new Set<string>()
  for (const l of locs) {
    if (!l.template) continue
    const link = l.terms.split('\n')[0]?.trim()
    if (link && link.length >= 3) names.add(link.toLowerCase())
    const title = (l.headingPath[0] ?? l.heading)?.trim()
    if (title && title.length >= 3) names.add(title.toLowerCase())
  }
  return names
}

/**
 * Listing cards that name an item ("Indigo Cotton Kurta₹2642") become one "#item", so items coming and going on a
 * grid are not structure. Table rows ("MBA | ₹95,000") and "label: value" lines naming one stay: those are the data.
 */
function collapseItems(lines: string[], items?: Set<string>): string[] {
  if (!items?.size) return lines
  let had = false
  const out: string[] = []
  for (const line of lines) {
    const low = line.toLowerCase()
    if (!/ \| |:\s/.test(line) && [...items].some((n) => low.startsWith(n))) {
      if (!had) out.push('#item')
      had = true
    } else out.push(line)
  }
  return out
}

/** A location as the hashes see it. `terms` is [link text pointing here, ...lines]; the link text is not the page's. */
export function shapeOf(l: Location, items?: Set<string>): SectionShape {
  const lines = collapseItems(l.terms.split('\n'), items)
  return {
    headingPath: l.headingPath,
    heading: l.heading,
    state: l.state.map((s) => s.name),
    actions: l.actions.map((a) => a.name),
    docs: l.docs.map((d) => d.label),
    lines: l.kind === 'section' && !l.everyPage && !l.inferred ? lines.slice(1) : l.kind === 'section' ? lines : [],
  }
}

/**
 * Starting volatility before any evidence (§4): changes seen later move it.
 * Product prices and stock, bookings and availability: live. Notices, tenders, events: daily. The rest: stable.
 */
export function initialVolatility(l: Location): Volatility {
  const text = `${l.heading} ${l.headingPath.join(' ')} ${l.state.map((s) => s.name).join(' ')}`.toLowerCase()
  if (/\b(availability|available|seats?|in stock|stock|live|status|running|arrivals?|departures?|queue|waiting|now playing|today'?s)\b/.test(text)) return 'live'
  if (l.pageType === 'product' && l.contains.includes('price')) return 'live'
  if (l.pageType === 'notices' || l.pageType === 'events' || l.pageType === 'article' || /\b(notices?|tenders?|news|latest|announcements?|circulars?|offers?|deals?|schedule|roster)\b/.test(text)) return 'daily'
  return 'stable'
}

/** Hashes, keys and starting labels for locations (a whole map, or one page read again). */
export function storeLocations(locs: Location[], items?: Set<string>): StoredLocation[] {
  const locations: StoredLocation[] = locs.map((l) => {
    const shape = shapeOf(l, items)
    return {
      ...l,
      key: locationKey(l.template && l.inferred ? `${l.template}:${l.url}` : l.url, l.headingPath, l.heading, shape.state),
      structHash: sectionHash(shape),
      valueHash: l.kind === 'section' ? sectionValueHash(shape) : null,
      volatility: initialVolatility(l),
    }
  })
  // Two places can share a key (the same heading twice on one page): number the repeats.
  const seen = new Map<string, number>()
  for (const l of locations) {
    const n = seen.get(l.key) ?? 0
    seen.set(l.key, n + 1)
    if (n) l.key = `${l.key}~${n}`
  }
  return locations
}

/** A template member's shape with its own title (the first heading, e.g. the product name) masked. */
const titleMasked = (shapes: SectionShape[]): SectionShape[] => {
  const title = shapes[0]?.heading
  if (!title) return shapes
  const t = (x: string) => (x === title ? '#title' : x)
  return shapes.map((s) => ({ ...s, heading: t(s.heading), headingPath: s.headingPath.map(t) }))
}

/** A page's S from its read sections (inferred and site-wide places are not the page). */
export const pageStructure = (locs: StoredLocation[], items?: Set<string>): Hash | null => {
  const own = locs.filter((l) => l.kind === 'section' && !l.inferred && !l.everyPage)
  return own.length ? pageHash(own.map((l) => shapeOf(l, items))) : null
}

/** The map with every hash, key and label attached. */
export function toStored(map: SiteMap): StoredMap {
  const items = itemNamesOf(map.locations)
  const locations = storeLocations(map.locations, items)

  // A page's S: its read sections in order (inferred ones are guesses, not the page).
  const byUrl = new Map<string, StoredLocation[]>()
  for (const l of locations) if (l.kind === 'section' && !l.inferred && !l.everyPage) byUrl.set(l.url, [...(byUrl.get(l.url) ?? []), l])
  const pageS = new Map([...byUrl].map(([u, ls]) => [u, pageHash(ls.map((l) => shapeOf(l, items)))] as const))

  const pages: StoredPage[] = map.pages.map((p) => ({
    url: p.url,
    ...(p.template ? { templateKey: map.templates.find((t) => t.id === p.template)?.key } : {}),
    outcome: p.outcome,
    rendered: !!p.rendered,
    serverHash: pageS.get(p.url) ?? null,
  }))

  const templates: StoredTemplate[] = map.templates.map((t) => ({
    key: t.key,
    pageType: t.pageType,
    structHash: templateHash(t.key, t.sampled.filter((u) => byUrl.has(u)).map((u) => titleMasked(byUrl.get(u)!.map((l) => shapeOf(l, items))).map(sectionHash))),
    memberHash: membershipHash(t.members),
    members: t.members.length,
  }))

  const toShape = (n: { label: string; url?: string; children: unknown[] }): MenuShape => ({ label: n.label, url: n.url, children: (n.children as typeof n[]).map(toShape) })
  const menus = menusHash(map.menus.map((m) => m.nodes.map(toShape)))
  const inTemplate = new Set(map.templates.flatMap((t) => t.members))
  const singletons = [...pageS].filter(([u]) => !inTemplate.has(u)).map(([, h]) => h)
  // Site-wide chrome (header / footer places) is structure too: a new header button is a site change.
  const chrome = hash(locations.filter((l) => l.everyPage).map((l) => l.structHash).sort())

  return {
    origin: map.origin,
    lang: map.lang,
    rootHash: rootHash(hash([menus, chrome]), templates.map((t) => t.structHash), singletons),
    menusHash: menus,
    // The home page's own links (banners, tiles) beside the menus: a way in a person takes (routes.ts)
    menus: [...map.menus, ...homeLinks(map)],
    pages,
    templates,
    locations,
    coverage: map.coverage,
  }
}

/** What a publish writes: rows to close (by key) and rows to insert. Unchanged rows are shared, not copied. */
export type Diff<T> = { close: string[]; insert: T[]; kept: number }

/** Locations: same key + same S + same V → kept; anything else → close the old, insert the new. */
export function diffLocations(old: StoredLocation[], next: StoredLocation[]): Diff<StoredLocation> {
  const before = new Map(old.map((l) => [l.key, l]))
  const after = new Map(next.map((l) => [l.key, l]))
  const close: string[] = []
  const insert: StoredLocation[] = []
  let kept = 0
  for (const [k, l] of after) {
    const o = before.get(k)
    if (o && o.structHash === l.structHash && o.valueHash === l.valueHash && o.summary === l.summary && o.navPath.join('>') === l.navPath.join('>')) kept++
    else {
      if (o) close.push(k)
      // A place keeps its learned volatility across versions (the store moves it as value changes are seen).
      insert.push(o ? { ...l, volatility: o.volatility } : l)
    }
  }
  for (const k of before.keys()) if (!after.has(k)) close.push(k)
  return { close, insert, kept }
}

/** Pages and templates diff by url / key on every stored field. */
export function diffBy<T extends object>(old: T[], next: T[], key: (t: T) => string): Diff<T> {
  const before = new Map(old.map((x) => [key(x), x]))
  const after = new Map(next.map((x) => [key(x), x]))
  const close: string[] = []
  const insert: T[] = []
  let kept = 0
  for (const [k, x] of after) {
    const o = before.get(k)
    if (o && JSON.stringify(o) === JSON.stringify(x)) kept++
    else {
      if (o) close.push(k)
      insert.push(x)
    }
  }
  for (const k of before.keys()) if (!after.has(k)) close.push(k)
  return { close, insert, kept }
}

/** What is known but not read yet, as an outline a person can say (§10b). No LLM. */
export type Remaining = {
  /** Menu entries (with their path) whose page is not read yet: "Admissions › Scholarships". */
  menus: string[]
  /** Templates with pages not read: "142 course pages". */
  templates: { key: string; pageType: string; unread: number }[]
  documents: number
  /** Share of known pages read (0–1). */
  done: number
  /** Rough seconds left, from the pace so far (null when unknown). */
  etaS: number | null
}

export function remainingOf(map: SiteMap, progress: { fetched: number; known: number; elapsedMs: number }, maxPages: number): Remaining {
  const read = new Set(map.pages.filter((p) => p.outcome === 'ok').map((p) => p.url))
  const menus: string[] = []
  const walk = (nodes: { label: string; url?: string; children: unknown[] }[], path: string[]) => {
    for (const n of nodes) {
      const here = [...path, n.label]
      if (n.url && !read.has(n.url) && menus.length < 12) menus.push(here.join(' › '))
      walk(n.children as typeof nodes, here)
    }
  }
  for (const m of map.menus) walk(m.nodes, [])
  const templates = map.templates
    .map((t) => ({ key: t.key, pageType: t.pageType, unread: t.members.filter((u) => !read.has(u)).length }))
    .filter((t) => t.unread > 0)
    .sort((a, b) => b.unread - a.unread)
    .slice(0, 8)
  const target = Math.min(progress.known, maxPages)
  const done = target ? Math.min(1, progress.fetched / target) : 1
  const rate = progress.fetched / Math.max(1, progress.elapsedMs / 1000)
  const etaS = rate > 0 && done < 1 ? Math.round((target - progress.fetched) / rate) : done >= 1 ? 0 : null
  return { menus, templates, documents: map.locations.filter((l) => l.kind === 'document').length, done: Math.round(done * 100) / 100, etaS }
}
