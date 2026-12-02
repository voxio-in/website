// PDF map (docs/PDF_MAP_PLAN.md): where things are in a PDF, not what they say. Sections with page ranges, tables
// with captions, headers and row names, pages with no text. `whereIs` points a question at the right part;
// `readPages` reads only those pages, at question time, from the current file.

import { getDocumentProxy } from 'unpdf'

/** One run of text on a line (a table cell, a column's piece of the line). */
interface Segment {
  text: string
  x: number
  end: number
}

/** One line of a page, its runs left to right. */
interface Line {
  page: number
  y: number
  size: number
  segments: Segment[]
  text: string
}

export interface PdfSection {
  title: string
  level: number
  page: number
  endPage: number
  /** The first words under the heading: used only to locate, never to answer. */
  about: string
  /** Distinctive words anywhere in the section (acronyms, names: NATA, CGPA, UGC): to locate, never to answer. */
  keys: string[]
  /** Every word of the section or page, as stems with how often: where words are, so a question finds its page. */
  words: Record<string, number>
  /** Words that stand side by side ("application fee", "merit list"), as `a b` stems. */
  pairs: string[]
  parent?: string
}

export interface PdfTable {
  caption: string
  page: number
  endPage: number
  headers: string[]
  /** The first column's values (programme names, events): to find the row, not its numbers. */
  rows: string[]
  section?: string
}

export interface PdfMap {
  url?: string
  title: string
  pages: number
  /** `pages`: a designed brochure (headings everywhere): one card per page instead of sections. */
  source: 'outline' | 'toc' | 'headings' | 'pages' | 'none'
  sections: PdfSection[]
  tables: PdfTable[]
  /** Pages with no text layer (scanned): nothing there can be read without OCR. */
  noText: number[]
  ms: number
}

export interface PdfHit {
  kind: 'section' | 'table'
  title: string
  page: number
  endPage: number
  score: number
}

const norm = (s: string) => s.replace(/\s+/g, ' ').trim()
// "anti-ragging" is two words, as a visitor says it
const key = (s: string) => norm(norm(s).toLowerCase().replace(/[-–—/]+/g, ' ')).replace(/[^\p{L}\p{N} ]/gu, '')
const NUMBERED = /^(\d+(\.\d+)*)[.)]?\s+\S/

type Proxy = Awaited<ReturnType<typeof getDocumentProxy>>

async function open(data: Uint8Array): Promise<Proxy> {
  // pdf.js takes the buffer over: give it a copy so the caller's stays usable
  return getDocumentProxy(new Uint8Array(data))
}

/** The lines of one page, top to bottom; runs on the same baseline are one line, split where there is a wide gap. */
async function linesOf(pdf: Proxy, n: number): Promise<{ lines: Line[]; height: number }> {
  const page = await pdf.getPage(n)
  const height = page.view[3] - page.view[1]
  const content = await page.getTextContent()
  const runs: { text: string; x: number; y: number; w: number; size: number }[] = []
  for (const item of content.items as { str?: string; transform?: number[]; width?: number }[]) {
    if (typeof item.str !== 'string' || !item.str.trim() || !item.transform) continue
    const [a, b, , , x, y] = item.transform
    runs.push({ text: item.str, x, y: height - y, w: item.width ?? 0, size: Math.round(Math.hypot(a, b) * 10) / 10 })
  }
  // Columns first (a designed brochure: a two-page spread, 3–4 text frames side by side), then lines inside each
  const cuts = gutters(runs, page.view[2] - page.view[0])
  const column = (x: number) => cuts.filter((c) => x >= c).length
  runs.sort((p, q) => column(p.x) - column(q.x) || p.y - q.y || p.x - q.x)
  const lines: Line[] = []
  let lastColumn = -1
  for (const r of runs) {
    const col = column(r.x)
    if (col !== lastColumn) {
      lastColumn = col
      lines.push({ page: n, y: r.y, size: r.size, segments: [{ text: r.text, x: r.x, end: r.x + r.w }], text: '' })
      continue
    }
    const last = lines.at(-1)
    if (last && Math.abs(last.y - r.y) <= Math.max(2, r.size * 0.3)) {
      const seg = last.segments.at(-1)!
      if (r.x - seg.end < Math.max(14, r.size * 1.6)) {
        seg.text += (r.x - seg.end > r.size * 0.15 && !seg.text.endsWith(' ') ? ' ' : '') + r.text
        seg.end = r.x + r.w
      } else last.segments.push({ text: r.text, x: r.x, end: r.x + r.w })
      last.size = Math.max(last.size, r.size)
    } else lines.push({ page: n, y: r.y, size: r.size, segments: [{ text: r.text, x: r.x, end: r.x + r.w }], text: '' })
  }
  for (const l of lines) {
    l.segments = l.segments.map((s) => ({ ...s, text: norm(s.text) })).filter((s) => s.text)
    l.text = l.segments.map((s) => s.text).join(' ')
  }
  return { lines: lines.filter((l) => l.text), height }
}

