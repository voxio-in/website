// PDF mapper (docs/PDF_MAP_PLAN.md) on hard fixtures. Regenerate them with: python scripts/pdfmap/make_fixtures.py
// node --experimental-strip-types --no-warnings --test scripts/pdfmap/pdfmap.test.ts
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { before, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { mapPdf, readPages, whereIs, type PdfMap } from '../../src/server/pdf/pdfmap.server.ts'

// The few matchers these tests use, on node:assert
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const expect = (v: any) => ({
  toBe: (w: unknown) => assert.equal(v, w),
  toEqual: (w: unknown) => assert.deepEqual(v, w),
  toContain: (w: unknown) => assert.ok(v.includes(w), `${JSON.stringify(v).slice(0, 300)} should contain ${String(w)}`),
  toHaveLength: (n: number) => assert.equal(v.length, n),
  toBeGreaterThan: (n: number) => assert.ok(v > n, `${v} > ${n}`),
  toBeGreaterThanOrEqual: (n: number) => assert.ok(v >= n, `${v} >= ${n}`),
  toBeLessThan: (n: number) => assert.ok(v < n, `${v} < ${n}`),
  toBeLessThanOrEqual: (n: number) => assert.ok(v <= n, `${v} <= ${n}`),
  toMatch: (r: RegExp) => assert.match(v, r),
  toBeNull: () => assert.equal(v, null),
  not: {
    toContain: (w: unknown) => assert.ok(!v.includes(w), `should not contain ${String(w)}`),
    toMatch: (r: RegExp) => assert.doesNotMatch(v, r),
  },
})

const DIR = join(import.meta.dirname, 'fixtures')
const bytes = (f: string) => new Uint8Array(readFileSync(join(DIR, f)))
const expected = JSON.parse(readFileSync(join(DIR, 'expected.json'), 'utf8'))
const maps: Record<string, PdfMap> = {}
const top = (f: string, q: string) => whereIs(maps[f], q)[0]?.title ?? null

before(async () => {
  for (const f of ['prospectus.pdf', 'no-outline.pdf', 'toc-offset.pdf', 'two-column.pdf', 'scanned.pdf', 'notice.pdf', 'big.pdf']) maps[f] = await mapPdf(bytes(f))
})

describe('structure', () => {
  it('prospectus: from the outline, nested, with page ranges', () => {
    const m = maps['prospectus.pdf']
    expect(m.source).toBe('outline')
    expect(m.pages).toBe(expected['prospectus.pdf'].pages)
    for (const s of expected['prospectus.pdf'].sections) expect(m.sections.map((x) => x.title)).toContain(s)
    const sub = m.sections.find((s) => s.title === '3.2 Postgraduate Programmes')!
    expect(sub.level).toBe(2)
    expect(sub.parent).toBe('3. Eligibility Criteria')
    for (const s of m.sections) expect(s.endPage).toBeGreaterThanOrEqual(s.page)
  })

  it('prospectus: the fee table across two pages is ONE table, with all 36 programmes and its columns', () => {
    const fees = maps['prospectus.pdf'].tables.filter((t) => t.caption.startsWith('Table 4.1'))
    expect(fees).toHaveLength(1)
    expect(fees[0].endPage).toBeGreaterThan(fees[0].page)
    expect(fees[0].rows).toHaveLength(36)
    expect(fees[0].headers).toEqual(['Programme', 'Duration', 'Tuition (per year)', 'Caution money'])
    expect(maps['prospectus.pdf'].tables).toHaveLength(2)
  })

  it('the running header and footer never become sections or table rows', () => {
    for (const m of Object.values(maps)) {
      for (const s of m.sections) expect(s.title).not.toMatch(/Prospectus 2027$|^Page \d+$|Campus Newsletter$/)
      for (const t of m.tables) for (const r of t.rows) expect(r).not.toMatch(/Prospectus|^Page \d+/)
    }
  })

  it('no outline: headings by type size', () => {
    const m = maps['no-outline.pdf']
    expect(m.source).toBe('headings')
    expect(m.sections.map((s) => s.title)).toEqual(expected['no-outline.pdf'].sections)
  })

  it('contents page: printed page numbers are corrected to where each title really is', () => {
    const m = maps['toc-offset.pdf']
    expect(m.source).toBe('toc')
    for (const [title, page] of Object.entries(expected['toc-offset.pdf'].targets as Record<string, number>))
      expect(m.sections.find((s) => s.title === title)?.page).toBe(page)
  })

  it('two columns: each column heading is its own section', () => {
    expect(maps['two-column.pdf'].sections.map((s) => s.title).sort()).toEqual([...expected['two-column.pdf'].sections].sort())
  })

  it('scanned pages are reported as having no text, and nothing is invented for them', () => {
    const m = maps['scanned.pdf']
    expect(m.noText).toEqual([1, 2])
    expect(m.sections).toHaveLength(0)
    expect(whereIs(m, 'cut off marks for btech cse')).toEqual([])
  })

  it('a one-page notice maps to itself', () => {
    expect(maps['notice.pdf'].pages).toBe(1)
    expect(top('notice.pdf', 'is the university closed on gandhi jayanti')).toBe('Holiday Notice')
  })

  it('a big catalogue maps within the time budget', () => {
    const m = maps['big.pdf']
    expect(m.pages).toBeGreaterThanOrEqual(expected['big.pdf'].pages_min)
    expect(m.sections.length).toBeGreaterThanOrEqual(expected['big.pdf'].sections_min)
    expect(m.ms).toBeLessThan(expected['big.pdf'].map_ms_max)
  })
})

describe('whereIs: the fixture questions', () => {
  for (const [file, spec] of Object.entries(expected) as [string, { queries?: { q: string; top: string | null }[] }][])
    for (const q of spec.queries ?? [])
      it(`${file}: "${q.q}"`, () => {
        const got = top(file, q.q)
        if (q.top === null) expect(got).toBeNull()
        else expect(got ?? '').toMatch(new RegExp(`^${q.top.replace(/[.()+]/g, '\\$&')}`))
      })
})

describe('whereIs: harder questions', () => {
  const cases: [string, string | null][] = [
    ['fees for MSc Data Science', 'Table 4.1'],
    ['BTech CSE AI ML kitni fees hai', 'Table 4.1'],
    ['when do classes start', 'Table 5.2'],
    ['contact number of the admission office', '9. Contact'],
    ['what CGPA do I need to keep my scholarship', '7. Scholarships'],
    ['accommodation charges for AC room', '6. Hostel and Accommodation'],
    ['NATA score for architecture', '3.1 Undergraduate Programmes'],
    ['caution money', 'Table 4.1'],
    ['what is the weather in Jaipur', null],
    ['tell me about cricket ground', null],
  ]
  for (const [q, want] of cases)
    it(`"${q}"`, () => {
      const got = top('prospectus.pdf', q)
      if (want === null) expect(got).toBeNull()
      else expect(got ?? '').toMatch(new RegExp(`^${want.replace(/[.()+]/g, '\\$&')}`))
    })
})

describe('readPages: only the pages asked, the way a person reads them', () => {
  it('the fee table: rows kept as columns, header and footer gone', async () => {
    const t = maps['prospectus.pdf'].tables[0]
    const text = await readPages(bytes('prospectus.pdf'), t.page, t.endPage)
    expect(text).toContain(`[page ${t.page}]`)
    expect(text).toMatch(/B\.Tech CSE \(AI & ML\) \| 4 years \| Rs [\d,]+ \| Rs 10,000/)
    expect(text).toContain('MSc Data Science')
    expect(text).not.toContain('Prospectus 2027')
  })

  it('two columns are read column by column, not across', async () => {
    const text = await readPages(bytes('two-column.pdf'), 1)
    const hack = text.indexOf('ByteForge')
    const sports = text.indexOf('Sports Meet')
    expect(hack).toBeGreaterThan(-1)
    expect(sports).toBeGreaterThan(hack)
    expect(text).not.toMatch(/ByteForge[^\n]*sports meet/i)
  })

  it('is capped for a long range', async () => {
    const text = await readPages(bytes('big.pdf'), 1, 40, 6000)
    expect(text.length).toBeLessThanOrEqual(6000 + 10)
    expect(text.endsWith('[…cut]')).toBe(true)
  })
})
