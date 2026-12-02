// Site structure: URL templates (confirmed by page structure), the site's menus as one tree, a menu
// path for every page, and a page type for every page. Pure.

import type { MenuNode, PageInfo } from './page.ts'
import { pageKey, shapeOf } from './url.ts'

// ── templates ──

/** Children counts per path prefix, from the whole URL inventory. */
export function prefixStats(urls: string[]): Map<string, Set<string>> {
  const m = new Map<string, Set<string>>()
  for (const u of urls) {
    const segs = new URL(u).pathname.split('/').filter(Boolean)
    for (let i = 0; i < segs.length; i++) {
      const prefix = '/' + segs.slice(0, i).map(shapeOf).join('/')
      const set = m.get(prefix) ?? new Set<string>()
      set.add(shapeOf(segs[i]!))
      m.set(prefix, set)
    }
  }
  return m
}

/**
 * A URL's provisional template: ids, dates and hashes always generalise; a segment generalises when its
 * parent has many children (≥ 25 at the root, where /about and /fees are separate pages; ≥ 4 below).
 * ?p=123 and ?id=… style queries keep their key with the value generalised; ?page=n is pagination.
 */
export function templateKey(url: string, stats: Map<string, Set<string>>): string {
  const u = new URL(url)
  const segs = u.pathname.split('/').filter(Boolean)
  const out: string[] = []
  for (let i = 0; i < segs.length; i++) {
    const shaped = shapeOf(segs[i]!)
    if (shaped.startsWith(':')) {
      out.push(shaped)
      continue
    }
    const prefix = '/' + segs.slice(0, i).map(shapeOf).join('/')
    const siblings = stats.get(prefix)?.size ?? 0
    const isLast = i === segs.length - 1
    // Never at the root: flat sites keep every page there (/about.php, /hostel-fees.php), and those are
    // distinct pages, not one template. Root ids (:n, :id, :uuid) still generalise above.
    out.push(i > 0 && siblings >= 6 && (isLast || siblings >= 10) ? ':x' : shaped)
  }
  const q = [...u.searchParams.keys()].sort().map((k) => (/^(p|page_id|post|pid)$/i.test(k) ? `${k}=${u.searchParams.get(k)}` : /^(page|paged|pg|start|offset)$/i.test(k) && /^\d+$/.test(u.searchParams.get(k)!) ? `${k}=:n` : `${k}=:v`))
  return '/' + out.join('/') + (q.length ? '?' + q.join('&') : '')
}

export const jaccard = (a: string[] | Set<string>, b: string[] | Set<string>) => {
  const A = a instanceof Set ? a : new Set(a)
  const B = b instanceof Set ? b : new Set(b)
  if (!A.size && !B.size) return 1
  let both = 0
  for (const x of A) if (B.has(x)) both++
  return both / (A.size + B.size - both)
}

export type Template = { id: string; key: string; members: string[]; sampled: string[]; fingerprint: string[] }

/**
 * Final templates: pages grouped by provisional key, then split where the structure disagrees (a
 * /x/:x group holding both a list and a detail page), then merged across keys where the structure is
 * the same and the URL shapes match except one segment. Groups of one are plain pages, not templates.
 */