/**
 * Where a page's text columns split: x-bands (8pt or wider) that almost no text crosses, with real prose (long runs) on
 * both sides. A table's gaps between cells don't count: its cells are short, and prose above or below crosses them.
 * A heading spanning two columns is the one run allowed across.
 */
function gutters(runs: { text: string; x: number; w: number }[], width: number): number[] {
  if (runs.length < 8 || width <= 0) return []
  const BIN = 2
  const bins = new Array(Math.ceil(width / BIN) + 1).fill(0)
  for (const r of runs) {
    const from = Math.max(0, Math.floor(r.x / BIN))
    const to = Math.min(bins.length - 1, Math.floor((r.x + Math.max(r.w, 1)) / BIN))
    for (let b = from; b <= to; b++) bins[b]++
  }
  const allowed = Math.max(1, Math.floor(runs.length * 0.01))
  const left = Math.min(...runs.map((r) => r.x))
  const right = Math.max(...runs.map((r) => r.x + r.w))
  const cuts: number[] = []
  let start = -1
  for (let b = 0; b < bins.length; b++) {
    const x = b * BIN
    const open = bins[b] <= allowed && x > left + 40 && x < right - 40
    if (open && start < 0) start = x
    if ((!open || b === bins.length - 1) && start >= 0) {
      if (x - start >= 8) cuts.push(x)
      start = -1
    }
  }
  const prose = (from: number, to: number) => runs.filter((r) => r.x >= from && r.x < to && r.text.trim().length >= 35).length >= 3
  const kept: number[] = []
  for (const c of cuts) {
    const prev = kept.at(-1) ?? -Infinity
    const next = cuts.find((x) => x > c) ?? Infinity
    if (prose(prev, c) && prose(c, next)) kept.push(c)
  }
  return kept
}

/** Lines repeated in the top or bottom margin on most pages (running header, footer, "Page 7"). */
function marginRepeats(pages: { lines: Line[]; height: number }[]): Set<string> {
  const seen = new Map<string, number>()
  for (const p of pages) {
    const here = new Set<string>()
    for (const l of p.lines) {
      if (l.y > 70 && l.y < p.height - 45) continue
      here.add(key(l.text).replace(/\d+/g, '#'))
    }
    here.forEach((k) => seen.set(k, (seen.get(k) ?? 0) + 1))
  }
  const min = Math.max(2, Math.ceil(pages.length * 0.5))
  return new Set([...seen].filter(([, n]) => n >= min).map(([k]) => k))
}

function isMargin(l: Line, height: number, repeats: Set<string>): boolean {
  if (l.y > 70 && l.y < height - 45) return false
  const k = key(l.text).replace(/\d+/g, '#')
  return repeats.has(k) || /^(page )?#( of #)?$/.test(k)
}

