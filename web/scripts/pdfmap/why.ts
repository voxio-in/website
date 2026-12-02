// Why a page ranks where it does: the question's terms and how each candidate page holds them.
//   npx tsx scripts/pdfmap/why.ts file.pdf "question" page [page ...]
import { readFileSync } from 'node:fs'
import { mapPdf } from '../../src/server/pdf/pdfmap.server'
const [file, question, ...pages] = process.argv.slice(2)
const map = await mapPdf(new Uint8Array(readFileSync(file)))
const words = question.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').split(' ')
for (const p of pages.map(Number)) {
  const s = map.sections.find((x) => x.page === p)
  if (!s) continue
  console.log(`p${p} "${s.title.slice(0, 60)}" pairs ${s.pairs.length}`)
  for (const w of Object.keys(s.words).filter((k) => words.some((q) => k.startsWith(q.slice(0, 4))))) console.log(`   ${w}: ${s.words[w]}`)
  console.log('   pairs:', s.pairs.filter((x) => words.some((q) => x.includes(q.slice(0, 4)))).slice(0, 12).join(' / '))
}
