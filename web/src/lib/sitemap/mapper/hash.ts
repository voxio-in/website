// Map hashes (docs/MAP_STORAGE_PLAN.md §2–3). Three per place, never one:
//   S, the structure hash: which places exist (headings, tabs, buttons, documents, label: value lines),
//      with every value masked. It changes only when the map is wrong.
//   V, the value hash: the masked-out values in order. A change means stored figures are stale, but the
//      map still holds.
//   M, the membership hash: which pages a template has (products and profiles coming and going).
// Pure and dependency-free (no Node crypto), so the same file runs in the SDK and the extension. A copy
// lives in voice-bot-sdk; scripts/sitemap/hash.test.ts pins the outputs both copies must give.

export type Hash = string

// ── masking ──
// Order matters: money before plain numbers, dates before times, ids before counts.
const MASKS: [RegExp, string][] = [
  // ₹1,85,000 · Rs. 500/- · INR 2.5 lakh · $29/mo · 1.5 crore · 500 rupees
  [/(?:₹|rs\.?|inr|\$|usd|€|eur|£|gbp|aed)\s?\d[\d,]*(?:\.\d+)?(?:\s?(?:\/-|lakhs?|lacs?|crores?|cr\b|k\b|m\b))?(?:\s?\/\s?-)?/gi, ' #money '],
  [/\b\d[\d,]*(?:\.\d+)?\s?(?:\/-|rupees|lakhs?|lacs?|crores?)/gi, ' #money '],
  // 10 Nov 2026 · Nov 10, 2026 · 10/11/2026 · 2026-11-10 · 2026-27 (session) · 10th November
  [/\b\d{4}-\d{2}-\d{2}(?:[t ]\d{2}:\d{2}(?::\d{2})?(?:z|[+-]\d{2}:?\d{2})?)?\b/gi, ' #date '],
  [/\b\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}\b/g, ' #date '],
  [/\b\d{1,2}(?:st|nd|rd|th)?\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?(?:,?\s+\d{4})?\b/gi, ' #date '],
  [/\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?\b/gi, ' #date '],
  [/\b(?:19|20)\d{2}\s?[-–\/]\s?(?:\d{2}|\d{4})\b/g, ' #date '],
  [/\b(?:19|20)\d{2}\b/g, ' #date '],
  // 14:35 · 6:10 am · 2h 15m · 45 mins
  [/\b\d{1,2}:\d{2}(?::\d{2})?\s?(?:am|pm|a\.m\.|p\.m\.|hrs?)?\b/gi, ' #time '],
  [/\b\d{1,2}\s?(?:am|pm|a\.m\.|p\.m\.)/gi, ' #time '],
  [/\b\d+\s?(?:h|hr|hrs|hours?)\s?\d*\s?(?:m|min|mins|minutes?)?\b/gi, ' #time '],
  [/\b\d+\s?(?:m|min|mins|minutes?|sec|secs|seconds?)\b/gi, ' #time '],
  // UUIDs, hex ids, long digit runs (PNR, order no., phone), codes like AB12345
  [/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, ' #id '],
  [/\b[0-9a-f]{12,}\b/gi, ' #id '],
  [/\+?\d[\d\s-]{7,}\d/g, ' #id '],
  [/\b[a-z]{1,4}\d{4,}[a-z0-9]*\b/gi, ' #id '],
  [/\b\d{5,}\b/g, ' #id '],
  // 4.5% · 23 seats · in stock: 4 · any other number
  [/\b\d+(?:[.,]\d+)?\s?%/g, ' #n '],
  [/\b\d+(?:[.,]\d+)*\b/g, ' #n '],
]
const TOKEN = /#(?:money|date|time|id|n)/

