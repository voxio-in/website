// The site mapper: whole site → where everything is. No LLM needed; an optional `label` hook may name
// templates. Stages: probe → inventory → budgeted fetch (priority + per-template quota + adaptive
// politeness, selective rendering) → templates → menus → page types → location index → coverage.
// `fetch` and `render` are injected, so tests run it against mock sites and the server against the web.

import { parseSitemap } from '../crawl.ts'
import { analyzePage, kindsOf, minhashSimilarity, type Kind, type PageInfo, type Section } from './page.ts'
import { allowed, parseRobotsTxt, robotsFromStatus, type Robots } from './robots.ts'
import { buildTemplates, classify, jaccard, menuPaths, navPathFor, prefixStats, siteMenus, templateKey, type PageType, type SiteMenu, type Template } from './structure.ts'
import { describe, type Location } from './locate.ts'
import { DOCUMENT, hostOf, normalizeUrl, pageKey, sameSite, skipReason, type Skip } from './url.ts'

export type Renderer = (url: string) => Promise<{ html: string; url: string } | null>
export type MapOptions = {
  fetch?: typeof globalThis.fetch
  render?: Renderer
  /** Pages fetched (HTML). Documents and link-only pages are recorded without fetching. */
  maxPages?: number
  deadlineMs?: number
  /** Upper bound on parallel requests to the host; the mapper adapts below it. */
  concurrency?: number
  /** Pages fetched per template before the rest are recorded from links only. */
  perTemplate?: number
  renderBudget?: number
  /** Renders allowed when the whole site is a JavaScript app. */
  spaRenderBudget?: number
  userAgent?: string
  /** Extra seed URLs (for example the page the visitor is on). */
  seeds?: string[]
  log?: (msg: string) => void
  /** Staged maps: called with a partial map every `stageMs` while fetching goes on (not for the final map). */
  onStage?: (partial: SiteMap, progress: StageProgress) => void | Promise<void>
  stageMs?: number
  /** No stage before this many pages are fetched. */
  firstStagePages?: number
  /**
   * Reads a document's text (a PDF reader the caller brings: the mapper stays dependency-free). Only the
   * documents most likely to hold answers are read (prospectus, fees, scholarships, admissions, eligibility…).
   */
  readDocument?: (url: string) => Promise<string | null>
  /** How many documents `readDocument` reads. Default 8. */
  docReads?: number
}
export type StageProgress = { stage: number; fetched: number; known: number; elapsedMs: number }

export type PageRecord = {
  url: string
  key: string
  status: number
  source: Source[]
  depth: number
  info?: PageInfo
  rendered?: boolean
  template?: string
  pageType?: PageType
  confidence?: number
  navPath?: string[]
  navFrom?: string
  duplicateOf?: string
  outcome: 'ok' | 'language' | 'soft-404' | 'duplicate' | 'redirect-offsite' | 'error' | 'blocked' | 'login' | 'not-html' | 'noindex' | 'shell'
  ms?: number
}

export type Coverage = {
  elapsedMs: number
  robots: Robots['status']
  sitemapFiles: number
  discovered: { total: number; sitemap: number; links: number; llms: number; seeds: number }
  fetched: number
  rendered: number
  outcomes: Record<string, number>
  skipped: Partial<Record<Skip | 'robots' | 'budget' | 'language', number>>
  templates: number
  templatePages: number
  unsampledTemplates: string[]
  singletons: number
  sitemapCovered: number
  linksNotInSitemap: number
  sections: number
  sectionsWithIdAnchor: number
  revealedSections: number
  hiddenDropped: number
  shellsUnrendered: number
  documents: number
  offsite: number
  access: 'ok' | 'partial' | 'blocked' | 'empty' | 'unreachable'
  notes: string[]
}

export type SiteMap = {
  origin: string
  lang: string
  pages: PageRecord[]
  templates: (Template & { pageType: PageType })[]
  menus: SiteMenu[]
  locations: Location[]
  coverage: Coverage
}

type Source = 'seed' | 'home' | 'sitemap' | 'llms' | 'nav' | 'header' | 'footer' | 'aside' | 'main' | 'breadcrumb' | 'canonical' | 'redirect'
const SOURCE_WEIGHT: Record<Source, number> = { seed: 6, home: 10, nav: 3, header: 3, breadcrumb: 2, llms: 2, aside: 2, canonical: 2, redirect: 2, main: 1, sitemap: 1, footer: 1.5 }
/** Words in a URL or link label that mark the pages visitors ask about. */
const PRIORITY = /fee|pric|cost|tariff|charge|plan|admission|apply|course|program|eligib|hostel|scholar|contact|reach|location|direction|timing|hours|opd|doctor|book|appointment|service|department|faq|help|support|about|notice|download|form|career|result|refund|return|shipping|policy|शुल्क|प्रवेश|संपर्क|सूचना/i
const LOW = /blog|news|press|article|story|stories|gallery|photo|video|media|event|tag|category|author|archive|page\/\d|\?page=/i

const LANGS = new Set('ar bg bn cs da de el es et fa fi fr gu he hi hr hu id it ja kn ko lt lv ml mr ms nb nl no pa pl pt ro ru sk sl sr sv ta te th tl tr uk ur vi zh'.split(' '))
const now = () => Date.now()
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function readCapped(res: Response, cap: number): Promise<Uint8Array> {
  if (!res.body) return new Uint8Array(await res.arrayBuffer()).slice(0, cap)
  const reader = res.body.getReader()
  const chunks: Uint8Array[] = []
  let n = 0
  while (n < cap) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
    n += value.length
  }
  reader.cancel().catch(() => {})
  const out = new Uint8Array(Math.min(n, cap))
  let at = 0
  for (const c of chunks) {
    const take = Math.min(c.length, out.length - at)
    out.set(c.subarray(0, take), at)
    at += take
    if (at >= out.length) break
  }
  return out
}

async function gunzip(bytes: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}