/** A page laid out in two columns: split each line's runs into left and right, read left column first. */
function columnOrder(lines: Line[], width = 595): Line[] {
  const body = lines.filter((l) => l.text.length > 20)
  const split = body.filter((l) => l.segments.length === 2 && l.segments[1].x > width * 0.4 && l.segments[0].end < l.segments[1].x)
  if (body.length < 6 || split.length < body.length * 0.5) return lines
  const mid = Math.min(...split.map((l) => l.segments[1].x)) - 1
  const left: Line[] = []
  const right: Line[] = []
  for (const l of lines) {
    const ls = l.segments.filter((s) => s.x < mid)
    const rs = l.segments.filter((s) => s.x >= mid)
    if (ls.length) left.push({ ...l, segments: ls, text: ls.map((s) => s.text).join(' ') })
    if (rs.length) right.push({ ...l, segments: rs, text: rs.map((s) => s.text).join(' ') })
  }
  return [...left, ...right]
}

/** The body text size: the size most characters are set in. */
function bodySize(lines: Line[]): number {
  const chars = new Map<number, number>()
  for (const l of lines) chars.set(l.size, (chars.get(l.size) ?? 0) + l.text.length)
  return [...chars].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 10
}

const TOC_LINE = /^(.{3,90}?)\s*(?:\.{3,}|…+|\s{3,})\s*(\d{1,4})$/
const TABLE_CAPTION = /^(table|tab\.)\s*\d+(\.\d+)*\b/i
const CONTINUED = /\((cont(inued|\.|d)?)\)\s*$/i

