// Fact checks (docs/SITE_KNOWLEDGE_PLAN.md 2.2): an extracted fact is stored only when code can tie it
// to the page. The LLM proposes; this file decides. Pure, tested in scripts/sitemap/facts.test.ts.

export type Topic = 'fees' | 'dates' | 'eligibility' | 'hostel' | 'scholarship' | 'contact' | 'other'

/** What the extractor returns for one fact. */
export type Proposed = {
  topic: Topic
  subject: string // "B.Tech CSE"
  label: string // "annual tuition fee"
  value: string // as written on the page: "₹3,00,000"
  unit?: string // "per year" | "per semester" | "total"
  year?: string // "2026-27"
  quote: string // the block it came from, copied
}

export type Checked = Proposed & { amount?: number; period?: 'year' | 'semester' | 'total' | 'month' | 'one_time' }

/**
 * A money or count amount in Indian or plain formats, as a number:
 * "₹3,00,000" · "300000" · "3 lakh" · "3.5 lakhs" · "₹ 1.2 Cr" · "Rs. 45,000/-" · "3 लाख".
 */
export function amountOf(text: string): number | null {
  const t = text.replace(/[ \s]+/g, ' ')
  const m = /(\d[\d,]*(?:\.\d+)?)\s*(lakhs?|lacs?|l\b|लाख|crores?|cr\b|करोड़|k\b|thousand|हज़ार|हजार)?/i.exec(t)
  if (!m) return null
  const n = Number(m[1]!.replace(/,/g, ''))
  if (!Number.isFinite(n)) return null
  const unit = (m[2] ?? '').toLowerCase()
  if (/^(lakh|lac|l$|लाख)/.test(unit)) return Math.round(n * 100_000)
  if (/^(crore|cr$|करोड़)/.test(unit)) return Math.round(n * 10_000_000)
  if (/^(k$|thousand|हज़ार|हजार)/.test(unit)) return Math.round(n * 1000)
  return n
}

/** Every amount in a block (each formatted number once). */
export function amountsIn(text: string): number[] {
  const out: number[] = []
  const re = /(\d[\d,]*(?:\.\d+)?)\s*(lakhs?|lacs?|l\b|लाख|crores?|cr\b|करोड़|k\b|thousand|हज़ार|हजार)?/gi
  for (const m of text.matchAll(re)) {
    const a = amountOf(m[0])
    if (a !== null) out.push(a)
  }
  return out
}

export function periodOf(text: string): Checked['period'] | undefined {
  const t = text.toLowerCase()
  if (/\b(per|a|each|\/)\s*(sem(ester)?)\b|semester\b|सेमेस्टर/.test(t)) return 'semester'
  if (/\b(per|a|each|\/)\s*(year|annum)|\bannual|yearly|p\.?a\b|प्रति वर्ष|सालाना/.test(t)) return 'year'
  if (/\b(per|a|each|\/)\s*month|monthly|मासिक/.test(t)) return 'month'
  if (/\btotal\b|\bfull course\b|कुल/.test(t)) return 'total'
  if (/\bone[- ]time\b|\bonce\b|registration|admission fee|caution/.test(t)) return 'one_time'
  return undefined
}

const words = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').filter((w) => w.length > 1)

/** Academic years in a text: "2026-27", "2026–2027", "2026/27" → "2026-27". */
export function yearsIn(text: string): string[] {
  return [...text.matchAll(/\b(20\d\d)\s*[-–/]\s*(20)?(\d\d)\b/g)].map((m) => `${m[1]}-${m[3]}`)
}

/**
 * Keeps a proposed fact only if:
 * - its quote is really a block of this page (after whitespace), and the value's amount is in that block;
 * - the subject or label shares words with the block (or the block's table heading row);
 * - a period it states isn't contradicted by the block (per semester vs per year kept apart);
 * - a year it states is in the block or the page heading.
 * Returns the reason it was dropped otherwise.
 */
export function check(p: Proposed, blocks: string[], heading = ''): { ok: true; fact: Checked } | { ok: false; reason: string } {
  const squash = (s: string) => s.replace(/\s+/g, ' ').trim()
  const quote = squash(p.quote)
  const block = blocks.find((b) => squash(b) === quote) ?? blocks.find((b) => quote.length > 8 && squash(b).includes(quote))
  if (!block) return { ok: false, reason: 'quote_not_on_page' }

  const amount = amountOf(p.value)
  const money = /[₹]|rs\.?|inr|rupee|lakh|crore|fee|लाख|रुपये/i.test(`${p.value} ${p.label}`)
  if (amount !== null && /\d/.test(p.value)) {
    if (!amountsIn(block).includes(amount)) return { ok: false, reason: 'value_not_in_block' }
  } else if (!squash(block).toLowerCase().includes(squash(p.value).toLowerCase())) {
    return { ok: false, reason: 'value_not_in_block' }
  }

  const blockWords = new Set(words(`${block} ${heading}`))
  const own = words(`${p.subject} ${p.label}`).filter((w) => !/^\d+$/.test(w))
  if (own.length && !own.some((w) => blockWords.has(w))) return { ok: false, reason: 'label_not_in_block' }

  const stated = periodOf(`${p.unit ?? ''} ${p.label}`)
  const inBlock = periodOf(block)
  if (stated && inBlock && stated !== inBlock) return { ok: false, reason: 'period_mismatch' }

  if (p.year) {
    const want = yearsIn(p.year)[0] ?? p.year
    const have = [...yearsIn(block), ...yearsIn(heading)]
    if (have.length && !have.includes(want)) return { ok: false, reason: 'year_mismatch' }
    if (!have.length && !`${block} ${heading}`.includes(p.year)) return { ok: false, reason: 'year_not_on_page' }
  }

  // Phone numbers and links are never facts she speaks (they go to the owner's review, 0.3).
  if (p.topic === 'contact' && /\d{6,}|https?:|www\.|@/.test(p.value.replace(/[\s-]/g, ''))) return { ok: false, reason: 'contact_needs_review' }

  return {
    ok: true,
    fact: { ...p, quote: block, ...(money && amount !== null ? { amount } : {}), ...(stated ?? inBlock ? { period: stated ?? inBlock } : {}) },
  }
}

/** The academic year a date falls in (Indian sessions start in July). Fee facts of an older year are stale. */
export function academicYear(d: Date): string {
  const y = d.getUTCMonth() >= 6 ? d.getUTCFullYear() : d.getUTCFullYear() - 1
  return `${y}-${String((y + 1) % 100).padStart(2, '0')}`
}

export function expired(validFor: string | null | undefined, now: Date): boolean {
  if (!validFor) return false
  const y = /^(20\d\d)-\d\d$/.exec(validFor)
  if (!y) return false
  return Number(y[1]) < Number(academicYear(now).slice(0, 4))
}
