// The location index: one record per place something lives (a section of a page, a document, a page
// known only from a link, an off-site portal), and a deterministic search over it ("where is the hostel
// fee?" → Admissions > Fees, Hostel tab). Values are never the point; places are.

import type { Action, Anchor, DocLink, Kind, Step } from './page.ts'
import type { PageType } from './structure.ts'

export type Location = {
  id: string
  /** section: a part of a fetched page. page: a page known from links/sitemap (same template as sampled ones). document: a PDF/DOC. offsite: another host. */
  kind: 'section' | 'page' | 'document' | 'offsite'
  url: string
  title: string
  /** offsite: how many pages link to it. The link a site repeats everywhere ("APPLY NOW") is its main one. */
  linkedFrom?: number
  pageType: PageType
  template?: string
  navPath: string[]
  headingPath: string[]
  heading: string
  /** Clicks after loading `url` that reveal it. */
  state: Step[]
  anchors: Anchor[]
  contains: Kind[]
  /** The section's first lines: what a person would see first. */
  summary: string
  actions: Action[]
  docs: DocLink[]
  /** Appears on most pages (header/footer): "on every page". */
  everyPage?: boolean
  rendered?: boolean
  /** Not fetched: the section exists on the template's sampled pages, so it is expected here. */
  inferred?: boolean
  lang?: string
  /** LLM phrase for a vaguely headed section (only words that are on the page). */
  about?: string
  /** Words for search (labels, headings, link text pointing here, doc names). */
  terms: string
}

// ── search ──

const STOP = new Set('a an the of for to in on at is are was be do does i me my we you your our it its this that what where which how much many can could please tell show find give get about with and or from by kya hai kaha kahan ka ki ke ko se me mein par batao bataiye chahiye mujhe'.split(' '))

/** Query words → the words a site uses for the same thing. English, Hindi and Hinglish. */
const SYNONYMS: Record<string, string[]> = {
  fee: ['fee', 'fees', 'charge', 'charges', 'cost', 'price', 'pricing', 'tariff', 'rate', 'rates', 'payment', 'शुल्क', 'फीस', 'kitna', 'kitni', 'kharcha', 'paisa', 'plan', 'plans'],
  price: ['price', 'pricing', 'cost', 'fee', 'fees', 'rate', 'mrp', 'plan', 'plans', 'tariff', 'charges', 'daam', 'keemat'],
  contact: ['contact', 'phone', 'call', 'email', 'address', 'reach', 'helpline', 'number', 'संपर्क', 'sampark', 'location', 'directions', 'support', 'care'],
  customer: ['customer', 'contact', 'support', 'care', 'helpline', 'service'],
  care: ['care', 'contact', 'support', 'helpline', 'service'],
  support: ['support', 'help', 'contact', 'care', 'helpline'],
  help: ['help', 'support', 'faq', 'contact'],
  branch: ['branch', 'branches', 'locator', 'atm', 'location', 'locations'],
  phone: ['phone', 'call', 'contact', 'mobile', 'helpline', 'number', 'tel', 'whatsapp'],
  address: ['address', 'location', 'directions', 'map', 'reach', 'pata', 'पता', 'where'],
  hours: ['hours', 'timing', 'timings', 'time', 'open', 'opd', 'schedule', 'samay', 'समय', 'closed', 'working'],
  timing: ['hours', 'timing', 'timings', 'time', 'open', 'opd', 'schedule', 'samay'],
  admission: ['admission', 'admissions', 'apply', 'application', 'enrol', 'enroll', 'eligibility', 'प्रवेश', 'pravesh', 'dakhila'],
  apply: ['apply', 'application', 'register', 'registration', 'form', 'admission', 'enrol'],
  hostel: ['hostel', 'accommodation', 'residence', 'housing', 'mess', 'छात्रावास', 'boarding'],
  doctor: ['doctor', 'doctors', 'physician', 'consultant', 'specialist', 'dr', 'daktar'],
  book: ['book', 'booking', 'appointment', 'schedule', 'reserve', 'slot'],
  appointment: ['appointment', 'book', 'booking', 'consultation', 'visit', 'slot'],
  download: ['download', 'pdf', 'form', 'document', 'brochure', 'prospectus'],
  notice: ['notice', 'notices', 'notification', 'circular', 'announcement', 'सूचना', 'update'],
  result: ['result', 'results', 'marks', 'scorecard', 'परिणाम'],
  refund: ['refund', 'return', 'returns', 'cancellation', 'cancel', 'exchange'],
  shipping: ['shipping', 'delivery', 'dispatch', 'courier'],
  course: ['course', 'courses', 'program', 'programme', 'degree', 'branch', 'syllabus'],
  scholarship: ['scholarship', 'scholarships', 'financial', 'aid', 'concession', 'waiver'],
  cash: ['cash', 'cod'],
  cod: ['cod', 'cash'],
  delivery: ['delivery', 'shipping', 'dispatch', 'cod'],
  chart: ['chart', 'guide', 'table'],
  timings: ['hours', 'timing', 'timings', 'time', 'open', 'opd', 'schedule'],
  career: ['career', 'careers', 'job', 'jobs', 'vacancy', 'recruitment', 'hiring', 'naukri'],
}
/** Which kind of content the question is about. */
const INTENT_KINDS: [RegExp, Kind[]][] = [
  [/\b(fee|fees|price|cost|charge|tariff|rate|kitna|kitni|kharcha|pricing|plan|mrp|शुल्क|फीस)\b/i, ['price', 'table']],
  [/\b(phone|call|number|contact|helpline|whatsapp|customer care|customer service|support)\b/i, ['phone', 'email']],
  [/\b(address|where is|location|directions|map|pata)\b/i, ['address', 'map']],
  [/\b(timing|timings|hours|open|close|opd|samay)\b/i, ['hours']],
  [/\b(form|apply|register|book|appointment|enquir)\b/i, ['form', 'action']],
  [/\b(pdf|download|brochure|prospectus|circular|notice)\b/i, ['document']],
  [/\b(last date|deadline|when)\b/i, ['date']],
]