/** Maps a PDF: sections (outline, contents page or headings), tables, pages without text. */
export async function mapPdf(data: Uint8Array, opts: { url?: string } = {}): Promise<PdfMap> {
  const t0 = Date.now()
  const pdf = await open(data)
  const pageCount = pdf.numPages
  const pages: { lines: Line[]; height: number }[] = []
  for (let n = 1; n <= pageCount; n++) pages.push(await linesOf(pdf, n))
  const repeats = marginRepeats(pages)
  const all: Line[] = []
  const noText: number[] = []
  pages.forEach((p, i) => {
    const kept = columnOrder(p.lines.filter((l) => !isMargin(l, p.height, repeats)))
    if (kept.reduce((n, l) => n + l.text.length, 0) < 15) noText.push(i + 1)
    all.push(...kept)
  })
  const body = bodySize(all)

  // * Sections: the outline, else a contents page, else headings by type size
  let source: PdfMap['source'] = 'none'
  let sections: Omit<PdfSection, 'endPage' | 'about' | 'keys' | 'words' | 'pairs'>[] = []

  const outline = await pdf.getOutline().catch(() => null)
  if (outline?.length) {
    const walk = async (items: typeof outline, level: number, parent?: string) => {
      for (const it of items) {
        let page = 0
        try {
          const dest = typeof it.dest === 'string' ? await pdf.getDestination(it.dest) : it.dest
          if (Array.isArray(dest) && dest[0]) page = (await pdf.getPageIndex(dest[0] as never)) + 1
        } catch {
          page = 0
        }
        const title = norm(it.title)
        if (page && title) sections.push({ title, level, page, parent })
        if (it.items?.length) await walk(it.items, level + 1, title)
      }
    }
    await walk(outline, 1)
    // A design tool's export ("Prospectus-2026.cdr", then "Page 1" … "Page 76") is no outline: find the real sections
    const junk = sections.filter((s) => /^(page\s*)?\d+$/i.test(s.title) || /\.(cdr|indd|ai|psd|pdf|docx?|pptx?)$/i.test(s.title))
    if (junk.length >= sections.length * 0.5) sections = []
    if (sections.length) source = 'outline'
  }

  if (!sections.length) {
    const tocPage = pages.findIndex((p) => p.lines.filter((l) => TOC_LINE.test(l.text)).length >= 3)
    if (tocPage >= 0) {
      for (const l of pages[tocPage].lines) {
        const m = l.text.match(TOC_LINE)
        if (!m) continue
        const title = norm(m[1].replace(/[.\s]+$/, ''))
        const printed = Number(m[2])
        // Where the title really is: printed page numbers often start after the cover and contents
        const found = all.find((x) => x.page > tocPage + 1 && key(x.text) === key(title) && x.size > body)
        const page = found?.page ?? Math.min(pageCount, printed)
        const level = (title.match(/^\d+(\.\d+)*/)?.[0].split('.').length ?? 1)
        sections.push({ title, level, page })
      }
      if (sections.length) source = 'toc'
    }
  }

  if (!sections.length) {
    const heads = all.filter(
      (l) =>
        l.size >= body * 1.15 &&
        l.text.length <= 90 &&
        l.text.length >= 3 &&
        !/[.,;:]$/.test(l.text) &&
        !/^[\d\s.,%]+$/.test(l.text) &&
        !TABLE_CAPTION.test(l.text),
    )
    const sizes = [...new Set(heads.map((h) => h.size))].sort((a, b) => b - a)
    // The cover's title (one huge line on page 1) is the document's name, not a section
    const levelOf = (s: number) => Math.min(3, sizes.indexOf(s) + 1)
    let parentAt: string[] = []
    for (const h of heads) {
      const level = NUMBERED.test(h.text) ? h.text.match(/^\d+(\.\d+)*/)![0].split('.').length : levelOf(h.size)
      parentAt = parentAt.slice(0, level - 1)
      sections.push({ title: h.text, level, page: h.page, parent: parentAt.at(-1) })
      parentAt[level - 1] = h.text
    }
    if (sections.length) source = 'headings'
  }

  // * A brochure sets quotes, names and slogans large: far more "headings" than pages means type size says nothing about
  // * structure. Then each page is a card: its biggest lines as the title, its words as the index.
  if (source === 'headings' && sections.length > Math.max(20, pageCount * 4)) {
    sections = []
    for (let n = 1; n <= pageCount; n++) {
      const here = all.filter((l) => l.page === n)
      if (!here.length) continue
      const wordy = (t: string) => (t.match(/\p{L}/gu)?.length ?? 0) >= t.length * 0.6
      const big = here.filter((l) => l.size >= body * 1.3 && l.text.length >= 4 && l.text.length <= 70 && wordy(l.text)).sort((a, b) => b.size - a.size)
      const title = [...new Set(big.slice(0, 3).map((l) => l.text))].join(' · ') || here[0].text.slice(0, 70)
      sections.push({ title: `p${n}: ${title}`, level: 1, page: n })
    }
    source = 'pages'
  }

  sections.sort((a, b) => a.page - b.page)
  const full: PdfSection[] = sections.map((s, i) => {
    let endPage = pageCount
    for (let j = i + 1; j < sections.length; j++)
      if (sections[j].level <= s.level) {
        endPage = Math.max(s.page, sections[j].page)
        break
      }
    if (source === 'pages') endPage = s.page
    const index = indexOf(all, s, source === 'pages' ? { title: '', page: s.page + 1 } : sections[i + 1])
    return { ...s, endPage, about: aboutOf(all, s.title, s.page), ...index }
  })

  // * Tables: a caption ("Table 4.1 …"), or a run of lines in 3+ columns; "(continued)" on the next page extends it
  const tables: PdfTable[] = []
  for (let i = 0; i < all.length; i++) {
    const l = all[i]
    const captioned = TABLE_CAPTION.test(l.text)
    const gridded = !captioned && l.segments.length >= 3 && all.slice(i, i + 4).every((x) => x.segments.length >= 3)
    if (!captioned && !gridded) continue
    const caption = captioned ? l.text.replace(CONTINUED, '').trim() : ''
    const prev = tables.at(-1)
    if (captioned && prev && CONTINUED.test(l.text) && key(prev.caption) === key(caption)) {
      prev.endPage = l.page
      i = collectRows(all, i + 2, prev) - 1
      continue
    }
    const headLine = captioned ? all[i + 1] : l
    if (!headLine || headLine.segments.length < 2) continue
    if (gridded && prev && prev.endPage >= l.page - 1 && prev.headers.join('|') === headLine.segments.map((s) => s.text).join('|')) continue
    const table: PdfTable = {
      caption: caption || `Table on page ${l.page}: ${headLine.segments.map((s) => s.text).join(', ')}`,
      page: l.page,
      endPage: l.page,
      headers: headLine.segments.map((s) => s.text),
      rows: [],
      section: [...full].reverse().find((s) => s.page <= l.page)?.title,
    }
    tables.push(table)
    i = collectRows(all, i + (captioned ? 2 : 1), table) - 1
  }

  const meta = (await pdf.getMetadata().catch(() => null)) as { info?: { Title?: string } } | null
  const first = all.filter((l) => l.page === 1).sort((a, b) => b.size - a.size)[0]
  await pdf.destroy()
  return {
    url: opts.url,
    title: norm(meta?.info?.Title || first?.text || ''),
    pages: pageCount,
    source,
    sections: full,
    tables,
    noText,
    ms: Date.now() - t0,
  }
}