/** Charset from header or meta; legacy Indian sites still serve windows-1252 / ISO-8859-1. */
function decode(bytes: Uint8Array, contentType: string): string {
  let cs = /charset=([\w-]+)/i.exec(contentType)?.[1]
  if (!cs) {
    const head = new TextDecoder('latin1').decode(bytes.subarray(0, 2048))
    cs = /<meta[^>]+charset=["']?([\w-]+)/i.exec(head)?.[1]
  }
  try {
    return new TextDecoder((cs ?? 'utf-8').toLowerCase()).decode(bytes)
  } catch {
    return new TextDecoder('utf-8').decode(bytes)
  }
}

/** Per-host politeness: starts gentle, speeds up while the host is healthy, backs off on 429/5xx. */
class Throttle {
  limit: number
  max: number
  delay: number
  active = 0
  private waiters: (() => void)[] = []
  private lat: number[] = []
  constructor(max: number, crawlDelay?: number) {
    this.max = crawlDelay ? 1 : max
    this.limit = crawlDelay ? 1 : Math.min(2, max)
    this.delay = crawlDelay ? crawlDelay * 1000 : 0
  }
  async acquire() {
    while (this.active >= this.limit) await new Promise<void>((r) => this.waiters.push(r))
    this.active++
    if (this.delay) await sleep(this.delay)
  }
  release(ms: number, status: number, retryAfter?: number) {
    this.active--
    if (status === 429 || status === 503) {
      this.limit = Math.max(1, Math.floor(this.limit / 2))
      this.delay = Math.min(10_000, Math.max(this.delay * 2, (retryAfter ?? 1) * 1000, 500))
    } else if (status >= 500 || status === 0) {
      this.delay = Math.min(5_000, this.delay + 250)
    } else {
      this.lat.push(ms)
      if (this.lat.length > 8) this.lat.shift()
      const avg = this.lat.reduce((a, b) => a + b, 0) / this.lat.length
      if (this.lat.length >= 4 && avg < 1500 && this.limit < this.max) this.limit++
      else if (avg > 4000 && this.limit > 1) this.limit--
      if (this.delay && avg < 1500) this.delay = Math.max(0, this.delay * 0.8 - 50)
    }
    // Wake as many waiters as the (possibly new) limit allows.
    for (let free = this.limit - this.active; free > 0 && this.waiters.length; free--) this.waiters.shift()!()
  }
}

/** A page taken for an app shell but not rendered keeps its own text when it has at least this many words. */
const SHELL_KEEP_WORDS = 12

export async function mapSite(start: string, opts: MapOptions = {}): Promise<SiteMap> {
  const t0 = now()
  const doFetch = opts.fetch ?? globalThis.fetch
  const maxPages = opts.maxPages ?? 150
  const deadline = t0 + (opts.deadlineMs ?? 110_000)
  const perTemplate = opts.perTemplate ?? 3
  const ua = opts.userAgent ?? 'VoxioBot/1.0 (+https://voxio.in/bot)'
  const log = opts.log ?? (() => {})
  const notes: string[] = []
  const skipped: Coverage['skipped'] = {}
  const skippedUrls = new Set<string>()
  const skip = (r: keyof Coverage['skipped'], url = '') => {
    if (url && skippedUrls.has(url)) return
    if (url) skippedUrls.add(url)
    skipped[r] = (skipped[r] ?? 0) + 1
  }

  let origin = new URL(normalizeUrl(start) ?? start).origin
  const primaryLang = { value: '' }
  type Got = { status: number; type: string; bytes: Uint8Array; url: string; ms: number; retryAfter?: number; server?: string; error?: string; offsite?: boolean }
  /** Fetches with redirects followed by hand: up to 5 hops, never onto another site (that URL is returned, not fetched). */
  const get = async (url: string, accept = 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.5', cap = 2_000_000): Promise<Got> => {
    const t = now()
    let at = url
    try {
      for (let hop = 0; ; hop++) {
        const res = await doFetch(at, { headers: { 'user-agent': ua, accept, 'accept-language': 'en-IN,en;q=0.9,hi;q=0.8' }, redirect: 'manual', signal: AbortSignal.timeout(Math.max(1000, Math.min(12_000, deadline - now()))) })
        const loc = res.headers.get('location')
        if (res.status >= 300 && res.status < 400 && loc) {
          res.body?.cancel().catch(() => {})
          const next = new URL(loc, at).toString()
          if (hop >= 5) return { status: 310, type: '', bytes: new Uint8Array(), url: next, ms: now() - t, error: 'too many redirects' }
          // http to https and www to bare stay on the site and are followed; another host is reported.
          if (!sameSite(next, at)) return { status: res.status, type: '', bytes: new Uint8Array(), url: next, ms: now() - t, offsite: true }
          at = next
          continue
        }
        const type = res.headers.get('content-type') ?? ''
        const bytes = res.status === 204 || res.status === 304 ? new Uint8Array() : await readCapped(res, cap)
        return { status: res.status, type, bytes, url: at, ms: now() - t, retryAfter: Number(res.headers.get('retry-after')) || undefined, server: res.headers.get('server') ?? '' }
      }
    } catch (e) {
      return { status: 0, type: '', bytes: new Uint8Array(), url: at, ms: now() - t, error: String((e as Error)?.message ?? e) }
    }
  }

  // ── Stage 0: probe ── robots.txt first (RFC 9309), then where the home page really lives.
  const readRobots = async (o: string): Promise<Robots> => {
    const r = await get(o + '/robots.txt', 'text/plain,*/*', 512_000)
    return r.status >= 200 && r.status < 300 ? parseRobotsTxt(decode(r.bytes, r.type)) : r.status === 0 ? robotsFromStatus(500) : robotsFromStatus(r.status)
  }
  // A host that does not answer at all (DNS, TLS, network) is unreachable, not "robots says no".
  const ping = await get(origin + '/robots.txt', 'text/plain,*/*', 512_000)
  if (ping.status === 0) {
    const again = await get(origin + '/')
    if (again.status === 0) {
      notes.push(`host unreachable: ${ping.error ?? 'no response'}`)
      return { origin, lang: '', pages: [], templates: [], menus: [], locations: [], coverage: { elapsedMs: now() - t0, robots: 'unreachable', sitemapFiles: 0, discovered: { total: 0, sitemap: 0, links: 0, llms: 0, seeds: 0 }, fetched: 0, rendered: 0, outcomes: {}, skipped: {}, templates: 0, templatePages: 0, unsampledTemplates: [], singletons: 0, sitemapCovered: 0, linksNotInSitemap: 0, sections: 0, sectionsWithIdAnchor: 0, revealedSections: 0, hiddenDropped: 0, shellsUnrendered: 0, documents: 0, offsite: 0, access: 'unreachable', notes } }
    }
  }
  let robots = await readRobots(origin)
  if (robots.status !== 'unreachable' && allowed(robots, origin + '/')) {
    const home = await get(origin + '/')
    // The main language, before sitemap URLs arrive: /de/, /fr/ copies are then skipped from the start.
    const homeLang = /<html[^>]*\blang=["']?([a-z]{2})/i.exec(decode(home.bytes, home.type).slice(0, 4000))?.[1]?.toLowerCase()
    if (homeLang) primaryLang.value = homeLang
    if (home.url && new URL(home.url).origin !== origin && (home.offsite || home.status < 400)) {
      notes.push(`home moved to ${new URL(home.url).host}; mapping that host`)
      origin = new URL(home.url).origin
      robots = await readRobots(origin)
    }
  }
  if (robots.status === 'unreachable') notes.push('robots.txt unreachable (5xx/timeout): RFC 9309 says crawl nothing; only the home page is used')
  const throttle = new Throttle(Math.max(1, opts.concurrency ?? 6), robots.crawlDelay)

  // Soft-404 probe: what this site serves for a page that cannot exist.
  const probe = await get(`${origin}/voxio-probe-${Math.random().toString(36).slice(2, 10)}`)
  const probeParsed = probe.status === 200 && /html/i.test(probe.type) ? analyzePage(decode(probe.bytes, probe.type), probe.url) : null
  // An app shell answers every URL with the same empty page: comparing against it would call every page "missing".
  const probeInfo = probeParsed && !probeParsed.shell && probeParsed.words >= 20 ? probeParsed : null
  const homeShell = probeParsed?.shell ?? false
  if (probeInfo) notes.push('site answers 200 for missing pages (soft 404s): compared against the probe page')

  // ── Stage 1: inventory ──
  type Entry = { url: string; key: string; sources: Set<Source>; labels: Set<string>; depth: number; priority: number }
  const inventory = new Map<string, Entry>()
  const documents = new Map<string, { url: string; labels: Set<string>; from: Set<string> }>()
  const offsite = new Map<string, { url: string; labels: Set<string>; from: Set<string>; region: string }>()
  const sitemapUrls = new Set<string>()
  const disc = { sitemap: 0, links: 0, llms: 0, seeds: 0 }
  const add = (raw: string, source: Source, label = '', depth = 1, from?: string): void => {
    const url = normalizeUrl(raw, origin)
    if (!url) return
    const reason = skipReason(url, origin)
    if (reason === 'offsite') {
      // Off-site places that matter: a portal, booking or payment site linked from the menus or a priority label.
      if ((source === 'nav' || source === 'header' || PRIORITY.test(label)) && label && !/facebook|twitter|x\.com|instagram|linkedin|youtube|wa\.me|whatsapp|t\.me|pinterest|play\.google|apps\.apple/i.test(url)) {
        const o = offsite.get(url) ?? { url, labels: new Set(), from: new Set(), region: source }
        o.labels.add(label)
        if (from) o.from.add(from)
        offsite.set(url, o)
      }
      return
    }
    if (reason === 'document') {
      const d = documents.get(url) ?? { url, labels: new Set(), from: new Set() }
      if (label) d.labels.add(label)
      if (from) d.from.add(from)
      documents.set(url, d)
      return
    }
    if (reason) return skip(reason, url)
    const langSeg = /^\/([a-z]{2})(?:[-_][a-z]{2})?(?:\/|$)/i.exec(new URL(url).pathname)?.[1]?.toLowerCase()
    if (langSeg && primaryLang.value && langSeg !== primaryLang.value && LANGS.has(langSeg)) return skip('language', url)
    if (!allowed(robots, url)) return skip('robots', url)
    const key = pageKey(url)
    let e = inventory.get(key)
    if (!e) {
      e = { url, key, sources: new Set(), labels: new Set(), depth, priority: 0 }
      inventory.set(key, e)
      if (source === 'sitemap') disc.sitemap++
      else if (source === 'llms') disc.llms++
      else if (source === 'seed' || source === 'home') disc.seeds++
      else disc.links++
    }
    e.sources.add(source)
    if (label) e.labels.add(label.slice(0, 80))
    e.depth = Math.min(e.depth, depth)
  }
  add(origin + '/', 'home', 'Home', 0)
  for (const s of opts.seeds ?? []) add(s, 'seed', '', 1)

  // Sitemaps: robots-listed, else the usual places. Index files recurse (bounded).
  // A robots.txt may list it as a path ("Sitemap: /sitemap.xml"): read against the site, and a broken one is dropped
  const listed = robots.sitemaps.flatMap((u) => {
    try {
      return [new URL(u, origin + '/').href]
    } catch {
      return []
    }
  })
  const sitemapQueue = [...new Set([...listed, `${origin}/sitemap.xml`, `${origin}/sitemap_index.xml`, `${origin}/wp-sitemap.xml`])]
  const seenSitemaps = new Set<string>()
  let sitemapFiles = 0
  while (sitemapQueue.length && seenSitemaps.size < 25 && now() < t0 + (deadline - t0) * 0.25) {
    const sm = sitemapQueue.shift()!
    if (seenSitemaps.has(sm)) continue
    seenSitemaps.add(sm)
    // Cross-host sitemaps need the other host's say-so; only this site's own are read.
    if (!sameSite(sm, origin)) continue
    const r = await get(sm, 'application/xml,text/xml,*/*', 50_000_000)
    if (r.status !== 200 || !r.bytes.length) continue
    let bytes = r.bytes
    if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
      try {
        bytes = await gunzip(bytes)
      } catch {
        continue
      }
    }
    const text = decode(bytes, r.type)
    if (!/<(urlset|sitemapindex)\b/i.test(text)) continue
    sitemapFiles++
    const parsed = parseSitemap(text)
    // Newest children first: archives (sitemap-2014.xml) last.
    sitemapQueue.push(...parsed.sitemaps.sort((a, b) => Number(/20[12]\d/.exec(b)?.[0] ?? 0) - Number(/20[12]\d/.exec(a)?.[0] ?? 0)))
    for (const p of parsed.pages.slice(0, 20_000)) {
      const u = normalizeUrl(p.url, origin)
      if (u) sitemapUrls.add(pageKey(u))
      add(p.url, 'sitemap', '', new URL(p.url, origin).pathname.split('/').filter(Boolean).length)
    }
  }
  // llms.txt: the site's own list of what matters (docs platforms generate it).
  const llms = await get(`${origin}/llms.txt`, 'text/plain,text/markdown,*/*', 300_000)
  if (llms.status === 200 && /text\/(plain|markdown)/i.test(llms.type)) {
    for (const m of decode(llms.bytes, llms.type).matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)) add(m[2]!, 'llms', m[1]!, 1)
  }

  // ── Stage 2–3: budgeted fetch ──
  const pages = new Map<string, PageRecord>()
  const byMinhash: { key: string; mh: number[]; title: string; h1: string }[] = []
  const rawSeen: { title: string; path: string; mh: number[] }[] = []
  let fetched = 0
  let rendered = 0
  // A site whose pages are all app shells needs rendering everywhere, not just on a few pages.
  let renderBudget = opts.render ? (homeShell ? Math.max(opts.renderBudget ?? 12, opts.spaRenderBudget ?? 60) : opts.renderBudget ?? 12) : 0
  // Client-filled detail pages discovered mid-crawl raise the budget once (bounded).
  const raiseRenderBudget = () => {
    if (opts.render && renderBudget < (opts.spaRenderBudget ?? 60)) renderBudget = opts.spaRenderBudget ?? 60
  }
  if (homeShell) notes.push('the site is a JavaScript app (every URL serves the same shell): pages are rendered')
  const templateFetched = new Map<string, number>()
  let stats = prefixStats([...inventory.values()].map((e) => e.url))
  let statsAt = inventory.size

  const score = (e: Entry) => {
    let s = Math.max(...[...e.sources].map((x) => SOURCE_WEIGHT[x]))
    if (e.sources.size > 1) s += 0.5 * (e.sources.size - 1)
    const text = `${e.url} ${[...e.labels].join(' ')}`
    if (PRIORITY.test(text)) s += 3
    if (LOW.test(e.url)) s -= 2
    s -= 0.4 * e.depth
    // ?doctor=x, ?ref=… : the same page with a parameter, once the bare page is known.
    const u = new URL(e.url)
    if (u.search && !/^\?(p|page_id|id)=\d+$/.test(u.search) && inventory.has(pageKey(u.origin + u.pathname))) s -= 4
    return s
  }
  let quota = perTemplate
  const nextBatch = (n: number): Entry[] => {
    if (inventory.size > statsAt * 1.2 + 10) {
      stats = prefixStats([...inventory.values()].map((e) => e.url))
      statsAt = inventory.size
    }
    const ready = [...inventory.values()]
      .filter((e) => !pages.has(e.key) && !inFlight.has(e.key))
      .map((e) => ({ e, tk: templateKey(e.url, stats), s: score(e) }))
      .map((r) => ({ ...r, exempt: !r.tk.includes(':') || [...r.e.sources].some((x) => x === 'nav' || x === 'header' || x === 'aside' || x === 'llms' || x === 'home' || x === 'seed') || PRIORITY.test([...r.e.labels].join(' ')) || PRIORITY.test(decodeURIComponent(new URL(r.e.url).pathname)) }))
      .filter(({ tk, exempt }) => exempt || (templateFetched.get(tk) ?? 0) < quota)
      .sort((a, b) => b.s - a.s)
    const out: Entry[] = []
    const taken = new Map<string, number>()
    for (const r of ready) {
      if (out.length >= n) break
      const used = (templateFetched.get(r.tk) ?? 0) + (taken.get(r.tk) ?? 0)
      if (used >= quota && !r.exempt) continue
      taken.set(r.tk, (taken.get(r.tk) ?? 0) + 1)
      out.push(r.e)
    }
    for (const e of out) {
      const tk = templateKey(e.url, stats)
      templateFetched.set(tk, (templateFetched.get(tk) ?? 0) + 1)
    }
    return out
  }

  const inFlight = new Set<string>()
  const visit = async (e: Entry) => {
    inFlight.add(e.key)
    await throttle.acquire()
    let r = await get(e.url)
    throttle.release(r.ms, r.status, r.retryAfter)
    // Busy (429) gets two more tries, a server error or network failure one.
    for (let tries = 0; (r.status === 429 ? tries < 2 : tries < 1) && (r.status === 429 || r.status >= 500 || r.status === 0) && now() < deadline - 5000; tries++) {
      await sleep(Math.min(5000, (r.retryAfter ?? 1) * 1000 * (tries + 1)))
      await throttle.acquire()
      r = await get(e.url)
      throttle.release(r.ms, r.status, r.retryAfter)
    }
    fetched++
    const rec: PageRecord = { url: e.url, key: e.key, status: r.status, source: [...e.sources], depth: e.depth, outcome: 'ok', ms: r.ms }
    pages.set(e.key, rec)
    inFlight.delete(e.key)
    const finalUrl = normalizeUrl(r.url) ?? e.url
    if (r.offsite || !sameSite(finalUrl, origin)) {
      rec.outcome = 'redirect-offsite'
      const o = offsite.get(finalUrl) ?? { url: finalUrl, labels: new Set<string>(), from: new Set<string>(), region: 'redirect' }
      for (const l of e.labels) o.labels.add(l)
      offsite.set(finalUrl, o)
      return
    }
    // Sent to a sign-in page: the page exists but needs an account. Recorded, never indexed as content.
    if (pageKey(finalUrl) !== e.key && /\/(login|log-in|signin|sign-in|sign_in|auth|account\/login|wp-login\.php|sso|cas\/login)(\/|$|\?)/i.test(new URL(finalUrl).pathname + '/')) {
      rec.outcome = 'login'
      return
    }
    if (pageKey(finalUrl) !== e.key) {
      // Redirected inside the site: the target is the page; this URL is an alias.
      const tk = pageKey(finalUrl)
      if (pages.has(tk) || inFlight.has(tk)) {
        rec.outcome = 'duplicate'
        rec.duplicateOf = tk
        return
      }
      add(finalUrl, 'redirect', [...e.labels][0] ?? '', e.depth)
      rec.url = finalUrl
    }
    if (r.status === 401 || r.status === 407) return void (rec.outcome = 'login')
    if (r.status === 0 || r.status >= 400) {
      const html = decode(r.bytes, r.type)
      rec.outcome = (r.status === 403 || r.status === 503) && /cloudflare|akamai|incapsula|sucuri|ddos-guard/i.test(r.server + html.slice(0, 3000)) ? 'blocked' : 'error'
      return
    }
    if (/application\/pdf|msword|officedocument|octet-stream/i.test(r.type) || DOCUMENT.test(new URL(finalUrl).pathname)) {
      rec.outcome = 'not-html'
      documents.set(finalUrl, { url: finalUrl, labels: new Set(e.labels), from: new Set() })
      return
    }
    if (!/html|xml/i.test(r.type) && r.type) return void (rec.outcome = 'not-html')
    let html = decode(r.bytes, r.type)
    let info = analyzePage(html, finalUrl)
    if (info.challenge) return void (rec.outcome = 'blocked')
    // Same server HTML at a different URL (same title, same text): the page's own content arrives by
    // script (Next.js/React detail pages). Render it rather than calling it a duplicate.
    const servedTwin = info.words > 15 && rawSeen.find((x) => x.title === info.title && x.path !== new URL(finalUrl).pathname && minhashSimilarity(x.mh, info.minhash) >= 0.95)
    if (!servedTwin) rawSeen.push({ title: info.title, path: new URL(finalUrl).pathname, mh: info.minhash })
    const clientFilled = !!servedTwin && !new URL(finalUrl).search && !info.canonical
    if (clientFilled) raiseRenderBudget()
    // Selective rendering: app shells, client-filled pages, and tab/accordion panels the server leaves empty.
    if ((info.shell || clientFilled || info.emptyPanels > 0 || (info.words < 40 && info.links.length < 5)) && rendered < renderBudget && opts.render && now() < deadline - 8000) {
      rendered++
      const out = await opts.render(finalUrl).catch(() => null)
      if (out?.html) {
        html = out.html
        info = analyzePage(html, finalUrl)
        rec.rendered = true
      }
    }
    // Not rendered: a page that still says something (TripNest's /visa: a heading and two sentences, plus the site's
    // script) is kept with what it says; only one with next to no words is an empty app shell
    if ((info.shell || clientFilled) && !rec.rendered && info.words < SHELL_KEEP_WORDS) {
      rec.outcome = 'shell'
      return
    }
    if (info.noindex) notes.push(`noindex: ${new URL(finalUrl).pathname}`)
    // Soft 404: reads like "not found" or matches the probe page.
    if (
      (info.notFoundish && info.words < 300) ||
      (probeInfo && info.words >= 20 && (minhashSimilarity(info.minhash, probeInfo.minhash) >= 0.8 || (info.title && info.title === probeInfo.title && jaccard(info.fingerprint, probeInfo.fingerprint) > 0.9)) && pageKey(finalUrl) !== pageKey(origin + '/'))
    ) {
      rec.outcome = 'soft-404'
      return
    }
    rec.info = info
    if (!primaryLang.value && info.lang) primaryLang.value = info.lang.slice(0, 2)
    // A copy of the site in another language (/es/integrate): recorded, not indexed, links not followed.
    if (primaryLang.value && info.lang && !info.lang.startsWith(primaryLang.value) && pageKey(finalUrl) !== pageKey(origin + '/')) {
      rec.outcome = 'language'
      delete rec.info
      return
    }
    // Canonical elsewhere on the site: that URL is the page; fetch it if unseen.
    if (info.canonical && sameSite(info.canonical, origin) && pageKey(info.canonical) !== pageKey(finalUrl)) {
      const ck = pageKey(info.canonical)
      add(info.canonical, 'canonical', info.h1, e.depth)
      rec.duplicateOf = ck
      rec.outcome = 'duplicate'
    }
    // A parameter variant of a page already mapped (?doctor=x on /book): same layout → the same place.
    const fu = new URL(finalUrl)
    if (rec.outcome === 'ok' && fu.search && !/^\?(p|page_id|post|pid|id)=[\w-]+$/.test(fu.search)) {
      const bare = pages.get(pageKey(fu.origin + fu.pathname))
      if (bare?.info && jaccard(bare.info.fingerprint, info.fingerprint) >= 0.9) {
        rec.outcome = 'duplicate'
        rec.duplicateOf = bare.key
      }
    }
    // Near-duplicates (print versions, mirrors on another path).
    if (rec.outcome === 'ok' && info.words > 15) {
      // Mirrors and print versions keep the title; profiles on one template differ in it.
      // Same title and same main heading: sites that title every page alike ("Portal, Govt of X") differ in the h1.
      const twin = byMinhash.find((x) => x.title === info.title && x.h1 === info.h1 && minhashSimilarity(x.mh, info.minhash) >= 0.9)
      if (twin) {
        rec.outcome = 'duplicate'
        rec.duplicateOf = twin.key
      } else byMinhash.push({ key: e.key, mh: info.minhash, title: info.title, h1: info.h1 })
    }
    // Language versions: record, do not spend the budget on them.
    for (const alt of info.alternates) {
      if (!sameSite(alt.url, origin)) continue
      const k = pageKey(alt.url)
      if (primaryLang.value && !alt.lang.startsWith(primaryLang.value) && alt.lang !== 'x-default') {
        if (!inventory.has(k)) skip('language', alt.url)
        continue
      }
      add(alt.url, 'canonical', '', e.depth)
    }
    for (const l of info.links) {
      const src: Source = l.region === 'main' ? 'main' : l.region
      add(l.url, src, l.label, e.depth + 1, finalUrl)
    }
    for (const s of info.sections) for (const d of s.docLinks) add(d.url, 'main', d.label, e.depth + 1, finalUrl)
    if (info.refresh) add(info.refresh, 'redirect', '', e.depth)
  }

  // Robots unreachable: only the home page.
  const budget = robots.status === 'unreachable' ? 1 : maxPages
  const workers = Array.from({ length: Math.max(1, opts.concurrency ?? 6) }, async () => {
    while (fetched + inFlight.size < budget && now() < deadline) {
      let [e] = nextBatch(1)
      if (!e && !inFlight.size && now() < t0 + (deadline - t0) * 0.75 && inventory.size > pages.size) {
        // Budget and time left over: sample templates more widely.
        quota += perTemplate
        ;[e] = nextBatch(1)
      }
      if (!e) {
        if (!inFlight.size) return
        await sleep(30)
        continue
      }
      const tk = templateKey(e.url, stats)
      await visit(e)
      // A sample that came back empty (shell, duplicate, error) does not count against its template.
      if (pages.get(e.key)?.outcome !== 'ok' && tk.includes(':')) templateFetched.set(tk, Math.max(0, (templateFetched.get(tk) ?? 1) - 1))
    }
  })
  // Staged maps (docs/MAP_STORAGE_PLAN.md §10b): while fetching, a partial map every `stageMs`.
  let stageBusy = false
  let stageCount = 0
  const stager = opts.onStage
    ? setInterval(() => {
        if (stageBusy || fetched < (opts.firstStagePages ?? 10)) return
        stageBusy = true
        stageCount++
        Promise.resolve()
          .then(() => opts.onStage!(build(false), { stage: stageCount, fetched, known: inventory.size, elapsedMs: now() - t0 }))
          .catch((e) => log(`stage failed: ${(e as Error).message}`))
          .finally(() => (stageBusy = false))
      }, opts.stageMs ?? 45_000)
    : null
  await Promise.all(workers)
  if (stager) clearInterval(stager)
  while (stageBusy) await sleep(50)
  const final = build(true)
  // The documents most likely to hold answers (prospectus, fees…), read with the caller's reader.
  if (opts.readDocument) await readDocs(final.locations.filter((l) => l.kind === 'document'), opts.readDocument, opts.docReads ?? 8, deadline + 60_000)
  return final

  /** Templates, menus, locations and coverage from the pages fetched so far (on a copy: later fetches go on). */
  function build(final: boolean): SiteMap {
    const work = new Map([...pages].map(([k, p]) => [k, { ...p, ...(p.info ? { info: structuredClone(p.info) } : {}) }] as [string, PageRecord]))
    const notesB = [...notes]
    const unfetched = [...inventory.values()].filter((e) => !work.has(e.key))
    if (unfetched.length && final) skipped.budget = unfetched.length

    // ── Stage 4: templates ──
    const okPages = [...work.values()].filter((p) => p.info && p.outcome !== 'duplicate' && p.outcome !== 'soft-404')
    stats = prefixStats([...inventory.values()].map((e) => e.url))
    const tplInput = [
      ...okPages.map((p) => ({ url: p.url, key: templateKey(p.url, stats), fingerprint: p.info!.fingerprint })),
      ...unfetched.map((e) => ({ url: e.url, key: templateKey(e.url, stats) })),
    ]
    const { templates, templateOf } = buildTemplates(tplInput)

    // ── Stage 5: menus and nav paths ──
    let menus = siteMenus(okPages.map((p) => p.info!))
    if (!menus.length && okPages.length >= 3) {
      // No marked-up menu: links present on most pages are the site's navigation.
      const count = new Map<string, { label: string; n: number }>()
      for (const p of okPages)
        for (const l of new Map(p.info!.links.filter((l) => l.label && sameSite(l.url, origin)).map((l) => [pageKey(l.url), l])).values()) {
          const c = count.get(pageKey(l.url)) ?? { label: l.label, n: 0 }
          c.n++
          count.set(pageKey(l.url), c)
        }
      const nodes = [...count.entries()].filter(([, c]) => c.n >= Math.max(3, okPages.length * 0.6)).map(([k, c]) => ({ label: c.label, url: inventory.get(k)?.url ?? 'https://' + k, children: [] }))
      if (nodes.length >= 2) menus = [{ region: 'nav', nodes, pages: okPages.length }]
    }
    const menuMap = menuPaths(menus)
    const known = new Map<string, string[]>()
    const ordered = okPages.sort((a, b) => a.url.split('/').length - b.url.split('/').length)
    for (const p of ordered) {
      const inbound = [...(inventory.get(p.key)?.labels ?? [])][0]
      const np = navPathFor(p.info!, menuMap, known, inbound)
      p.navPath = np.path
      p.navFrom = np.from
      known.set(p.key, np.path)
      p.template = templateOf.get(p.key)
      const size = p.template ? templates.find((t) => t.id === p.template)!.members.length : 1
      const c = classify(p.info!, size)
      p.pageType = c.type
      p.confidence = c.confidence
    }
    const tplType = new Map<string, PageType>()
    for (const t of templates) {
      const votes = new Map<PageType, number>()
      for (const p of okPages.filter((p) => p.template === t.id)) votes.set(p.pageType!, (votes.get(p.pageType!) ?? 0) + (p.confidence ?? 0.5))
      tplType.set(t.id, [...votes].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'other')
    }

    // ── Stage 5b: unmarked site chrome ──
    // Headers and mega-menus built from plain <div>s land in each page's first section. Lines repeated on
    // most pages are furniture: removed from every page and kept once as an "every page" place.
    const chromeLines = new Set<string>()
    const chromeActions = new Map<string, { role: string; name: string; href?: string }>()
    if (okPages.length >= 5) {
      const lineCount = new Map<string, number>()
      for (const p of okPages) for (const l of new Set(p.info!.sections.filter((s) => s.region === 'main').flatMap((s) => s.lines))) lineCount.set(l, (lineCount.get(l) ?? 0) + 1)
      const min = Math.max(4, Math.ceil(okPages.length * 0.5))
      for (const [l, n] of lineCount) if (n >= min) chromeLines.add(l)
      if (chromeLines.size) {
        for (const p of okPages) {
          for (const s of p.info!.sections) {
            if (s.region !== 'main' || !s.lines.some((l) => chromeLines.has(l))) continue
            for (const a of s.actions) if (chromeLines.has(a.name) || [...chromeLines].some((l) => l.includes(a.name))) chromeActions.set(a.name, a)
            s.actions = s.actions.filter((a) => !chromeActions.has(a.name))
            s.lines = s.lines.filter((l) => !chromeLines.has(l))
            s.text = s.text.split('\n').filter((l) => !chromeLines.has(l)).join('\n')
          }
          p.info!.sections = p.info!.sections.filter((s) => s.region !== 'main' || s.heading || s.lines.length || s.actions.length || s.docLinks.length)
        }
        notesB.push(`${chromeLines.size} lines repeat on most pages (unmarked header/menu): indexed once`)
      }
    }

    // ── Stage 6: location index ──
    // Sections that repeat on most pages (header/footer blocks) are one "every page" location.
    const sectionSig = (s: Section) => `${s.region}|${s.heading}|${s.lines.slice(0, 3).join('|')}`
    const sigCount = new Map<string, number>()
    for (const p of okPages) for (const sig of new Set(p.info!.sections.map(sectionSig))) sigCount.set(sig, (sigCount.get(sig) ?? 0) + 1)
    const everyPageMin = Math.max(3, Math.ceil(okPages.length * 0.5))
    const emitted = new Set<string>()
    const locations: Location[] = []
    let n = 0
    const docLabels = new Map<string, Set<string>>()
    for (const p of okPages) {
      const info = p.info!
      const pageType = p.template ? tplType.get(p.template) ?? p.pageType! : p.pageType!
      for (const s of info.sections) {
        const sig = sectionSig(s)
        // Only page furniture (header, footer, sidebar) collapses to one "every page" place; identical main
        // sections on many pages (same hours on every doctor profile) are each that page's own.
        const every = s.region !== 'main' && (sigCount.get(sig) ?? 0) >= everyPageMin
        if (every) {
          if (emitted.has(sig)) continue
          emitted.add(sig)
        }
        for (const d of s.docLinks) docLabels.set(pageKey(d.url), new Set([...(docLabels.get(pageKey(d.url)) ?? []), d.label]))
        const inbound = [...(inventory.get(p.key)?.labels ?? [])].join(' ')
        locations.push({
          id: `L${++n}`,
          kind: 'section',
          url: info.url,
          title: info.h1 || info.title,
          pageType,
          ...(p.template ? { template: p.template } : {}),
          navPath: every ? [] : p.navPath ?? [],
          headingPath: s.headingPath,
          heading: s.heading,
          state: s.state,
          anchors: s.anchors,
          contains: s.kinds,
          summary: s.lines.slice(0, 4).join(' · ').slice(0, 400),
          actions: s.actions.slice(0, 8),
          docs: s.docLinks.slice(0, 20),
          ...(every ? { everyPage: true } : {}),
          ...(p.rendered ? { rendered: true } : {}),
          ...(info.lang ? { lang: info.lang } : {}),
          terms: [inbound, ...s.lines.slice(0, 60)].join('\n').slice(0, 4000),
        })
      }
    }
    if (chromeLines.size) {
      const lines = [...chromeLines]
      locations.push({
        id: `L${++n}`,
        kind: 'section',
        url: origin + '/',
        title: 'Site header and menu',
        pageType: 'home',
        navPath: [],
        headingPath: [],
        heading: 'Site header and menu',
        state: [],
        anchors: [],
        contains: (() => {
          const has = new Set<Kind>(chromeActions.size ? ['action'] : [])
          kindsOf(lines.join('\n'), has)
          return [...has].sort()
        })(),
        summary: lines.slice(0, 6).join(' · ').slice(0, 400),
        actions: [...chromeActions.values()].slice(0, 12),
        docs: [],
        everyPage: true,
        terms: lines.join('\n').slice(0, 3000),
      })
    }
    // Pages known only from links (template members not fetched, budget leftovers): named by their link text.
    for (const e of unfetched) {
      const tpl = templateOf.get(e.key)
      const t = tpl ? templates.find((x) => x.id === tpl) : undefined
      const label = [...e.labels][0] ?? decodeURIComponent(new URL(e.url).pathname.split('/').filter(Boolean).at(-1) ?? '').replace(/[-_]+/g, ' ')
      const parentNav = navPathFor({ url: e.url, breadcrumb: [], h1: label, title: label }, menuMap, known, label)
      locations.push({
        id: `L${++n}`,
        kind: 'page',
        url: e.url,
        title: label,
        pageType: tpl ? tplType.get(tpl) ?? 'other' : 'other',
        ...(tpl ? { template: tpl } : {}),
        navPath: parentNav.path,
        headingPath: [],
        heading: label,
        state: [],
        anchors: [],
        contains: [],
        summary: t ? `Same layout as ${t.sampled[0] ? new URL(t.sampled[0]).pathname : t.key}` : '',
        actions: [],
        docs: [],
        terms: [...e.labels].join(' '),
      })
      // Map the template, not the page: the sampled pages' shared sections exist here too (inferred).
      if (t) {
        const samples = t.sampled.map((u) => work.get(pageKey(u))?.info).filter((x): x is PageInfo => !!x)
        const count = new Map<string, { n: number; s: Section; h1: string }>()
        for (const info of samples)
          for (const s of info.sections)
            if (s.region === 'main' && s.heading && s.heading !== info.h1 && !s.headingPath.slice(1).includes(info.h1)) {
              const c = count.get(s.heading)
              count.set(s.heading, { n: (c?.n ?? 0) + 1, s, h1: info.h1 })
            }
        for (const { n: seen, s, h1 } of count.values()) {
          if (seen < Math.max(2, Math.ceil(samples.length * 0.6))) continue
          locations.push({
            id: `L${++n}`,
            kind: 'section',
            inferred: true,
            url: e.url,
            title: label,
            pageType: tplType.get(tpl!) ?? 'other',
            template: tpl!,
            navPath: parentNav.path,
            headingPath: s.headingPath.map((h) => (h === h1 ? label : h)),
            heading: s.heading,
            state: s.state,
            anchors: s.anchors.filter((a) => a.kind !== 'text' || a.value === s.heading),
            contains: s.kinds,
            summary: `Same layout as ${new URL(t.sampled[0]!).pathname}`,
            actions: s.actions.map((a) => ({ role: a.role, name: a.name })),
            docs: [],
            terms: [...e.labels].join(' '),
          })
        }
      }
    }
    for (const d of documents.values()) {
      const labels = [...d.labels, ...(docLabels.get(pageKey(d.url)) ?? [])]
      const from = [...d.from][0]
      const fromPage = from ? work.get(pageKey(from)) : undefined
      const label = labels[0] ?? decodeURIComponent(new URL(d.url).pathname.split('/').at(-1) ?? '')
      locations.push({
        id: `L${++n}`,
        kind: 'document',
        url: d.url,
        title: label,
        pageType: fromPage?.pageType ?? 'other',
        navPath: fromPage?.navPath ?? [],
        headingPath: [],
        heading: label,
        state: [],
        anchors: [],
        contains: ['document'],
        summary: from ? `Linked from ${new URL(from).pathname}` : '',
        actions: [],
        docs: [{ label, url: d.url, ext: (/\.(\w+)$/.exec(new URL(d.url).pathname)?.[1] ?? '').toLowerCase(), ...(/\b20\d{2}(?:\s?[-–/]\s?\d{2,4})?\b/.exec(labels.join(' ')) ? { year: /\b20\d{2}(?:\s?[-–/]\s?\d{2,4})?\b/.exec(labels.join(' '))![0] } : {}) }],
        terms: labels.join(' '),
      })
    }
    for (const o of offsite.values()) {
      const label = [...o.labels][0] ?? hostOf(o.url)
      locations.push({
        id: `L${++n}`,
        kind: 'offsite',
        url: o.url,
        title: label,
        pageType: 'other',
        navPath: menuMap.get(pageKey(o.url)) ?? [],
        headingPath: [],
        heading: label,
        state: [],
        anchors: [],
        contains: [],
        summary: `Off-site (${hostOf(o.url)})`,
        actions: [],
        docs: [],
        terms: [...o.labels].join(' '),
        linkedFrom: o.from.size,
      })
    }

    // The same section twice on one page (mobile and desktop copies of a FAQ): keep one.
    {
      const seen = new Set<string>()
      for (let i = locations.length - 1; i >= 0; i--) {
        const l = locations[i]!
        const k = `${l.url}|${l.heading}|${l.summary}|${l.state.map((s) => s.name).join('>')}`
        if (seen.has(k)) locations.splice(i, 1)
        else seen.add(k)
      }
    }
    // ── Stage 7: coverage ──
    const outcomes: Record<string, number> = {}
    for (const p of work.values()) outcomes[p.outcome] = (outcomes[p.outcome] ?? 0) + 1
    const sections = locations.filter((l) => l.kind === 'section')
    const represented = (k: string) => work.get(k)?.info || templateOf.has(k)
    const sitemapCovered = sitemapUrls.size ? [...sitemapUrls].filter(represented).length / sitemapUrls.size : 0
    const linked = [...inventory.values()].filter((e) => [...e.sources].some((s) => s !== 'sitemap')).length
    const okCount = outcomes.ok ?? 0
    const access: Coverage['access'] =
      !work.size || (okCount === 0 && (outcomes.blocked ?? 0) > 0) ? 'blocked' : okCount === 0 ? 'empty' : (outcomes.blocked ?? 0) + (outcomes.error ?? 0) > work.size * 0.2 ? 'partial' : 'ok'
    const shellsUnrendered = outcomes.shell ?? 0
    if (outcomes.login) notesB.push(`${outcomes.login} page(s) need a sign-in and were not mapped`)
    if (shellsUnrendered) notesB.push(`${shellsUnrendered} page(s) need JavaScript and were not rendered`)
    const coverage: Coverage = {
      elapsedMs: now() - t0,
      robots: robots.status,
      sitemapFiles,
      discovered: { total: inventory.size, ...disc },
      fetched,
      rendered,
      outcomes,
      skipped,
      templates: templates.length,
      templatePages: templates.reduce((s, t) => s + t.members.length, 0),
      unsampledTemplates: templates.filter((t) => !t.sampled.length).map((t) => t.key),
      singletons: okPages.filter((p) => !p.template).length,
      sitemapCovered: Math.round(sitemapCovered * 100) / 100,
      linksNotInSitemap: sitemapUrls.size ? [...inventory.values()].filter((e) => !sitemapUrls.has(e.key) && !e.sources.has('sitemap')).length : linked,
      sections: sections.length,
      sectionsWithIdAnchor: sections.filter((s) => s.anchors.some((a) => a.kind === 'id')).length,
      revealedSections: sections.filter((s) => s.state.length).length,
      hiddenDropped: okPages.reduce((s, p) => s + p.info!.hiddenDropped, 0),
      shellsUnrendered,
      documents: documents.size,
      offsite: offsite.size,
      access,
      notes: notesB,
    }
    if (final) log(`mapped ${origin}: ${fetched} fetched, ${locations.length} locations, ${coverage.elapsedMs} ms`)
    return {
      origin,
      lang: primaryLang.value,
      pages: [...work.values()],
      templates: templates.map((t) => ({ ...t, pageType: tplType.get(t.id) ?? 'other' })),
      menus,
      locations,
      coverage,
    }
  }
}

