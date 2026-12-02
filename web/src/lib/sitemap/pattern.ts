// Site map merging (docs/SITE_KNOWLEDGE_PLAN.md 1.3): one page as a session saw it → a page type.
// Pure code (no server imports) so it runs in tests: `node --experimental-strip-types scripts/sitemap-test.ts`.

export type Element = { role: string; label: string; within?: string }
export type Form = { name: string; fields: { label: string; kind: string; required?: boolean }[] }
export type Link = { label: string; to: string }
export type NavLink = { label: string; path: string; section: string }

/** One page as the SDK reports it (sitemap.ts `observe`). */
export type Observation = {
  path: string
  title: string
  fingerprint: string[]
  elements: Element[]
  forms: Form[]
  links: Link[]
  loggedIn: boolean
  hash: string
}

export type PageType = {
  pattern: string
  examples: string[]
  title: string
  fingerprint: string[]
  elements: Element[]
  forms: Form[]
  links: Link[]
  loggedIn: boolean
  seen: number
}

export const MERGE_AT = 0.6
const ELEMENTS_KEPT = 80
const LINKS_KEPT = 60

/** Personal-looking text never enters the map: emails, long digit runs (phones, ids), "Hi Asha". */
const PERSONAL = /[\w.+-]+@[\w-]+\.[\w.]+|\d[\d\s-]{5,}\d|\b(hi|hello|welcome|namaste),?\s+\p{Lu}/iu
export const personal = (s: string) => PERSONAL.test(s)

export function normPath(path: string): string {
  const p = (path || '/').split(/[?#]/)[0]!.replace(/\/+$/, '').toLowerCase()
  return p || '/'
}

const segs = (p: string) => p.split('/').filter(Boolean)

export function jaccard(a: string[], b: string[]): number {
  if (!a.length && !b.length) return 1
  const A = new Set(a)
  const B = new Set(b)
  let both = 0
  for (const x of A) if (B.has(x)) both++
  return both / (A.size + B.size - both)
}

/**
 * The pattern two paths share, or null: same depth, exactly one segment differs (or the type's
 * pattern already has `:x` there), and never the first segment (/fees and /hostel are two sections).
 */
export function sharedPattern(pattern: string, path: string): string | null {
  const a = segs(pattern)
  const b = segs(path)
  if (a.length !== b.length || a.length < 2) return a.join('/') === b.join('/') ? pattern : null
  let differs = -1
  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i] || a[i] === ':x') continue
    if (differs >= 0) return null
    differs = i
  }
  if (differs === 0) return null
  if (differs < 0) return pattern
  return '/' + a.map((s, i) => (i === differs ? ':x' : s)).join('/')
}

/** Which existing type this page belongs to (and the pattern after merging), or null for a new type. */
export function matchType(types: PageType[], obs: Observation): { type: PageType; pattern: string } | null {
  const path = normPath(obs.path)
  let best: { type: PageType; pattern: string; score: number } | null = null
  for (const type of types) {
    if (type.pattern === path) return { type, pattern: path }
    const pattern = sharedPattern(type.pattern, path)
    if (!pattern) continue
    const score = jaccard(type.fingerprint, obs.fingerprint)
    if (score >= MERGE_AT && (!best || score > best.score)) best = { type, pattern, score }
  }
  return best && { type: best.type, pattern: best.pattern }
}

const clean = <T extends { label: string }>(xs: T[], cap: number) => {
  const seen = new Set<string>()
  return xs.filter((x) => {
    const k = JSON.stringify(x)
    if (!x.label || personal(x.label) || seen.has(k)) return false
    seen.add(k)
    return true
  }).slice(0, cap)
}

/** A new type from one page. */
export function newType(obs: Observation): PageType {
  return {
    pattern: normPath(obs.path),
    examples: [normPath(obs.path)],
    title: personal(obs.title) ? '' : obs.title.slice(0, 120),
    fingerprint: obs.fingerprint.slice(0, 200),
    elements: clean(obs.elements, ELEMENTS_KEPT),
    forms: obs.forms.slice(0, 5).map((f) => ({ ...f, fields: clean(f.fields, 30) })),
    links: clean(obs.links, LINKS_KEPT),
    loggedIn: obs.loggedIn,
    seen: 1,
  }
}

/** Folds one more page into its type: the elements both share stay first, the latest page fills the rest. */
export function mergeInto(type: PageType, obs: Observation, pattern: string): PageType {
  const fresh = newType(obs)
  const key = (e: Element) => `${e.role}|${e.label}`
  const now = new Set(fresh.elements.map(key))
  const shared = type.elements.filter((e) => now.has(key(e)))
  return {
    pattern,
    examples: [...new Set([...type.examples, fresh.pattern])].slice(-5),
    // A shared pattern's title is the page kind, not one page's: keep the old one unless it was empty.
    title: pattern === type.pattern ? fresh.title || type.title : type.title,
    fingerprint: fresh.fingerprint,
    elements: clean([...shared, ...fresh.elements], ELEMENTS_KEPT),
    forms: fresh.forms.length ? fresh.forms : type.forms,
    links: clean([...fresh.links, ...type.links], LINKS_KEPT),
    loggedIn: type.loggedIn || fresh.loggedIn,
    seen: type.seen + 1,
  }
}

/** The cookieless refetch (1.5): how much of what a visitor saw a logged-out server sees too. */
export function publicShare(seen: string[], fetchedHtml: string): number {
  if (!seen.length) return 0
  // The same normalising as the SDK's fingerprint: lower case, words only, numbers as "#".
  const words = (s: string) => ` ${s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{M}\p{N}#]+/gu, ' ').replace(/\d+/g, '#').replace(/#( #)+/g, '#').trim()} `
  const text = words(fetchedHtml.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&amp;|&#\d+;/g, ' '))
  const labels = seen.map((f) => words(f.split('|').slice(1).join('|'))).filter((l) => l.trim().length > 1)
  if (!labels.length) return 0
  return labels.filter((l) => text.includes(l)).length / labels.length
}
export const PUBLIC_AT = 0.85

/** 4.1: how a page compares with its stored type. Thresholds are starting values, refit on recorded data. */
export const SAME_AT = 0.85
export const VARIANT_AT = 0.5
export function drift(stored: string[], now: string[]): { score: number; kind: 'same' | 'variant' | 'stale' } {
  const score = jaccard(stored, now)
  return { score, kind: score >= SAME_AT ? 'same' : score >= VARIANT_AT ? 'variant' : 'stale' }
}