/** A table's rows from line `from`: lines with as many columns as the header (give or take one). Returns where it stopped. */
function collectRows(all: Line[], from: number, table: PdfTable): number {
  let i = from
  for (; i < all.length; i++) {
    const l = all[i]
    if (l.segments.length < Math.max(2, table.headers.length - 1) || TABLE_CAPTION.test(l.text)) break
    if (l.segments.map((s) => s.text).join('|') === table.headers.join('|')) continue
    table.rows.push(l.segments[0].text)
    table.endPage = Math.max(table.endPage, l.page)
  }
  return i
}

/**
 * The index of a section's whole text, up to the next section (or the page, for a page card): `keys` are the
 * distinctive words (capitalised, acronyms: NATA, CGPA, UGC), `words` every word as a stem.
 */
function indexOf(all: Line[], s: { title: string; page: number }, next?: { title: string; page: number }): { keys: string[]; words: Record<string, number>; pairs: string[] } {
  const k = key(s.title)
  let i = all.findIndex((l) => l.page >= s.page && key(l.text) === k)
  if (i < 0) i = all.findIndex((l) => l.page >= s.page) - 1
  const stop = next?.title ? key(next.title) : null
  const keys = new Set<string>()
  const words: Record<string, number> = {}
  const pairs = new Set<string>()
  for (let n = 0; i >= -1 && i + 1 < all.length && n < 600; n++) {
    const l = all[++i]
    if ((stop && key(l.text) === stop) || (next && l.page >= next.page && (!stop || l.page > next.page))) break
    let prev = ''
    for (const w of l.text.split(/[\s,;:()/|]+/)) {
      const clean = w.replace(/[^\p{L}\p{N}&+.-]/gu, '').replace(/[.-]+$/, '')
      if (clean.length < 3 || /^\d/.test(clean)) continue
      const t = key(clean).replace(/ /g, '')
      if (!t || STOP.has(t)) continue
      const st = stem(t)
      words[st] = (words[st] ?? 0) + 1
      if (prev && prev !== st && pairs.size < 4000) pairs.add(`${prev} ${st}`)
      prev = st
      if (/^\p{Lu}/u.test(clean) && keys.size < 60) keys.add(t)
    }
  }
  return { keys: [...keys], words, pairs: [...pairs] }
}

/** The first ~25 words after a heading, to tell sections apart when locating. */

function aboutOf(all: Line[], title: string, page: number): string {
  const k = key(title)
  const at = all.findIndex((l) => l.page >= page && l.page <= page + 1 && key(l.text) === k)
  if (at < 0) return ''
  const words: string[] = []
  for (let i = at + 1; i < all.length && words.length < 25; i++) {
    if (TABLE_CAPTION.test(all[i].text) && words.length) break
    words.push(...all[i].text.split(' '))
  }
  return words.slice(0, 25).join(' ')
}

