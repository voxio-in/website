// Fact crawl helpers (docs/SITE_KNOWLEDGE_PLAN.md 2.1). Pure: no fetch here, so tests run on fixtures.

/** robots.txt: our Disallow rules and the Sitemap: lines. */
export function parseRobots(text: string): { disallow: string[]; sitemaps: string[]; crawlDelay?: number } {
  const disallow: string[] = []
  const sitemaps: string[] = []
  let crawlDelay: number | undefined
  let ours = false
  let groupOpen = false
  for (const raw of text.slice(0, 200_000).split(/\r?\n/)) {
    const line = raw.split('#')[0]!.trim()
    const at = line.indexOf(':')
    if (at < 0) continue
    const key = line.slice(0, at).trim().toLowerCase()
    const val = line.slice(at + 1).trim()
    if (key === 'sitemap') sitemaps.push(val)
    else if (key === 'user-agent') {
      // Consecutive user-agent lines share one group.
      const match = val === '*' || /voxio/i.test(val)
      ours = groupOpen ? ours || match : match
      groupOpen = true
    } else {
      groupOpen = false
      if (!ours) continue
      if (key === 'disallow' && val) disallow.push(val)
      if (key === 'crawl-delay' && Number(val) > 0) crawlDelay = Number(val)
    }
  }
  return { disallow, sitemaps, crawlDelay }
}

export const blocked = (disallow: string[], path: string) => disallow.some((d) => path.startsWith(d.replace(/\*$/, '')))

/** A sitemap or sitemap index: page URLs with lastmod, and nested sitemaps. */
export function parseSitemap(xml: string): { pages: { url: string; lastmod?: string }[]; sitemaps: string[] } {
  const pages: { url: string; lastmod?: string }[] = []
  const sitemaps: string[] = []
  const decode = (s: string) => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&amp;/g, '&').trim()
  for (const m of xml.matchAll(/<sitemap>([\s\S]*?)<\/sitemap>/gi)) {
    const loc = /<loc>([\s\S]*?)<\/loc>/i.exec(m[1]!)?.[1]
    if (loc) sitemaps.push(decode(loc))
  }
  for (const m of xml.matchAll(/<url>([\s\S]*?)<\/url>/gi)) {
    const loc = /<loc>([\s\S]*?)<\/loc>/i.exec(m[1]!)?.[1]
    const lastmod = /<lastmod>([\s\S]*?)<\/lastmod>/i.exec(m[1]!)?.[1]
    if (loc) pages.push({ url: decode(loc), ...(lastmod ? { lastmod: decode(lastmod) } : {}) })
  }
  return { pages, sitemaps }
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ndash: '–', mdash: '—', rupee: '₹' }
const decodeEntities = (s: string) =>
  s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (all, e: string) =>
    e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENTITIES[e.toLowerCase()] ?? all,
  )

/**
 * A page's content as blocks (a heading, a paragraph, a table row), with site chrome removed:
 * nav, header, footer, aside, scripts, styles, forms. Table rows keep their cells together, so a
 * number stays with its label (2.2's row check).
 */
export function contentBlocks(html: string): { title: string; blocks: string[] } {
  const title = decodeEntities(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? '').replace(/\s+/g, ' ').trim()
  let body = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|svg|template|iframe|form|nav|header|footer|aside)\b[\s\S]*?<\/\1>/gi, ' ')
  const main = /<main\b[\s\S]*?<\/main>/i.exec(body)
  if (main) body = main[0]
  // Every row is one block: "B.Tech CSE | ₹3,00,000 | per year".
  body = body.replace(/<tr\b[\s\S]*?<\/tr>/gi, (row) => {
    const cells = [...row.matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) => c[1]!.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())
    return `\n${cells.filter(Boolean).join(' | ')}\n`
  })
  const text = decodeEntities(body.replace(/<\/?(p|div|li|h[1-6]|section|article|br|dd|dt|table|thead|tbody|caption|ul|ol)\b[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' '))
  const blocks = text
    .split(/\n+/)
    .map((b) => b.replace(/[ \t ]+/g, ' ').trim())
    .filter((b) => b.length > 1)
  return { title, blocks }
}

