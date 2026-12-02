// Prints what the PDF mapper finds in each fixture (or the PDFs given), and where each expected question lands.
//   npx tsx scripts/pdfmap/inspect.ts [file.pdf ...]
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { mapPdf, whereIs } from '../../src/server/pdf/pdfmap.server'

const DIR = join(import.meta.dirname, 'fixtures')
const files = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(DIR).filter((f) => f.endsWith('.pdf')).map((f) => join(DIR, f))
const expected = JSON.parse(readFileSync(join(DIR, 'expected.json'), 'utf8')) as Record<string, { queries?: { q: string; top: string | null }[] }>

for (const file of files) {
  const map = await mapPdf(new Uint8Array(readFileSync(file)))
  const name = file.split(/[\\/]/).pop()!
  console.log(`\n=== ${name}: ${map.pages} pages, ${map.source}, ${map.sections.length} sections, ${map.tables.length} tables, no text ${JSON.stringify(map.noText)}, ${map.ms} ms`)
  console.log(`title: ${map.title}`)
  for (const s of map.sections.slice(0, 25)) console.log(`  ${'  '.repeat(s.level - 1)}${s.title}  [p${s.page}-${s.endPage}]  ${s.about.slice(0, 60)}`)
  for (const t of map.tables) console.log(`  TABLE ${t.caption} [p${t.page}-${t.endPage}] cols=${t.headers.join(' / ')} rows=${t.rows.length} (${t.rows.slice(0, 3).join(', ')}…)`)
  for (const q of expected[name]?.queries ?? []) {
    const hits = whereIs(map, q.q)
    const got = hits[0]?.title ?? null
    const ok = q.top === null ? got === null : !!got?.startsWith(q.top)
    console.log(`  ${ok ? 'OK  ' : 'MISS'} "${q.q}" -> ${hits.map((h) => `${h.title} (${h.score})`).join(' | ') || 'none'}${ok ? '' : `   expected ${q.top}`}`)
  }
}
