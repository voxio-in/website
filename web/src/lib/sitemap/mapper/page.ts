// One page → where things are on it. Sections follow the heading outline; a section inside a closed
// tab, accordion, <details> or modal records the click that reveals it (its reach path). Content that is
// hidden with no control to reveal it is dropped (cloaked or dead), never promised to a visitor.
// Also: links by region, menus as trees, breadcrumbs, JSON-LD, and signals for app shells, bot
// challenges and "not found" pages. Pure: HTML in, data out.

import type { AnyNode, Document } from 'domhandler'
import { ancestors, attr, BLOCK, byId, cls, descendants, find, findAll, hiddenHere, isEl, kids, nameOf, parse, squash, textOf, type Element } from './dom.ts'
import { DOCUMENT, normalizeUrl } from './url.ts'

export type Step = { action: 'click'; role: 'tab' | 'button' | 'summary' | 'link'; name: string }
export type Kind =
  | 'table' | 'form' | 'price' | 'phone' | 'email' | 'address' | 'map' | 'document' | 'hours' | 'date' | 'video' | 'list' | 'faq' | 'action' | 'image'
export type Anchor = { kind: 'id' | 'role' | 'text'; value: string; role?: string }
export type Region = 'main' | 'nav' | 'header' | 'footer' | 'aside' | 'breadcrumb'
export type DocLink = { label: string; url: string; ext: string; year?: string }
export type Action = { role: string; name: string; href?: string }

export type Section = {
  heading: string
  headingPath: string[]
  level: number
  region: 'main' | 'aside' | 'footer' | 'header'
  state: Step[]
  anchors: Anchor[]
  kinds: Kind[]
  lines: string[]
  text: string
  docLinks: DocLink[]
  actions: Action[]
}
export type PageLink = { url: string; label: string; region: Region; heading?: string }
export type MenuNode = { label: string; url?: string; children: MenuNode[] }
export type Menu = { region: Region; label: string; nodes: MenuNode[] }
export type Crumb = { label: string; url?: string }

export type PageInfo = {
  url: string
  title: string
  h1: string
  lang: string
  canonical?: string
  alternates: { lang: string; url: string }[]
  noindex: boolean
  refresh?: string
  links: PageLink[]
  menus: Menu[]
  breadcrumb: Crumb[]
  sections: Section[]
  ldTypes: string[]
  /** The page is an app shell: little server text, a mount point or "enable JavaScript". */
  shell: boolean
  /** Tab or accordion controls whose panels are empty in the served HTML (filled by script). */
  emptyPanels: number
  /** A bot challenge / WAF interstitial, not the site's page. */
  challenge: boolean
  /** Reads like "page not found". */
  notFoundish: boolean
  /** Hidden content with no control that reveals it: dropped. */
  hiddenDropped: number
  words: number
  fingerprint: string[]
  minhash: number[]
}