export function buildTemplates(
  pages: { url: string; key: string; fingerprint?: string[] }[],
  { split = 0.55, merge = 0.8 }: { split?: number; merge?: number } = {},
): { templates: Template[]; templateOf: Map<string, string> } {
  const byKey = new Map<string, typeof pages>()
  for (const p of pages) byKey.set(p.key, [...(byKey.get(p.key) ?? []), p])
  type Group = { key: string; members: string[]; sampled: string[]; fp: Set<string> }
  const groups: Group[] = []
  for (const [key, ps] of byKey) {
    const local: Group[] = []
    for (const p of ps) {
      const fp = p.fingerprint ? new Set(p.fingerprint) : null
      const g = fp ? local.find((x) => x.fp.size && jaccard(x.fp, fp) >= split) : local.find((x) => !x.fp.size) ?? local[0]
      if (g) {
        g.members.push(p.url)
        if (fp) {
          g.sampled.push(p.url)
          if (!g.fp.size) for (const x of fp) g.fp.add(x)
        }
      } else local.push({ key, members: [p.url], sampled: fp ? [p.url] : [], fp: fp ?? new Set() })
    }
    // Unsampled members join the biggest sampled group of their key.
    const unsampled = local.filter((g) => !g.fp.size)
    const sampled = local.filter((g) => g.fp.size).sort((a, b) => b.members.length - a.members.length)
    if (sampled.length && unsampled.length) for (const u of unsampled) sampled[0]!.members.push(...u.members)
    groups.push(...(sampled.length ? sampled : unsampled))
  }
  // Merge sibling keys with the same structure: /doctors/:x and /specialists/:x on one layout stay apart
  // (different first segment), /blog/2024/:x and /blog/2025/:x merge.
  const shape = (k: string) => k.split('?')[0]!.split('/').filter(Boolean)
  const wild = (k: string) => /:(x|n|id|uuid|hash|date|v)(?![\w-])/.test(k)
  for (let i = 0; i < groups.length; i++) {
    for (let j = i + 1; j < groups.length; j++) {
      const a = groups[i]!
      const b = groups[j]!
      if (!a.fp.size || !b.fp.size || !wild(a.key) || !wild(b.key)) continue
      const sa = shape(a.key)
      const sb = shape(b.key)
      if (sa.length !== sb.length || sa.length < 2 || sa[0] !== sb[0]) continue
      if (sa.filter((s, k) => s !== sb[k]).length !== 1) continue
      if (jaccard(a.fp, b.fp) < merge) continue
      a.members.push(...b.members)
      a.sampled.push(...b.sampled)
      groups.splice(j--, 1)
    }
  }
  const templates: Template[] = []
  const templateOf = new Map<string, string>()
  let n = 0
  for (const g of groups.filter((g) => g.members.length >= 2 && wild(g.key)).sort((a, b) => b.members.length - a.members.length)) {
    const id = `T${++n}`
    templates.push({ id, key: g.key, members: g.members, sampled: g.sampled, fingerprint: [...g.fp].slice(0, 300) })
    for (const m of g.members) templateOf.set(pageKey(m), id)
  }
  return { templates, templateOf }
}

// ── menus → site tree ──

export type SiteMenu = { region: string; nodes: MenuNode[]; pages: number }

const menuSig = (nodes: MenuNode[]) => nodes.map((n) => n.label.toLowerCase()).join('|')
const size = (nodes: MenuNode[]): number => nodes.reduce((s, n) => s + 1 + size(n.children), 0)

/**
 * Menus that repeat on several pages are the site's menus (a menu on one page is just links). For each
 * repeated signature the richest copy is kept (mega menus are sometimes trimmed on inner pages).
 */
export function siteMenus(pages: Pick<PageInfo, 'menus'>[]): SiteMenu[] {
  const bySig = new Map<string, { region: string; nodes: MenuNode[]; pages: number }>()
  for (const p of pages) {
    const seen = new Set<string>()
    for (const m of p.menus) {
      const sig = m.region + ':' + menuSig(m.nodes)
      if (seen.has(sig)) continue
      seen.add(sig)
      const cur = bySig.get(sig)
      if (!cur) bySig.set(sig, { region: m.region, nodes: m.nodes, pages: 1 })
      else {
        cur.pages++
        if (size(m.nodes) > size(cur.nodes)) cur.nodes = m.nodes
      }
    }
  }
  const min = pages.length >= 3 ? Math.min(3, Math.ceil(pages.length * 0.3)) : 1
  return [...bySig.values()].filter((m) => m.pages >= min && size(m.nodes) >= 2).sort((a, b) => b.pages - a.pages || size(b.nodes) - size(a.nodes))
}

/** Every URL in the site menus with its label path ("Admissions > Fees"). Header/nav first, then aside, then footer. */
export function menuPaths(menus: SiteMenu[]): Map<string, string[]> {
  const out = new Map<string, string[]>()
  const order = (r: string) => (r === 'nav' || r === 'header' ? 0 : r === 'aside' ? 1 : 2)
  for (const m of [...menus].sort((a, b) => order(a.region) - order(b.region))) {
    const walk = (nodes: MenuNode[], trail: string[]) => {
      for (const n of nodes) {
        const t = [...trail, n.label]
        if (n.url) {
          const k = pageKey(n.url)
          if (!out.has(k) || out.get(k)!.length > t.length + 1) out.set(k, t)
        }
        walk(n.children, t)
      }
    }
    walk(m.nodes, m.region === 'footer' ? ['Footer'] : [])
  }
  return out
}

