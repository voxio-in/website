// The real JECRC University Prospectus 2026 (76 PDF pages: two-page spreads, 3–4 columns, design-tool bookmarks,
// merged-cell fee tables). Answer pages were found in the file's own text. The PDF isn't in the repo (16 MB):
//   JECRC_PDF="C:/Users/Lenovo/Downloads/Prospectus-2026_Final.pdf" node --experimental-strip-types --no-warnings --test scripts/pdfmap/jecrc.test.ts
import { existsSync, readFileSync } from 'node:fs'
import { before, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { mapPdf, readPages, whereIs, type PdfMap } from '../../src/server/pdf/pdfmap.server.ts'

const FILE = process.env.JECRC_PDF ?? 'C:/Users/Lenovo/Downloads/Prospectus-2026_Final.pdf'
const skip = !existsSync(FILE) && 'the prospectus PDF is not on this machine (set JECRC_PDF)'
let map: PdfMap
let data: Uint8Array

/** [question, the page(s) that answer it]; [] = the prospectus doesn't cover it. */
const QUESTIONS: [string, number[]][] = [
  // fees
  ['What is the hostel fee for an AC room?', [69]],
  ['How much is the bus fee?', [69]],
  ['Green Meadows hostel fees', [69]],
  ['What is the application fee?', [71]],
  ['B.Tech CSE fees per year', [65]],
  ['BCA fees', [66]],
  ['fees for nursing and physiotherapy', [67]],
  ['When is the second installment of the fee due?', [72, 69]],
  // 74 is the Withdrawal Policy / Refund Rules page itself
  ['Will I get a refund if I withdraw my admission?', [71, 72, 74]],
  // admissions
  ['How is the B.Tech merit list made, is JEE Main needed?', [71]],
  // 63's programme table lists CAT / MAT / XAT for MBA
  ['Is CAT or MAT score required for MBA admission?', [71, 63]],
  ['scholarship on 10+2 percentage', [64]],
  ['anti ragging affidavit', [72]],
  // campus life
  ['Is there a creche or day care for children?', [39]],
  ['Do you have NCC and NSS?', [40]],
  ['library facilities', [37]],
  ['food court on campus', [37]],
  ['IAESTE student exchange program', [21]],
  ['When was the convocation?', [11, 12]],
  ['Which companies come for placements?', [15, 16]],
  ['incubation centre for startups', [17, 18]],
  ['hotel management course', [51]],
  ['hackathon', [28, 29]],
  // Known miss: page 3 never says "message" (it opens "Dear Students"); 11 (convocation) names the Chairperson
  ['message from the chairperson', [3]],
  // hinglish
  ['hostel ki fees kitni hai', [69]],
  ['bus ki fees kya hai', [69]],
  // not in the prospectus
  ['What is the weather in Jaipur today?', []],
  ['Is there a swimming pool?', []],
  ['Do you have a gym?', []],
  ['Is parking available for students?', []],
  // the prospectus does cover it (an interest-free fee loan with MS Fincap, page 75)
  ['Can I get an education loan?', [75]],
]

describe('JECRC Prospectus 2026', { skip }, () => {
  before(async () => {
    data = new Uint8Array(readFileSync(FILE))
    map = await mapPdf(data)
  })

  it('maps the whole file in time, and ignores the design tool\'s bookmarks', () => {
    assert.equal(map.pages, 76)
    assert.notEqual(map.source, 'outline')
    assert.ok(!map.sections.some((s) => /^Page \d+$|\.cdr$/.test(s.title)))
    assert.ok(map.ms < 15_000, `${map.ms} ms`)
  })

  it('reads a spread column by column, not across both pages', async () => {
    const text = await readPages(data, 71)
    // In the file, the right-hand page's admission paragraph runs on in its own column
    assert.match(text, /Applications for admission shall be submitted online at the University website, www\.jecrcuniversity\.edu\.in, for which an\napplication fee of Rs\. 1000\/-/)
  })

  const results: { q: string; want: number[]; got: number[]; ok: boolean; top3: boolean }[] = []
  for (const [q, want] of QUESTIONS)
    it(`"${q}" -> ${want.length ? `page ${want.join(' or ')}` : 'not covered'}`, () => {
      const hits = whereIs(map, q)
      const got = hits.map((h) => h.page)
      const ok = want.length ? want.includes(got[0]) : got.length === 0
      const top3 = want.length ? got.some((p) => want.includes(p)) : ok
      results.push({ q, want, got, ok, top3 })
      assert.ok(ok, `got ${hits.map((h) => `p${h.page} (${h.score})`).join(', ') || 'none'}`)
    })

  it('summary', () => {
    const first = results.filter((r) => r.ok).length
    const three = results.filter((r) => r.top3).length
    console.log(`\nJECRC: right page first ${first}/${results.length}, in the top 3 ${three}/${results.length}`)
  })
})