/** A "not found" page served with 200. */
export function softNotFound(status: number, title: string, blocks: string[]): boolean {
  if (status === 404 || status === 410) return true
  const text = `${title} ${blocks.slice(0, 5).join(' ')}`.toLowerCase()
  return /\b(page not found|404|not be found|doesn'?t exist|no longer available)\b/.test(text) && blocks.join(' ').length < 1500
}

/** Blocks that repeat on most pages (a site-wide fee table, a banner) are chrome, not this page's content. */
export function siteWideBlocks(pages: string[][], share = 0.5): Set<string> {
  const count = new Map<string, number>()
  for (const blocks of pages) for (const b of new Set(blocks)) count.set(b, (count.get(b) ?? 0) + 1)
  const min = Math.max(3, Math.ceil(pages.length * share))
  return new Set([...count].filter(([b, n]) => n >= min && b.length > 3).map(([b]) => b))
}

export function dedupeBlocks(blocks: string[], siteWide: Set<string>): string[] {
  const seen = new Set<string>()
  return blocks.filter((b) => !siteWide.has(b) && !seen.has(b) && (seen.add(b), true))
}

/** Cloaking: the bot and a browser got different pages. True when they share too little. */
export function cloaked(botBlocks: string[], browserBlocks: string[]): boolean {
  if (!botBlocks.length || !browserBlocks.length) return false
  const a = new Set(botBlocks)
  const b = new Set(browserBlocks)
  let both = 0
  for (const x of a) if (b.has(x)) both++
  return both / Math.max(a.size, b.size) < 0.6
}

// ── Page structure from HTML (5.1: map the site from the server, same shapes as the SDK's observe) ──

/** The SDK's fingerprint form: lower case, words only, numbers as "#". */
export const fingerprintText = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').replace(/\d+/g, '#').replace(/#( #)+/g, '#').trim()

const textOf = (html: string) => decodeEntities(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
const attr = (tag: string, name: string) => new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag)?.slice(1).find((x) => x !== undefined)

export type CrawledLink = { label: string; path: string; section: 'nav' | 'header' | 'footer' | 'main' }

/** Same-site links with their label and where they sit (menu, header, footer or the page itself). */
export function linksIn(html: string, pageUrl: string): CrawledLink[] {
  const base = new URL(pageUrl)
  const out = new Map<string, CrawledLink>()
  const regions: [CrawledLink['section'], RegExp][] = [
    ['nav', /<nav\b[\s\S]*?<\/nav>/gi],
    ['header', /<header\b[\s\S]*?<\/header>/gi],
    ['footer', /<footer\b[\s\S]*?<\/footer>/gi],
  ]
  const claimed: [number, number][] = []
  const add = (chunk: string, section: CrawledLink['section']) => {
    for (const m of chunk.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
      const href = attr(m[1]!, 'href')
      if (!href || /^(#|mailto:|tel:|javascript:)/i.test(href)) continue
      let u: URL
      try {
        u = new URL(decodeEntities(href), base)
      } catch {
        continue
      }
      if (u.hostname.replace(/^www\./, '') !== base.hostname.replace(/^www\./, '')) continue
      const label = (attr(m[1]!, 'aria-label') ?? textOf(m[2]!)).slice(0, 80)
      if (!label) continue
      const path = u.pathname.replace(/\/+$/, '') || '/'
      const key = `${path}|${label}`
      if (!out.has(key)) out.set(key, { label, path, section })
    }
  }
  for (const [section, re] of regions) {
    for (const m of html.matchAll(re)) {
      claimed.push([m.index!, m.index! + m[0].length])
      add(m[0], section)
    }
  }
  // The rest of the page: links not inside a menu, header or footer.
  let rest = ''
  let at = 0
  for (const [a, b] of claimed.sort((x, y) => x[0] - y[0])) {
    if (a > at) rest += html.slice(at, a)
    at = Math.max(at, b)
  }
  rest += html.slice(at)
  add(rest.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' '), 'main')
  return [...out.values()]
}

/** A page's main region as the SDK would see it: elements, forms, fingerprint. */
export function structureOf(html: string) {
  const body = html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, ' ')
  const main = /<main\b[\s\S]*?<\/main>/i.exec(body)?.[0] ?? body.replace(/<(nav|header|footer|aside)\b[\s\S]*?<\/\1>/gi, ' ')
  const elements: { role: string; label: string }[] = []
  const seen = new Set<string>()
  const push = (role: string, label: string) => {
    const l = label.replace(/\s+/g, ' ').trim().slice(0, 80)
    const k = `${role}|${l}`
    if (l && !seen.has(k) && elements.length < 120) {
      seen.add(k)
      elements.push({ role, label: l })
    }
  }
  for (const m of main.matchAll(/<(h[1-3]|button|a|summary)\b([^>]*)>([\s\S]*?)<\/\1>/gi)) {
    const tag = m[1]!.toLowerCase()
    const role = attr(m[2]!, 'role') ?? (tag === 'a' ? 'link' : tag.startsWith('h') ? 'heading' : tag)
    push(role, attr(m[2]!, 'aria-label') ?? textOf(m[3]!))
  }
  const forms = [...main.matchAll(/<form\b([^>]*)>([\s\S]*?)<\/form>/gi)].slice(0, 5).map((f) => ({
    name: attr(f[1]!, 'aria-label') ?? textOf(/<(h[1-4]|legend)\b[^>]*>([\s\S]*?)<\/\1>/i.exec(f[2]!)?.[2] ?? ''),
    fields: [...f[2]!.matchAll(/<(input|select|textarea)\b([^>]*)>/gi)]
      .filter((x) => !/type\s*=\s*["']?(hidden|password|submit)/i.test(x[2]!))
      .map((x) => {
        const id = attr(x[2]!, 'id')
        const forLabel = id ? new RegExp(`<label[^>]*for=["']${id.replace(/[^\w-]/g, '')}["'][^>]*>([\\s\\S]*?)</label>`, 'i').exec(f[2]!)?.[1] : undefined
        return { label: (attr(x[2]!, 'aria-label') ?? (forLabel ? textOf(forLabel) : attr(x[2]!, 'placeholder') ?? attr(x[2]!, 'name') ?? '')).slice(0, 80), kind: attr(x[2]!, 'type') ?? x[1]!.toLowerCase(), required: /\brequired\b/i.test(x[2]!) }
      })
      .filter((x) => x.label)
      .slice(0, 30),
  }))
  return { elements, forms, fingerprint: [...new Set(elements.map((e) => `${e.role}|${fingerprintText(e.label)}`))].slice(0, 200) }
}