/** A page's place in the site: breadcrumb first (the site says it), then the menus, then its parent's place. */
export function navPathFor(
  page: Pick<PageInfo, 'url' | 'breadcrumb' | 'h1' | 'title'>,
  menuMap: Map<string, string[]>,
  known: Map<string, string[]>,
  inbound?: string,
): { path: string[]; from: 'breadcrumb' | 'menu' | 'parent' | 'link' | 'none' } {
  const k = pageKey(page.url)
  const crumbs = page.breadcrumb.map((c) => c.label).filter((l) => l && !/^(home|होम|मुखपृष्ठ)$/i.test(l))
  if (crumbs.length) return { path: crumbs, from: 'breadcrumb' }
  const m = menuMap.get(k)
  if (m) return { path: m, from: 'menu' }
  const u = new URL(page.url)
  // ?page=2 of a known listing: the listing's place.
  if (u.search) {
    const bare = pageKey(u.origin + u.pathname)
    const p = menuMap.get(bare) ?? known.get(bare)
    if (p) return { path: p, from: 'parent' }
  }
  const name = (inbound && !/^(next|previous|prev|more|read more|view all|click here|»|«|›|‹|\d+)$/i.test(inbound) ? inbound : page.h1 || page.title.split(/\s[|–-]\s/)[0] || '').trim()
  const segs = u.pathname.split('/').filter(Boolean)
  for (let i = segs.length - 1; i > 0; i--) {
    const parent = pageKey(`${u.origin}/${segs.slice(0, i).join('/')}`)
    const p = menuMap.get(parent) ?? known.get(parent)
    if (p) return { path: [...p, name].filter(Boolean), from: 'parent' }
  }
  return name ? { path: [name], from: inbound ? 'link' : 'none' } : { path: [], from: 'none' }
}

// ── page types ──

export const PAGE_TYPES = [
  'home', 'fees', 'contact', 'about', 'admissions', 'courses', 'profile', 'people', 'product', 'listing', 'article', 'notices', 'faq',
  'form', 'services', 'docs', 'policy', 'careers', 'events', 'gallery', 'login', 'search', 'other',
] as const
export type PageType = (typeof PAGE_TYPES)[number]