/** Which kind of page the question is about. */
const INTENT_TYPES: [RegExp, PageType[]][] = [
  [/\b(fee|fees|price|pricing|cost|charges|tariff|plans?|how much|kitne|kitna|kitni)\b/i, ['fees', 'product']],
  [/\b(contact|phone|call|email|address|helpline|timings?|hours|customer care|customer service|support|branch)\b/i, ['contact']],
  [/\b(notice|notices|tender|tenders|circular|notification|announcement|recruitment)\b/i, ['notices']],
  [/\b(policy|refund|return|returns|shipping|privacy|terms|cancellation)\b/i, ['policy']],
  [/\b(faq|question)\b/i, ['faq']],
  [/\b(apply|admission|eligibility)\b/i, ['admissions']],
  [/\b(job|jobs|career|careers|vacancy|recruitment)\b/i, ['careers']],
]

/** True when two words differ by at most one edit (insert, delete or substitute). */
function near(a: string, b: string): boolean {
  if (a === b) return true
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i++
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i)
}

const stem = (w: string) => w.replace(/(ies)$/, 'y').replace(/(es|s)$/, '').replace(/ing$/, '')
export const tokens = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKC')
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter((w) => w.length > 1 && !STOP.has(w))

export type Hit = { location: Location; score: number; why: string[] }

/** Deterministic retrieval: weighted term overlap with synonyms, plus a bonus for the right kind of content. */
/** A question about applying, in English, Hinglish or Hindi. */
const APPLY_Q = /\b(apply|application|admission form|register|registration|enrol|form bhar|form kaise|aavedan)\b|आवेदन|प्रवेश फॉर्म/i
/** A link that is the application itself. */
const APPLY_LABEL = /apply|application|admission[- ]?form|registration|enrol/i
/** Payment gateways: a link there pays, it doesn't apply. */
const PAYMENT_HOST = /(^|\.)(paytm|paytmpayments|ppsl|razorpay|payu|payumoney|ccavenue|billdesk|instamojo|cashfree|easebuzz|phonepe|stripe|paypal)\./i