export { describe }

/** Documents worth reading first: the ones visitors' questions are answered in. */
const DOC_PRIORITY = /prospectus|brochure|fee|fees|scholar|admission|eligib|information bulletin|bulletin|refund|hostel|calendar|schedule|dates|notice|शुल्क|प्रवेश/i

/** Reads the most useful documents' text into their locations, so search can find what is inside them. */
async function readDocs(docs: Location[], read: (url: string) => Promise<string | null>, max: number, deadline: number): Promise<void> {
  const seen = new Set<string>()
  const pick = docs
    .filter((d) => /\.pdf$/i.test(new URL(d.url).pathname))
    .map((d) => ({ d, rank: (DOC_PRIORITY.test(`${d.heading} ${d.url}`) ? 2 : 0) + (/\b20\d{2}\b/.test(`${d.heading} ${d.url}`) ? 1 : 0) }))
    .filter((x) => x.rank >= 2)
    .sort((a, b) => b.rank - a.rank)
    .filter((x) => !seen.has(x.d.url) && (seen.add(x.d.url), true))
    .slice(0, max)
  for (let i = 0; i < pick.length; i += 2) {
    if (now() > deadline) break
    await Promise.all(
      pick.slice(i, i + 2).map(async ({ d }) => {
        const text = await read(d.url).catch(() => null)
        if (!text) return
        const lines = text.split(/\n+/).map((l) => l.replace(/\s+/g, ' ').trim()).filter((l) => l.length > 2)
        const body = lines.join('\n').slice(0, 6000)
        d.terms = `${d.terms}\n${body}`
        d.summary = `${d.summary ? d.summary + ' · ' : ''}${lines.slice(0, 3).join(' · ').slice(0, 240)}`
        if (/₹|rs\.?\s?\d|inr|\bfee/i.test(body)) d.contains = [...new Set([...d.contains, 'price' as Kind])]
      }),
    )
  }
}