/** Text with every value replaced by its kind: "Tuition ₹1,85,000 per year" → "tuition #money per year". */
export function mask(text: string): string {
  let t = ` ${text.toLowerCase()} `
  for (const [re, to] of MASKS) t = t.replace(re, to)
  // "#n #n", "#money - #money" (ranges) collapse to one token, so a range and a single figure match.
  return t
    .replace(/(#(?:money|date|time|id|n))(?:\s*(?:[-–—,\/]|to|and|or)?\s*\1)+/g, '$1')
    .replace(/[^\p{L}\p{N}#\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** The values masked out of `text`, in order: what V is made of. */
export function values(text: string): string[] {
  const out: string[] = []
  let t = ` ${text.toLowerCase()} `
  for (const [re, to] of MASKS) {
    t = t.replace(re, (m) => {
      out.push(`${to.trim()}=${m.replace(/\s+/g, '')}`)
      return to
    })
  }
  return out
}

// ── hashing: 128-bit, two independent 64-bit FNV-1a lanes (hex, 32 chars) ──
const P = 0x100000001b3n
const M64 = (1n << 64n) - 1n
function fnv(s: string, seed: bigint): bigint {
  let h = seed
  for (let i = 0; i < s.length; i++) {
    h ^= BigInt(s.charCodeAt(i))
    h = (h * P) & M64
  }
  return h
}
export function hash(parts: unknown): Hash {
  const s = typeof parts === 'string' ? parts : JSON.stringify(parts)
  return fnv(s, 0xcbf29ce484222325n).toString(16).padStart(16, '0') + fnv(s, 0x84222325cbf29ce4n).toString(16).padStart(16, '0')
}

// ── what a section's structure is ──
/** The shape of a section both the server (page.ts) and the SDK (rendered DOM) can produce. */
export type SectionShape = {
  headingPath: string[]
  heading: string
  /** Clicks that reveal it (tab / accordion names). */
  state: string[]
  /** Buttons and form names. */
  actions: string[]
  /** Linked documents, by label. */
  docs: string[]
  /** Its text lines. Only label-like lines that carry a value ("Hostel fee: ₹95,000") shape S; prose does not. */
  lines: string[]
}

/** Prose never shapes S (an edited sentence is not a new place); short lines carrying a value do. */
const labelLine = (line: string) => {
  const m = mask(line)
  return TOKEN.test(m) && m.split(' ').length <= 12 ? m : null
}

export function sectionHash(s: SectionShape): Hash {
  return hash([
    s.headingPath.map(mask),
    mask(s.heading),
    s.state.map(mask),
    [...new Set(s.actions.map(mask))].sort(),
    [...new Set(s.docs.map(mask))].sort(),
    [...new Set(s.lines.map(labelLine).filter(Boolean) as string[])],
  ])
}

/** V: the section's values in order (heading values included: "Fees 2026-27" → a new session is a value change). */
export function sectionValueHash(s: SectionShape): Hash | null {
  const v = [s.heading, ...s.lines].flatMap(values)
  return v.length ? hash(v) : null
}

/** A page's S: its sections' S in order (order is structure: a moved section is a changed page). */
export const pageHash = (sections: SectionShape[]): Hash => hash(sections.map(sectionHash))

/** A template's S: the sections most sampled pages share (each page's title masked first, by the caller), so
 *  which members were sampled, and one member's odd extra section, do not move it; a section added to the layout does. */
export const templateHash = (key: string, sampledPages: Hash[][]): Hash => {
  const count = new Map<Hash, number>()
  for (const p of sampledPages) for (const h of new Set(p)) count.set(h, (count.get(h) ?? 0) + 1)
  const shared = [...count].filter(([, n]) => n * 2 > sampledPages.length).map(([h]) => h).sort()
  return hash([key, shared])
}

/** M: which pages a template has. */
export const membershipHash = (urls: string[]): Hash => hash([...new Set(urls)].sort())

/** Menus: labels and targets, as trees. */
export type MenuShape = { label: string; url?: string; children: MenuShape[] }
export const menusHash = (menus: MenuShape[][]): Hash => {
  const walk = (n: MenuShape): unknown => [mask(n.label), n.url ?? '', n.children.map(walk)]
  return hash(menus.map((m) => m.map(walk)))
}

/** The site's root: menus + template S + one-off pages' S. V and M never enter it (value churn is not change). */
export const rootHash = (menus: Hash, templates: Hash[], pages: Hash[]): Hash => hash([menus, [...templates].sort(), [...pages].sort()])

/** A stable key for a location: the same place keeps the same key across refreshes. */
export const locationKey = (urlOrTemplate: string, headingPath: string[], heading: string, state: string[]): string =>
  hash([urlOrTemplate, headingPath.map(mask), mask(heading), state.map(mask)]).slice(0, 20)