// * --- locating --------------------------------------------------------------------------------------------------

const STOP = new Set(
  ('a an the is are am i me my we our you your for of to in on at by and or what which who how when where is it its do does any there this that can much many with from be per if will would should about tell please have has had get got give need want know also all some ' +
    // Hinglish filler: the question's content words stay ("hostel ki fees kitni hai" -> hostel, fees)
    'hai hain ki ka ke ko kya kitni kitna kitne mein me se aur bhi kaise kab kahan kaun batao bataiye chahiye milega milegi hota hoti hogi tha thi par ya')
    .split(' '),
)
const SYNONYMS: string[][] = [
  ['fee', 'fees', 'tuition', 'cost', 'charge', 'charges', 'price'],
  ['hostel', 'accommodation', 'room', 'stay', 'housing'],
  ['eligible', 'eligibility', 'criteria', 'qualification', 'qualify'],
  ['deadline', 'last', 'date', 'dates', 'calendar', 'schedule'],
  ['apply', 'application', 'applications', 'applying'],
  ['admission', 'admissions'],
  ['exam', 'examination', 'exams', 'test'],
  ['scholarship', 'scholarships', 'waiver', 'concession'],
  ['refund', 'refunds', 'withdraw', 'withdrawal', 'cancel'],
  ['bus', 'transport', 'transportation'],
  ['arch', 'architecture', 'barch'],
  ['begin', 'start', 'starts', 'commence', 'commencement'],
  ['contact', 'phone', 'email', 'call', 'office'],
  ['timing', 'timings', 'time', 'hours', 'open', 'opening'],
  ['creche', 'daycare', 'childcare'],
  ['placement', 'placements', 'package', 'job', 'jobs', 'recruit'],
]
const GROUP = new Map<string, string>()
SYNONYMS.forEach((g) => g.forEach((w) => GROUP.set(w, g[0])))

const stem = (w: string) => {
  const g = GROUP.get(w)
  if (g) return g
  const s = w.replace(/(ies)$/, 'y').replace(/(es|s)$/, '')
  return GROUP.get(s) ?? s
}
const terms = (s: string) => [...new Set(key(s).split(' ').filter((w) => w && !STOP.has(w)).map(stem))]

/** A table's own index: its caption, headers and row names, counted like a page's words. */
function tableIndex(t: PdfTable): { words: Record<string, number>; pairs: Set<string> } {
  const words: Record<string, number> = {}
  const pairs = new Set<string>()
  for (const text of [t.caption, t.headers.join(' '), ...t.rows]) {
    const ts = terms(text)
    ts.forEach((w, i) => {
      words[w] = (words[w] ?? 0) + 1
      if (i) pairs.add(`${ts[i - 1]} ${w}`)
    })
  }
  return { words, pairs }
}