// ── text classifiers ──
const PRICE = /(?:₹|rs\.?|inr|\$|usd|€|eur|£|gbp|aed|¥)\s?\d|\d[\d,.]*\s?(?:\/-|rupees|lakhs?|lacs?|crores?|cr\b|per (?:annum|year|semester|month|visit|night|person))|\b(?:fees?|price|cost|charges?|tariff|rate|mrp)\b[^.\n]{0,40}\d/i
const PHONE = /(?:\+?91[\s-]?)?(?:\(?0?\d{2,4}\)?[\s-]?)?\d{3,5}[\s-]?\d{4,6}|\b1800[\s-]?\d{3}[\s-]?\d{3,4}\b/
const PHONE_CTX = /\b(phone|tel|call|mobile|contact|helpline|toll[- ]?free|whats ?app|ph\.?|mob\.?)\b|☎|📞/i
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.]{2,}/
const ADDRESS = /\b(address|addr\.?|road|rd\.|street|st\.|marg|nagar|sector|colony|floor|building|lane|avenue|suite|district|tehsil|p\.?o\.?)\b[^\n]{0,80}\b\d{6}\b|\b\d{6}\b[^\n]{0,30}\b(india|rajasthan|delhi|maharashtra|karnataka|tamil|uttar|bihar|gujarat|kerala|punjab|haryana|bengal|telangana|andhra|odisha|assam|madhya)\b|\b(address|our location|visit us|reach us)\b/i
const HOURS = /\b\d{1,2}(?::\d{2})?\s?(?:am|pm|a\.m\.|p\.m\.)\b|\b(mon|tue|wed|thu|fri|sat|sun)[a-z]*\s?(?:-|–|to)\s?(mon|tue|wed|thu|fri|sat|sun)|\b(timings?|opening hours|opd hours|working hours|office hours|business hours|open 24)/i
const DATE = /\b(last date|deadline|due date|closing date|starts? on|from|till|until|w\.?e\.?f\.?|valid (?:till|from)|schedule)\b[^\n]{0,40}\b(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}|\d{1,2}(?:st|nd|rd|th)?\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2})/i
const ACTION_VERB = /^(book|apply|register|enrol|enroll|sign ?up|subscribe|buy|add to (?:cart|bag)|order|pay|donate|download|request|schedule|get (?:a )?quote|contact (?:us|sales)|enquire|inquire|start|try|join|check (?:status|availability|result)|track|login|log in|sign in|submit)\b/i
const NOT_FOUND = /\b(page not found|404|not be found|could ?n[o']t be found|doesn'?t exist|does not exist|no longer available|nothing (?:was )?found|page you (?:are|were) looking for|broken link|पृष्ठ नहीं मिला)\b/i
const CHALLENGE = /just a moment|attention required|checking your browser|verify(?:ing)? you are (?:a )?human|enable javascript and cookies|ddos protection by|cf-browser-verification|cf_chl_|captcha-delivery|px-captcha|_incapsula_resource|request unsuccessful\. incapsula|pardon our interruption|access denied.{0,40}(reference|edgesuite)|are you a robot|bot (?:check|protection)/i
const ENABLE_JS = /(enable|turn on|requires?) javascript|javascript (?:is )?(?:required|disabled)|you need to enable javascript/i
const CHROME_CLASS = /(^|[\s_-])(cookie|consent|gdpr|cc-window|skip-link|skip-to|screen-reader-shortcut|accessibility-?(bar|widget|toolbar)|announcement-?bar|promo-?bar|offer-?bar|ticker|back-to-top|scroll-?top|chat-?widget|whatsapp-?float|newsletter-popup|preloader|loader)([\s_-]|$)/i
const HEADER_CLASS = /(^|[\s])(site-header|masthead|navbar|main-nav|main-menu|top-?bar|topbar|header|header-wrap|header-area|mega-?menu|primary-menu|menu-bar|navigation)(\s|$)/i
const FOOTER_CLASS = /(^|[\s])(site-footer|footer|footer-area|footer-wrap|colophon|bottom-bar)(\s|$)/i
const ASIDE_CLASS = /(^|[\s])(sidebar|side-bar|widget-area|left-sidebar|right-sidebar|sidenav|side-nav|docs-sidebar|toc|table-of-contents)(\s|$)/i
const BREADCRUMB = /breadcrumb|crumbs/i
const HEADING = /^h([1-6])$/

export const kindsOf = (text: string, has: Set<Kind>) => {
  if (PRICE.test(text)) has.add('price')
  if (EMAIL.test(text)) has.add('email')
  if (PHONE_CTX.test(text) && PHONE.test(text)) has.add('phone')
  if (ADDRESS.test(text)) has.add('address')
  if (HOURS.test(text)) has.add('hours')
  if (DATE.test(text)) has.add('date')
}

const extOf = (url: string) => (/\.(\w+)(?:$|\?)/.exec(new URL(url).pathname)?.[1] ?? '').toLowerCase()
const YEAR = /\b(20\d{2})(?:\s?[-–/]\s?(\d{2,4}))?\b/

/** A heading level for the element, or 0. Bold-only paragraphs and table captions count as level 6. */
function headingLevel(el: Element): number {
  const m = HEADING.exec(el.name)
  if (m) return Number(m[1])
  if (attr(el, 'role') === 'heading') return Number(attr(el, 'aria-level')) || 2
  // Headings drawn with classes, not <h*> (React/Tailwind/Bootstrap sites): short text, no blocks inside.
  if ((el.name === 'div' || el.name === 'p' || el.name === 'span') && /(^|[\s_-])(title|heading|headline|section-title|card-title|h[1-6]|font-(bold|semibold|extrabold)|text-(xl|2xl|3xl|4xl|lg))([\s_-]|$)/.test(cls(el)) && !find(el, (e) => BLOCK.has(e.name) || e.name === 'a' || e.name === 'button')) {
    const t = textOf(el)
    if (t.length >= 3 && t.length <= 70 && !/[.!,;:]$/.test(t) && !/^\d[\d,.\s%+-]*$/.test(t)) return /text-(3xl|4xl)|h[12]\b/.test(cls(el)) ? 2 : /text-(2xl|xl)|h3\b/.test(cls(el)) ? 3 : 4
  }
  if ((el.name === 'p' || el.name === 'div') && !find(el, (e) => BLOCK.has(e.name))) {
    const ks = kids(el).filter((k) => !(k.type === 'text' && !(k as unknown as { data: string }).data.trim()))
    if (ks.length === 1 && isEl(ks[0]) && (ks[0].name === 'strong' || ks[0].name === 'b')) {
      const t = textOf(el)
      if (t.length >= 3 && t.length <= 80 && !/[.!,;]$/.test(t)) return 6
    }
  }
  return 0
}

/** Elements that reveal a target id: aria-controls, data-(bs-)target, href="#id", Elementor data-tab. */
function openerIndex(doc: Document): Map<string, Element> {
  const m = new Map<string, Element>()
  for (const e of descendants(doc)) {
    const ids: string[] = []
    const ac = attr(e, 'aria-controls')
    if (ac) ids.push(...ac.split(/\s+/))
    for (const a of ['data-bs-target', 'data-target', 'data-toggle-target', 'data-tab-target', 'data-panel']) {
      const v = attr(e, a)
      if (v) ids.push(v.replace(/^#/, ''))
    }
    const href = attr(e, 'href')
    if (href && /^#[\w-]+$/.test(href) && (attr(e, 'role') === 'tab' || /tab|toggle|accordion|collapse/i.test(cls(e) + (attr(e, 'data-toggle') ?? '') + (attr(e, 'data-bs-toggle') ?? ''))))
      ids.push(href.slice(1))
    for (const id of ids) if (id && !m.has(id)) m.set(id, e)
  }
  return m
}

const roleOfOpener = (e: Element): Step['role'] => {
  const role = attr(e, 'role')
  if (role === 'tab' || ancestors(e).some((a) => attr(a, 'role') === 'tablist') || /\btab\b|tab-title|tabs__tab|nav-link/.test(cls(e))) return 'tab'
  if (e.name === 'summary') return 'summary'
  if (e.name === 'a') return 'link'
  return 'button'
}

/** What reveals this hidden container, if anything. */
function openerFor(el: Element, doc: Document, index: Map<string, Element>): Step | null {
  const id = attr(el, 'id')
  const by = attr(el, 'aria-labelledby')
  // Set by the renderer for panels it revealed by clicking.
  const marked = attr(el, 'data-voxio-step')
  if (marked) {
    try {
      const s = JSON.parse(marked) as { role: Step['role']; name: string }
      return { action: 'click', role: s.role, name: s.name }
    } catch {}
  }
  let o = (id && index.get(id)) || (by ? byId(doc, by.split(/\s+/)[0]!) : undefined)
  // Elementor: <div class="elementor-tab-content" data-tab="2"> ↔ <div class="elementor-tab-title" data-tab="2">
  if (!o && attr(el, 'data-tab')) {
    const t = attr(el, 'data-tab')
    o = find(doc, (e) => e !== el && attr(e, 'data-tab') === t && /tab-title|tab-desktop-title|tab-mobile-title/.test(cls(e)))
  }
  // Accordion without ids: the previous sibling is the toggle.
  if (!o) {
    const sibs = (el.parent ? kids(el.parent) : []).filter(isEl)
    const prev = sibs[sibs.indexOf(el) - 1]
    if (prev && (prev.name === 'button' || /accordion|toggle|collapse|faq-q|question|panel-heading|card-header|title/i.test(cls(prev)) || attr(prev, 'aria-expanded') !== undefined)) o = prev
  }
  if (!o) return null
  const btn = o.name === 'button' || o.name === 'a' ? o : find(o, (e) => e.name === 'button' || e.name === 'a') ?? o
  const name = nameOf(btn, doc) || nameOf(o, doc)
  if (!name) return null
  return { action: 'click', role: roleOfOpener(btn), name: name.slice(0, 80) }
}

function regionOf(el: Element, current: Region): Region | 'chrome' | null {
  const role = attr(el, 'role')
  const idc = `${attr(el, 'id') ?? ''} ${cls(el)}`
  if (CHROME_CLASS.test(idc) || attr(el, 'aria-modal') === 'true' && /cookie|consent/i.test(textOf(el).slice(0, 200))) return 'chrome'
  if (attr(el, 'aria-label') && BREADCRUMB.test(attr(el, 'aria-label')!) || BREADCRUMB.test(idc) || /BreadcrumbList/.test(attr(el, 'itemtype') ?? '')) return 'breadcrumb'
  if (el.name === 'nav' || role === 'navigation') return 'nav'
  const insideContent = ancestors(el).some((a) => a.name === 'article' || a.name === 'main' || a.name === 'section' || attr(a, 'role') === 'main')
  if ((el.name === 'header' && !insideContent) || role === 'banner') return 'header'
  if ((el.name === 'footer' && !insideContent) || role === 'contentinfo') return 'footer'
  if (el.name === 'aside' || role === 'complementary') return 'aside'
  if (current === 'main' && (el.name === 'div' || el.name === 'section') && !insideContent) {
    if (HEADER_CLASS.test(idc) && ancestors(el).length <= 4) return 'header'
    if (FOOTER_CLASS.test(idc)) return 'footer'
    if (ASIDE_CLASS.test(idc)) return 'aside'
  }
  return null
}

/** Menu tree from nested lists: li → label (its own first link or button) and child items. */
function menuTree(root: Element, base: string, doc: Document): MenuNode[] {
  const ownLink = (li: Element): Element | undefined => {
    const walk = (n: AnyNode): Element | undefined => {
      for (const c of kids(n)) {
        if (!isEl(c)) continue
        if (c.name === 'ul' || c.name === 'ol' || c.name === 'li') continue
        if (c.name === 'a' || c.name === 'button' || attr(c, 'role') === 'menuitem') return c
        const w = walk(c)
        if (w) return w
      }
    }
    return walk(li)
  }
  const items = (n: AnyNode): Element[] => {
    const out: Element[] = []
    for (const c of kids(n)) {
      if (!isEl(c)) continue
      if (c.name === 'li') out.push(c)
      else out.push(...items(c))
    }
    return out
  }
  // Mega-menu group titles: a short non-link element right before a nested list.
  const groups = (li: Element): MenuNode[] => {
    const nodes: MenuNode[] = []
    const lists = findAll(li, (e) => (e.name === 'ul' || e.name === 'ol') && ancestors(e).find((a) => a.name === 'li') === li)
    for (const ul of lists) {
      const children = items(ul).map(nodeOf).filter((x): x is MenuNode => !!x)
      if (!children.length) continue
      const sibs = (ul.parent ? kids(ul.parent) : []).filter(isEl)
      const prev = sibs[sibs.indexOf(ul) - 1]
      const title = prev && !find(prev, (e) => e.name === 'a') && prev.name !== 'a' && prev.name !== 'button' ? textOf(prev) : ''
      if (title && title.length <= 40 && prev !== ownLink(li)) nodes.push({ label: title, children })
      else nodes.push(...children)
    }
    return nodes
  }
  const nodeOf = (li: Element): MenuNode | null => {
    const a = ownLink(li)
    // A group with no link of its own ("API" over its pages): its own text, not its children's.
    const own = a ? nameOf(a, doc) : kids(li).filter((k) => k.type === 'text' || (isEl(k) && k.name !== 'ul' && k.name !== 'ol' && k.name !== 'li' && !find(k, (x) => x.name === 'ul' || x.name === 'li'))).map((k) => textOf(k)).join(' ').trim()
    const label = squash(own).slice(0, 60)
    if (!label) return null
    const href = a && attr(a, 'href')
    const url = href && !/^(#|javascript:)/i.test(href) ? normalizeUrl(href, base) ?? undefined : undefined
    return { label, ...(url ? { url } : {}), children: groups(li) }
  }
  const top = items(root).filter((li) => !ancestors(li).some((a) => a.name === 'li' && ancestors(a).includes(root)))
  const nodes = top.map(nodeOf).filter((x): x is MenuNode => !!x)
  if (nodes.length) return nodes
  // No lists: a flat row of links.
  return findAll(root, (e) => e.name === 'a').flatMap((a) => {
    const u = attr(a, 'href') && normalizeUrl(attr(a, 'href')!, base)
    const label = nameOf(a, doc).slice(0, 60)
    return u && label ? [{ label, url: u, children: [] }] : []
  })
}

/** 32 MinHash values over word 3-grams (near-duplicate pages: mirrors, print versions). */
function minhash(words: string[]): number[] {
  const seeds = Array.from({ length: 32 }, (_, i) => (0x9e3779b1 * (i + 1)) >>> 0)
  const out = seeds.map(() => 0xffffffff)
  for (let i = 0; i + 2 < Math.min(words.length, 4000); i++) {
    const g = words[i] + ' ' + words[i + 1] + ' ' + words[i + 2]
    let h = 2166136261
    for (let j = 0; j < g.length; j++) h = Math.imul(h ^ g.charCodeAt(j), 16777619)
    for (let k = 0; k < 32; k++) {
      const v = (Math.imul(h ^ seeds[k]!, 2654435761) >>> 0) ^ (h >>> 13)
      if (v >>> 0 < out[k]!) out[k] = v >>> 0
    }
  }
  return out
}
export const minhashSimilarity = (a: number[], b: number[]) => (a.length ? a.filter((x, i) => x === b[i]).length / a.length : 0)

export function analyzePage(html: string, url: string): PageInfo {
  const doc = parse(html)
  const htmlEl = find(doc, (e) => e.name === 'html')
  const head = find(doc, (e) => e.name === 'head')
  const body = find(doc, (e) => e.name === 'body') ?? doc
  const titleEl = find(head ?? doc, (e) => e.name === 'title')
  const title = titleEl ? squash(kids(titleEl).map((k) => (k as unknown as { data?: string }).data ?? '').join('')) : ''
  const metas = findAll(head ?? doc, (e) => e.name === 'meta')
  const linkTags = findAll(head ?? doc, (e) => e.name === 'link')
  const metaContent = (name: string) => metas.find((m) => (attr(m, 'name') ?? attr(m, 'http-equiv') ?? '').toLowerCase() === name)?.attribs.content
  const canonHref = linkTags.find((l) => (attr(l, 'rel') ?? '').toLowerCase() === 'canonical')?.attribs.href
  const canonical = canonHref ? normalizeUrl(canonHref, url) ?? undefined : undefined
  const alternates = linkTags
    .filter((l) => (attr(l, 'rel') ?? '').toLowerCase() === 'alternate' && attr(l, 'hreflang') && attr(l, 'href'))
    .map((l) => ({ lang: attr(l, 'hreflang')!.toLowerCase(), url: normalizeUrl(attr(l, 'href')!, url) ?? '' }))
    .filter((a) => a.url)
  const robotsMeta = `${metaContent('robots') ?? ''} ${metaContent('voxiobot') ?? ''}`.toLowerCase()
  const refreshRaw = metaContent('refresh')
  const refresh = refreshRaw && /url\s*=\s*['"]?([^'";]+)/i.exec(refreshRaw)?.[1]

  // JSON-LD
  const ldTypes = new Set<string>()
  const ldCrumbs: Crumb[] = []
  const ldKinds = new Set<Kind>()
  for (const s of findAll(doc, (e) => e.name === 'script' && /ld\+json/i.test(attr(e, 'type') ?? ''))) {
    let data: unknown
    try {
      data = JSON.parse(kids(s).map((k) => (k as unknown as { data: string }).data ?? '').join(''))
    } catch {
      continue
    }
    const visit = (x: unknown) => {
      if (Array.isArray(x)) return x.forEach(visit)
      if (!x || typeof x !== 'object') return
      const o = x as Record<string, unknown>
      for (const t of ([] as unknown[]).concat(o['@type'] ?? [])) if (typeof t === 'string') ldTypes.add(t)
      if (o['@type'] === 'BreadcrumbList' && Array.isArray(o.itemListElement))
        for (const it of o.itemListElement as Record<string, unknown>[]) {
          const item = it.item as Record<string, unknown> | string | undefined
          const name = (it.name as string) ?? (typeof item === 'object' ? (item?.name as string) : undefined)
          const u = typeof item === 'string' ? item : (item?.['@id'] as string) ?? (item?.url as string)
          if (name) ldCrumbs.push({ label: squash(String(name)), ...(u ? { url: normalizeUrl(u, url) ?? undefined } : {}) })
        }
      if (o.offers || o.price || o.priceRange) ldKinds.add('price')
      if (o.openingHours || o.openingHoursSpecification) ldKinds.add('hours')
      if (o['@type'] === 'FAQPage') ldKinds.add('faq')
      for (const v of Object.values(o)) if (v && typeof v === 'object') visit(v)
    }
    visit(data)
  }
  for (const e of findAll(doc, (e) => !!attr(e, 'itemtype'))) ldTypes.add(attr(e, 'itemtype')!.replace(/^https?:\/\/schema\.org\//, ''))

  const opener = openerIndex(doc)
  const links: PageLink[] = []
  const menus: Menu[] = []
  const sections: Section[] = []
  let breadcrumb: Crumb[] = []
  let hiddenDropped = 0
  let emptyPanels = 0
  let h1 = ''

  // The heading path: headings and revealed containers, each with its level.
  type PathItem = { level: number; text: string }
  let path: PathItem[] = []
  let cur: Section | null = null
  let lineBuf = ''
  const flush = () => {
    const l = squash(lineBuf)
    lineBuf = ''
    if (!cur || !l) return
    if (cur.lines.length < 80) cur.lines.push(l.slice(0, 300))
    if (cur.text.length < 4000) cur.text += (cur.text ? '\n' : '') + l
  }
  const open = (heading: string, level: number, region: Section['region'], state: Step[], anchorEl?: Element) => {
    flush()
    const anchors: Anchor[] = []
    const ids = [anchorEl, anchorEl?.parent as Element | undefined].map((e) => e && isEl(e) && attr(e, 'id')).filter(Boolean) as string[]
    if (ids[0] && !/^(\d|ember|react|radix|headlessui|mui)/i.test(ids[0])) anchors.push({ kind: 'id', value: ids[0] })
    if (heading) anchors.push({ kind: 'role', role: 'heading', value: heading.slice(0, 80) })
    cur = { heading, headingPath: path.map((p) => p.text), level, region, state: [...state], anchors, kinds: [], lines: [], text: '', docLinks: [], actions: [] }
    sections.push(cur)
  }
  const kindSet = new WeakMap<Section, Set<Kind>>()
  const addKind = (k: Kind) => {
    if (!cur) return
    const s = kindSet.get(cur) ?? new Set<Kind>()
    s.add(k)
    kindSet.set(cur, s)
  }

  const recordLink = (a: Element, region: Region) => {
    const href = attr(a, 'href')
    if (!href) return
    if (/^tel:/i.test(href)) return addKind('phone')
    if (/^mailto:/i.test(href)) return addKind('email')
    if (/^(#|javascript:|data:)/i.test(href)) return
    const u = normalizeUrl(href, url)
    if (!u) return
    const label = (nameOf(a, doc) || attr(find(a, (e) => e.name === 'img') ?? a, 'alt') || '').slice(0, 120)
    links.push({ url: u, label, region, ...(cur && region === 'main' ? { heading: cur.heading } : {}) })
    if (cur && (region === 'main' || region === 'aside' || region === 'footer')) {
      if (DOCUMENT.test(new URL(u).pathname)) {
        const ctx = `${label} ${cur.heading}`
        const y = YEAR.exec(ctx)
        cur.docLinks.push({ label: label || cur.heading, url: u, ext: extOf(u), ...(y ? { year: y[0] } : {}) })
        addKind('document')
      } else if (/\/\/(maps\.google|www\.google\.[\w.]+\/maps|goo\.gl\/maps|maps\.app\.goo\.gl)/i.test(u)) addKind('map')
      else if (ACTION_VERB.test(label)) {
        cur.actions.push({ role: 'link', name: label, href: u })
        addKind('action')
      }
    }
  }

  // Walk the body in order.
  const walk = (n: AnyNode, region: Region, state: Step[]) => {
    for (const c of kids(n)) {
      if (c.type === 'text') {
        if (region === 'main' || region === 'aside' || region === 'footer') lineBuf += (c as unknown as { data: string }).data
        continue
      }
      if (!isEl(c)) continue
      const el = c
      if (el.name === 'script' || el.name === 'style' || el.name === 'template' || el.name === 'noscript' || el.name === 'svg') continue
      if (el.name === 'iframe') {
        const src = attr(el, 'src') ?? attr(el, 'data-src') ?? ''
        if (/google\.[\w.]+\/maps|maps\.google|openstreetmap/i.test(src)) addKind('map')
        else if (/youtube|vimeo|player\./i.test(src)) addKind('video')
        else if (/forms\.gle|docs\.google\.com\/forms|typeform|jotform|calendly|practo|zocdoc|booking/i.test(src)) {
          addKind('form')
          cur?.actions.push({ role: 'embedded form', name: attr(el, 'title') ?? 'embedded form', href: src })
        } else if (/docs\.google\.com|\.pdf/i.test(src)) addKind('document')
        continue
      }
      const r = regionOf(el, region)
      if (r === 'chrome') continue
      if (r === 'breadcrumb') {
        const items = findAll(el, (e) => e.name === 'li')
        const parts = items.length
          ? items.map((li) => {
              const a = find(li, (e) => e.name === 'a')
              const u = a && attr(a, 'href') ? normalizeUrl(attr(a, 'href')!, url) ?? undefined : undefined
              return { label: textOf(li).replace(/^[›>/»|\s]+|[›>/»|\s]+$/g, ''), ...(u ? { url: u } : {}) }
            })
          : textOf(el).split(/\s*[›>/»|]\s*/).map((label) => ({ label }))
        if (!breadcrumb.length) breadcrumb = parts.filter((p) => p.label)
        for (const a of findAll(el, (e) => e.name === 'a')) recordLink(a, 'breadcrumb')
        continue
      }
      if (r === 'nav' || r === 'header') {
        const nodes = menuTree(el, url, doc)
        if (nodes.length) menus.push({ region: r, label: attr(el, 'aria-label') ?? '', nodes })
        // Top bars carry the phone, email and hours: keep those as a header section.
        if (r === 'header') {
          const lines = [el, ...findAll(el, () => true)].filter((e) => BLOCK.has(e.name) && !find(e, (x) => BLOCK.has(x.name)) && !ancestors(e).some((a) => a.name === 'nav'))
            .map((e) => textOf(e)).filter((t) => t && (PHONE_CTX.test(t) || EMAIL.test(t) || HOURS.test(t)))
          const tels = findAll(el, (e) => e.name === 'a' && /^(tel|mailto):/i.test(attr(e, 'href') ?? ''))
          if (lines.length || tels.length) {
            const before = cur
            cur = { heading: 'Header', headingPath: [], level: 1, region: 'header', state: [], anchors: [], kinds: [], lines: lines.slice(0, 10), text: lines.join('\n'), docLinks: [], actions: [] }
            sections.push(cur)
            for (const a of tels) addKind(/^tel:/i.test(attr(a, 'href')!) ? 'phone' : 'email')
            cur = before
          }
        }
        const prev = cur
        for (const a of findAll(el, (e) => e.name === 'a')) recordLink(a, r)
        cur = prev
        continue
      }
      let nextRegion: Region = r ?? region
      let nextState = state
      let opened = false
      const sectionRegion = (rg: Region): Section['region'] => (rg === 'footer' ? 'footer' : rg === 'aside' ? 'aside' : 'main')
      if (r === 'footer' || r === 'aside') {
        if (r === 'footer') {
          path = []
          open('Footer', 1, 'footer', [])
        } else open(nameOf(el, doc).length < 40 && attr(el, 'aria-label') ? attr(el, 'aria-label')! : 'Sidebar', 2, 'aside', state)
        // Aside menus (docs sidebars) are menus too.
        if (findAll(el, (e) => e.name === 'a').length >= 5) {
          const nodes = menuTree(el, url, doc)
          if (nodes.length) menus.push({ region: 'aside', label: attr(el, 'aria-label') ?? '', nodes })
        }
      }

      // Hidden content: revealed by a control → reach path; no control → dropped.
      const isPanel = attr(el, 'role') === 'tabpanel' || /\btab-pane\b|elementor-tab-content|tabs-panel/.test(cls(el))
      const isDialog = el.name === 'dialog' || attr(el, 'role') === 'dialog' || /\bmodal\b/.test(cls(el))
      const closedDetails = el.name === 'details' && attr(el, 'open') === undefined
      const hidden = hiddenHere(el) || (isDialog && attr(el, 'open') === undefined && !/\b(show|open|is-open)\b/.test(cls(el)))
      const saved = path
      if (closedDetails) {
        const summary = find(el, (e) => e.name === 'summary')
        const label = summary ? textOf(summary) : 'Details'
        nextState = [...state, { action: 'click', role: 'summary', name: label.slice(0, 80) }]
        const lvl = (path.at(-1)?.level ?? 1) + 0.5
        path = [...path.filter((p) => p.level < lvl), { level: lvl, text: label }]
        open(label, lvl, sectionRegion(nextRegion), nextState, el)
        opened = true
      } else if (hidden || isPanel) {
        const step = openerFor(el, doc, opener)
        if (hidden && !step) {
          hiddenDropped++
          continue
        }
        if (step) {
          if (!textOf(el).trim()) {
            emptyPanels++
            continue
          }
          if (hidden) nextState = [...state, step]
          const lvl = (path.at(-1)?.level ?? 1) + 0.5
          path = [...path.filter((p) => p.level < lvl), { level: lvl, text: step.name }]
          open(step.name, lvl, sectionRegion(nextRegion), nextState, el)
          opened = true
        }
      }

      const level = headingLevel(el)
      if (level && nextRegion !== 'nav' && nextRegion !== 'header') {
        // Permalink markers some docs themes put in headings (#, ¶, 🔗).
        const text = textOf(el).replace(/^[#¶§🔗\s]+|[#¶§🔗\s]+$/gu, '').slice(0, 160)
        if (text) {
          if (level === 1 && !h1) h1 = text
          // Inside a revealed container, headings nest under it.
          const floor = opened || nextState.length ? (path.at(-1)?.level ?? 0) : 0
          const lvl = Math.max(level, floor + 0.1)
          path = [...path.filter((p) => p.level < lvl), { level: lvl, text }]
          open(text, lvl, sectionRegion(nextRegion), nextState, el)
          if (/\?\s*$/.test(text)) addKind('faq')
          continue
        }
      }
      // Content before the first heading: the top of the page (no heading of its own).
      if (!cur && (nextRegion === 'main' || nextRegion === 'aside')) open('', 0, sectionRegion(nextRegion), nextState)

      if (el.name === 'table') {
        flush()
        addKind('table')
        const cap = find(el, (e) => e.name === 'caption')
        if (cap && cur) cur.anchors.push({ kind: 'role', role: 'table', value: textOf(cap).slice(0, 80) })
        for (const tr of findAll(el, (e) => e.name === 'tr')) {
          const cells = kids(tr).filter(isEl).filter((x) => x.name === 'td' || x.name === 'th').map((x) => textOf(x))
          lineBuf = cells.filter(Boolean).join(' | ')
          flush()
        }
        for (const a of findAll(el, (e) => e.name === 'a')) recordLink(a, nextRegion)
        continue
      }
      if (el.name === 'form') {
        flush()
        addKind('form')
        const fields = findAll(el, (e) => (e.name === 'input' && !/hidden|submit|button|password/i.test(attr(e, 'type') ?? '')) || e.name === 'select' || e.name === 'textarea')
          .map((f) => {
            const id = attr(f, 'id')
            const lab = id ? find(el, (e) => e.name === 'label' && attr(e, 'for') === id) : ancestors(f).find((a) => a.name === 'label')
            return (attr(f, 'aria-label') ?? (lab ? textOf(lab) : attr(f, 'placeholder') ?? attr(f, 'name') ?? '')).slice(0, 40)
          })
          .filter(Boolean)
        const name = attr(el, 'aria-label') ?? (find(el, (e) => /^(h[2-5]|legend)$/.test(e.name)) ? textOf(find(el, (e) => /^(h[2-5]|legend)$/.test(e.name))!) : cur?.heading ?? 'form')
        lineBuf = `Form: ${name}${fields.length ? ' — ' + fields.slice(0, 12).join(', ') : ''}`
        flush()
        const submit = find(el, (e) => e.name === 'button' || (e.name === 'input' && /submit/i.test(attr(e, 'type') ?? '')))
        cur?.actions.push({ role: 'form', name: (submit ? nameOf(submit, doc) : '') || name })
        if (kindSet.get(cur!)?.has('action') !== true) addKind('action')
        continue
      }
      if (el.name === 'a') {
        recordLink(el, nextRegion)
      } else if (el.name === 'button' || (el.name === 'input' && /submit|button/i.test(attr(el, 'type') ?? ''))) {
        const n = nameOf(el, doc)
        if (n && ACTION_VERB.test(n) && cur) {
          cur.actions.push({ role: 'button', name: n.slice(0, 80) })
          addKind('action')
        }
      } else if (el.name === 'img') {
        const alt = attr(el, 'alt') ?? ''
        if (/price|fee|menu|tariff|rate|timing|schedule|notice|chart/i.test(alt)) addKind('image')
      } else if (el.name === 'ul' || el.name === 'ol') {
        if (kids(el).filter(isEl).length >= 3) addKind('list')
      }
      const block = BLOCK.has(el.name)
      if (block) flush()
      walk(el, nextRegion, nextState)
      if (block) flush()
      if (opened || closedDetails) {
        flush()
        path = saved
        // Content after the container belongs to the enclosing heading again.
        const back = path.at(-1)
        if (back) open(back.text, back.level, sectionRegion(region), state)
      }
      if (r === 'footer') {
        flush()
        path = []
        cur = null
      }
    }
  }
  walk(body, 'main', [])
  flush()

  // Finish sections: kinds from text, drop empties, text-fragment anchors.
  const kept: Section[] = []
  for (const s of sections) {
    const has = kindSet.get(s) ?? new Set<Kind>()
    kindsOf(s.text, has)
    if (s.docLinks.length) has.add('document')
    s.kinds = [...has].sort()
    if (!s.text.trim() && !s.kinds.length && !s.actions.length) continue
    const first = s.heading || s.lines[0] || ''
    if (first) s.anchors.push({ kind: 'text', value: first.slice(0, 60) })
    kept.push(s)
  }
  // Same heading re-opened after a container with nothing new: merge into the earlier one.
  const merged: Section[] = []
  for (const s of kept) {
    const prev = merged.find((m) => m.heading === s.heading && m.headingPath.join('>') === s.headingPath.join('>') && m.state.length === s.state.length && m.region === s.region)
    if (prev && s.state.length === 0) {
      prev.lines.push(...s.lines.slice(0, 80 - prev.lines.length))
      prev.text = (prev.text + '\n' + s.text).slice(0, 4000)
      prev.kinds = [...new Set([...prev.kinds, ...s.kinds])].sort()
      prev.docLinks.push(...s.docLinks)
      prev.actions.push(...s.actions)
    } else merged.push(s)
  }
  if (ldKinds.size && merged.length) {
    const main = merged.find((s) => s.region === 'main') ?? merged[0]!
    main.kinds = [...new Set([...main.kinds, ...ldKinds])].sort()
  }

  // Signals.
  const mainText = merged.filter((s) => s.region === 'main').map((s) => s.text).join(' ')
  const words = mainText.split(/\s+/).filter(Boolean)
  const bodyText = textOf(body)
  const mount = find(body, (e) => /^(root|app|__next|__nuxt|___gatsby|svelte|main-app|application)$/i.test(attr(e, 'id') ?? '') || attr(e, 'ng-version') !== undefined || attr(e, 'data-reactroot') !== undefined)
  const scripts = findAll(doc, (e) => e.name === 'script' && !!attr(e, 'src')).length
  const noscript = findAll(doc, (e) => e.name === 'noscript').map((e) => kids(e).map((k) => (k as unknown as { data?: string }).data ?? textOf(k)).join(' ')).join(' ')
  const shell = bodyText.length < 400 && ((!!mount && textOf(mount).length < 200) || ENABLE_JS.test(noscript + ' ' + bodyText) || (scripts >= 1 && words.length < 30))
  const challenge = CHALLENGE.test(title + ' ' + bodyText.slice(0, 2000)) && bodyText.length < 3000
  const notFoundish = NOT_FOUND.test(`${title} ${h1} ${bodyText.slice(0, 600)}`)

  // Structure fingerprint of the page's own content (menus, header, footer and sidebars left out, so
  // two pages on one theme differ by what they hold): tag paths 3 deep with the first class token.
  const fp = new Set<string>()
  const tok = (x: Element) => x.name + (cls(x) ? '.' + cls(x).split(/\s+/)[0]!.replace(/\d+/g, '') : '')
  const fpWalk = (n: AnyNode, trail: string[]) => {
    for (const c of kids(n)) {
      if (!isEl(c) || fp.size >= 600) continue
      if (c.name === 'script' || c.name === 'style' || c.name === 'svg' || c.name === 'noscript' || c.name === 'template') continue
      const r = regionOf(c, 'main')
      if (r && r !== 'breadcrumb') continue
      const t = [...trail.slice(-2), tok(c)]
      fp.add(t.join('>'))
      fpWalk(c, t)
    }
  }
  fpWalk(body, [])

  return {
    url,
    title,
    h1,
    lang: (attr(htmlEl ?? (body as Element), 'lang') ?? '').toLowerCase(),
    ...(canonical ? { canonical } : {}),
    alternates,
    noindex: /\bnoindex\b|\bnone\b/.test(robotsMeta),
    ...(refresh ? { refresh: normalizeUrl(refresh, url) ?? undefined } : {}),
    links,
    menus,
    breadcrumb: breadcrumb.length ? breadcrumb : ldCrumbs,
    sections: merged,
    ldTypes: [...ldTypes],
    shell,
    emptyPanels,
    challenge,
    notFoundish,
    hiddenDropped,
    words: words.length,
    fingerprint: [...fp],
    minhash: minhash(words.map((w) => w.toLowerCase())),
  }
}