const TYPE_RULES: [PageType, RegExp, number][] = [
  ['fees', /\b(fees?|fee[- ]structure|pricing|prices?|plans?|tariffs?|charges|rates?|cost|packages?|शुल्क)\b/i, 3],
  ['contact', /\b(contact|reach us|find us|locations?|directions|helpline|संपर्क)\b/i, 3],
  ['about', /\b(about|who we are|our story|history|vision|mission|overview|परिचय|हमारे बारे में)\b/i, 2],
  ['admissions', /\b(admissions?|apply|eligibility|how to apply|prospectus|प्रवेश)\b/i, 3],
  ['courses', /\b(courses?|programmes?|programs?|degrees?|curriculum|syllabus|departments?)\b/i, 2],
  ['people', /\b(doctors|our team|faculty|staff|team|people|leadership|specialists|directory|officials|who'?s who)\b/i, 2],
  ['notices', /\b(notices?|notifications?|circulars?|announcements?|tenders?|downloads?|orders|सूचना|अधिसूचना)\b/i, 3],
  ['faq', /\b(faqs?|frequently asked|questions|help center|help centre)\b/i, 3],
  ['form', /\b(book(ing)?|appointment|register|registration|apply online|enquiry|enquire|request a)\b/i, 2],
  ['services', /\b(services?|treatments?|specialit(y|ies)|facilities|departments?|solutions|schemes?|योजना)\b/i, 2],
  ['docs', /\b(docs|documentation|guide|api|reference|tutorial|getting started|manual)\b/i, 2],
  ['policy', /\b(privacy|terms|refund|cancellation|shipping|returns?|policy|disclaimer|cookies?|accessibility statement|rti)\b/i, 3],
  ['careers', /\b(careers?|jobs?|vacanc(y|ies)|recruitment|openings|भर्ती)\b/i, 3],
  ['events', /\b(events?|calendar|webinars?|schedule)\b/i, 1.5],
  ['gallery', /\b(gallery|photos?|videos?|media)\b/i, 1.5],
  ['article', /\b(blog|news|press|articles?|stories|updates)\b/i, 1.5],
  ['login', /\b(log ?in|sign ?in|my account|portal login)\b/i, 2],
  ['search', /\b(search results?)\b/i, 3],
]

const LD_TYPES: [RegExp, PageType][] = [
  [/^(Product|ProductGroup|Offer|AggregateOffer)$/, 'product'],
  [/^(Physician|Person|ProfilePage|Dentist)$/, 'profile'],
  [/^(Article|NewsArticle|BlogPosting|Report)$/, 'article'],
  [/^FAQPage$/, 'faq'],
  [/^(ContactPage)$/, 'contact'],
  [/^(AboutPage)$/, 'about'],
  [/^(CollectionPage|ItemList|SearchResultsPage)$/, 'listing'],
  [/^(Event|EventSeries)$/, 'events'],
  [/^(Course|EducationalOccupationalProgram)$/, 'courses'],
  [/^(TechArticle|APIReference)$/, 'docs'],
]

/** Rule-based page type with a 0–1 confidence; `templateSize` > 1 favours detail/listing types. */
export function classify(page: PageInfo, templateSize = 1): { type: PageType; confidence: number } {
  const u = new URL(page.url)
  if ((u.pathname === '/' && !u.search) || /^\/(index|home)(\.\w+)?$/i.test(u.pathname) || /^\/[a-z]{2}(-[a-z]{2})?\/?$/i.test(u.pathname)) return { type: 'home', confidence: 1 }
  for (const [re, t] of LD_TYPES) if (page.ldTypes.some((x) => re.test(x))) return { type: t, confidence: 0.9 }
  const score = new Map<PageType, number>()
  const add = (t: PageType, v: number) => score.set(t, (score.get(t) ?? 0) + v)
  const urlText = decodeURIComponent(u.pathname).replace(/[-_/.]+/g, ' ')
  if (/^\/(docs?|documentation|api|reference|guides?|kb|knowledge-base|help-center)(\/|$)/i.test(u.pathname)) add('docs', 4)
  const head = `${page.h1} ${page.title.split(/\s[|–-]\s/)[0]}`
  for (const [t, re, w] of TYPE_RULES) {
    if (re.test(urlText)) add(t, w)
    if (re.test(head)) add(t, w * 1.2)
  }
  const kinds = new Set(page.sections.flatMap((s) => s.kinds))
  const docLinks = page.sections.reduce((n, s) => n + s.docLinks.length, 0)
  if (docLinks >= 5) add('notices', 2)
  if (kinds.has('price') && kinds.has('table')) add('fees', 1.5)
  if (kinds.has('address') && kinds.has('phone')) add('contact', 1)
  if (kinds.has('form') && page.sections.length <= 4) add('form', 1)
  const mainLinks = page.links.filter((l) => l.region === 'main').length
  // A shop's category of six products: few links, but four or more to pages of one kind (/p/…) beside prices
  const detailLinks = new Map<string, Set<string>>()
  for (const l of page.links) {
    if (l.region !== 'main') continue
    try {
      const p = new URL(l.url, page.url).pathname.split('/').filter(Boolean)
      // A product's own "Similar products" (/p/ from /p/) is not a listing
      if (p.length >= 2 && p[0] !== u.pathname.split('/').filter(Boolean)[0]) detailLinks.set(p[0]!, (detailLinks.get(p[0]!) ?? new Set()).add(p.join('/')))
    } catch {}
  }
  const cards = Math.max(0, ...[...detailLinks.values()].map((s) => s.size))
  if ((mainLinks >= 12 && page.words < mainLinks * 12) || (cards >= 4 && kinds.has('price'))) add('listing', 2.5)
  else if (templateSize > 1) add('profile', 0.5), add('article', 0.5), add('product', kinds.has('price') ? 2 : 0)
  const best = [...score].sort((a, b) => b[1] - a[1])[0]
  if (!best || best[1] < 1.5) return { type: 'other', confidence: 0.3 }
  const second = [...score].sort((a, b) => b[1] - a[1])[1]?.[1] ?? 0
  return { type: best[0], confidence: Math.min(0.95, 0.5 + (best[1] - second) / 8) }
}