/** The best places for a question: sections and tables ranked, or none when nothing matches well enough. */
export function whereIs(map: PdfMap, question: string, limit = 3): PdfHit[] {
  const q = terms(question)
  if (!q.length) return []
  const byTitle = new Map(map.sections.map((s) => [s.title, s]))
  const bare = (t: string) => t.replace(/^p\d+: /, '').replace(/^\d+(\.\d+)*\.?\s*/, '')
  type Doc = { hit: Omit<PdfHit, 'score'>; fields: [string[], number][]; words: Record<string, number>; pairs: Set<string>; depth: number }
  const docs: Doc[] = [
    ...map.sections.map((s) => ({
      hit: { kind: 'section' as const, title: s.title, page: s.page, endPage: s.endPage },
      fields: [
        // A brochure page's big lines are often slogans or captions: its title counts less than a real heading
        [terms(bare(s.title)), map.source === 'pages' ? 1.5 : 3],
        // A sub-section carries its parent's words a little below its own: it wins when it also matches by itself
        [terms(s.parent ? bare(byTitle.get(s.parent)?.title ?? s.parent) : ''), 2.5],
        [terms(s.about), 1],
        [s.keys.map(stem), 1.2],
      ] as [string[], number][],
      words: s.words,
      pairs: new Set(s.pairs),
      depth: s.level,
    })),
    ...map.tables.map((t) => ({
      hit: { kind: 'table' as const, title: t.caption, page: t.page, endPage: t.endPage },
      fields: [
        [terms(t.caption.replace(TABLE_CAPTION, '')), 3],
        [terms(t.headers.join(' ')), 1.5],
        [terms(t.section ?? ''), 1],
        [terms(t.rows.join(' ')), 1.5],
      ] as [string[], number][],
      ...tableIndex(t),
      depth: 9,
    })),
  ]
  const df = new Map<string, number>()
  for (const d of docs) new Set([...d.fields.flatMap(([t]) => t), ...Object.keys(d.words)]).forEach((t) => df.set(t, (df.get(t) ?? 0) + 1))
  // A word found nowhere in the file weighs most: a question about it is a question the file doesn't answer
  const idf = (t: string) => Math.log(1 + docs.length / (df.get(t) ?? 0.5))
  const total = q.reduce((n, t) => n + (t.length <= 2 && !df.has(t) ? 0 : idf(t)), 0)
  const scored = docs.map((d) => {
    let score = 0
    let covered = 0
    let titled = false
    for (const t of q) {
      // A short word the file never uses ("ac", a typo) says nothing either way
      if (t.length <= 2 && !df.has(t)) continue
      let best = 0
      for (const [field, w] of d.fields) if (field.includes(t)) best = Math.max(best, w)
      const tf = d.words[t] ?? 0
      // Words of the page: more mentions, more likely the page is about it (the library page says "library" 11 times)
      if (tf) best = Math.max(best, Math.min(2.4, 0.6 * (1 + Math.log(tf))))
      if (best >= 3) titled = true
      if (best) covered += idf(t)
      score += best * idf(t)
    }
    for (let i = 0; i + 1 < q.length; i++) if (d.pairs.has(`${q[i]} ${q[i + 1]}`)) score += 2 * Math.max(1, (idf(q[i]) + idf(q[i + 1])) / 2)
    return { ...d.hit, score: Math.round((score + (titled ? 0.5 : 0) + d.depth * 0.01) * 100) / 100, coverage: total ? covered / total : 0 }
  })
  // Enough of what makes the question specific must be there, not just its common words ("Jaipur" is on every page)
  const top = scored.filter((s) => s.score >= 2.2 && s.coverage >= 0.5).sort((a, b) => b.score - a.score)
  return top.slice(0, limit).map(({ coverage: _, ...hit }) => hit)
}

/** The text of pages `from`..`to` (running header and footer removed; table lines with ` | ` between columns), capped. */
export async function readPages(data: Uint8Array, from: number, to = from, maxChars = 6000): Promise<string> {
  const pdf = await open(data)
  const last = Math.min(pdf.numPages, Math.max(from, to))
  const pages: { lines: Line[]; height: number }[] = []
  for (let n = 1; n <= pdf.numPages; n++) {
    // Margins are found from the pages around, so a short read still drops the running header
    if (n < from - 2 || n > last + 2) continue
    pages.push(await linesOf(pdf, n))
  }
  const repeats = marginRepeats(pages)
  const out: string[] = []
  for (const p of pages) {
    const n = p.lines[0]?.page
    if (!n || n < from || n > last) continue
    out.push(`[page ${n}]`)
    for (const l of columnOrder(p.lines.filter((l) => !isMargin(l, p.height, repeats))))
      out.push(l.segments.length >= 3 ? l.segments.map((s) => s.text).join(' | ') : l.text)
  }
  await pdf.destroy()
  const text = out.join('\n')
  return text.length > maxChars ? text.slice(0, maxChars) + '\n[…cut]' : text
}