const repeatedCache = new WeakMap<Location[], Set<string>>()
/** The same heading with the same opening words: a repeated block ("Eligibility" with each page's own text is not). */
const sameKey = (l: Location) => `${l.heading.toLowerCase()}${l.summary.slice(0, 120).toLowerCase()}`

/** Sections (heading and opening words) found on 4+ different pages of the index. */
function repeatedHeadings(index: Location[]): Set<string> {
  const hit = repeatedCache.get(index)
  if (hit) return hit
  const pages = new Map<string, Set<string>>()
  for (const l of index) {
    if (l.kind !== 'section' || !l.heading) continue
    const h = sameKey(l)
    const set = pages.get(h) ?? new Set<string>()
    set.add(l.url)
    pages.set(h, set)
  }
  const out = new Set([...pages].filter(([, urls]) => urls.size >= 4).map(([h]) => h))
  repeatedCache.set(index, out)
  return out
}

/** A table row ("Label | value | …") whose label words are all in the question. */
function rowNamed(terms: string, qset: Set<string>): boolean {
  for (const line of terms.split('\n')) {
    const bar = line.indexOf(' | ')
    if (bar < 1 || !/\d/.test(line)) continue
    const label = tokens(line.slice(0, bar)).map(stem)
    if (label.length && label.length <= 4 && label.every((w) => qset.has(w))) return true
  }
  return false
}

export function search(index: Location[], query: string, limit = 5): Hit[] {
  const q = tokens(query)
  if (!q.length) return []
  const expanded = q.map((w) => new Set([w, stem(w), ...(SYNONYMS[stem(w)] ?? SYNONYMS[w] ?? []).map(stem)]))
  const wantKinds = new Set(INTENT_KINDS.filter(([re]) => re.test(query)).flatMap(([, k]) => k))
  const wantTypes = new Set(INTENT_TYPES.filter(([re]) => re.test(query)).flatMap(([, t]) => t))
  const hits: Hit[] = []
  const repeated = repeatedHeadings(index)
  const qset = new Set(q.map(stem))
  for (const loc of index) {
    const fields: [string, number][] = [
      [loc.heading, 3],
      [loc.state.map((s) => s.name).join(' '), 3],
      [loc.headingPath.join(' '), 2],
      [loc.navPath.join(' '), 2],
      // The title of a product, profile or course page is the thing's name.
      [loc.title, loc.pageType === 'product' || loc.pageType === 'profile' || loc.pageType === 'courses' ? 3 : 1.5],
      [loc.docs.map((d) => d.label).join(' '), 2],
      [loc.actions.map((a) => a.name).join(' '), 2],
      [loc.terms, 1],
      [decodeURIComponent(new URL(loc.url).pathname).replace(/[-_/.]+/g, ' '), 1],
      [loc.summary, 0.7],
    ]
    let score = 0
    const why: string[] = []
    for (const group of expanded) {
      let best = 0
      for (const [text, w] of fields) {
        if (!text) continue
        const ws = new Set(tokens(text).map(stem))
        for (const g of group) {
          if (ws.has(g)) best = Math.max(best, w)
          // Spelling variants (aadhaar/aadhar, programme/program): one edit for long words, at 80%.
          else if (g.length >= 5 && w * 0.8 > best) for (const x of ws) if (Math.abs(x.length - g.length) <= 1 && x[0] === g[0] && near(x, g)) { best = w * 0.8; break }
        }
      }
      if (best) {
        score += best
        why.push([...group][0]!)
      }
    }
    if (!score) continue
    // Every query word matched: much better than some.
    score *= 0.5 + (0.5 * why.length) / expanded.length
    const kindHit = loc.contains.filter((k) => wantKinds.has(k)).length
    if (kindHit) score += 1.5 * Math.min(kindHit, 2)
    if (wantTypes.has(loc.pageType)) score += 2
    // The home page summarises everything; its boxes are rarely where a thing lives.
    if (loc.pageType === 'home' && loc.kind === 'section') score *= 0.75
    // Header/footer places are right when they hold the kind of thing asked (the emergency number in the header).
    if (loc.everyPage) score *= kindHit ? 0.95 : 0.6
    if (loc.kind === 'page') score *= 0.8
    // Applying: the application portal (often its own subdomain) is the answer; a payment link never is.
    if (APPLY_Q.test(query) && loc.kind === 'offsite') {
      if (PAYMENT_HOST.test(new URL(loc.url).hostname)) score *= 0.2
      else if (APPLY_LABEL.test(`${loc.heading} ${loc.title} ${loc.url}`)) score += 5
    }
    // The same heading on many pages is a banner or a template's call to action, not where a thing lives.
    if (loc.kind === 'section' && repeated.has(sameKey(loc))) {
      // Unless its heading is what was asked ("Availability" on every doctor's page).
      const hw = new Set(tokens(loc.heading).map(stem))
      if (!expanded.some((g) => [...g].some((x) => hw.has(x)))) score *= 0.55
    }
    // A table row named by the question ("BBA | 95000 | …" for "BBA fees"): the master table, not a page that only mentions it.
    if (rowNamed(loc.terms, qset)) score += 3
    if (loc.inferred) score *= 0.9
    if (loc.pageType === 'article' || loc.pageType === 'events' || loc.pageType === 'gallery') score *= 0.7
    hits.push({ location: loc, score, why })
  }
  // At most two answers from one place, so ten PDFs under one listing do not hide the listing.
  const perPlace = new Map<string, number>()
  return hits
    .sort((a, b) => b.score - a.score)
    .filter((h) => {
      const k = h.location.kind === 'document' ? 'doc:' + h.location.navPath.join('>') : h.location.url
      const n = (perPlace.get(k) ?? 0) + 1
      perPlace.set(k, n)
      return n <= 2
    })
    .slice(0, limit)
}

/** The lines of a place that match the question (what to show a reader or the LLM), best first. */
export function matchingLines(loc: Location, query: string, max = 3): string[] {
  const q = tokens(query)
  const groups = q.map((w) => new Set([w, stem(w), ...(SYNONYMS[stem(w)] ?? SYNONYMS[w] ?? []).map(stem)]))
  const lines = [...new Set(loc.terms.split('\n').map((l) => l.trim()).filter((l) => l.length > 2))]
  return lines
    .map((l) => {
      const ws = new Set(tokens(l).map(stem))
      return { l, n: groups.filter((g) => [...g].some((x) => ws.has(x))).length + (/\d/.test(l) && /\b(phone|number|fee|price|time|hours|rate|date|call)\b/i.test(query) ? 0.5 : 0) }
    })
    .filter((x) => x.n >= 1)
    .sort((a, b) => b.n - a.n)
    .slice(0, max)
    .map((x) => x.l.slice(0, 160))
}

/** How the agent says where it is: "Admissions › Fees, under the “Hostel” tab, section “Mess charges”". */
export function describe(loc: Location): string {
  const place = loc.navPath.length ? loc.navPath.join(' › ') : loc.title || new URL(loc.url).pathname
  const parts = [place]
  for (const s of loc.state) parts.push(s.role === 'tab' ? `under the “${s.name}” tab` : `open “${s.name}”`)
  if (loc.kind === 'section' && loc.heading && loc.heading !== loc.state.at(-1)?.name && loc.heading !== loc.navPath.at(-1) && loc.heading !== loc.title) parts.push(`section “${loc.heading}”`)
  if (loc.kind === 'document') parts.push('(a downloadable document)')
  if (loc.kind === 'offsite') parts.push(`(on ${new URL(loc.url).hostname})`)
  if (loc.everyPage) parts.push('(on every page)')
  return parts.join(', ')
}
