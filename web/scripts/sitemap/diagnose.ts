// Why did a question fail? For each need: is the right page in the map, what do its sections say,
// where does it rank in search, did it reach the LLM's candidate list, and what did the LLM see.
// node --experimental-strip-types --no-warnings scripts/sitemap/diagnose.ts <site-id> "<question>" "<url regex>" ["<url regex>" ...]
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { search, describe, type Location } from '../../src/lib/sitemap/mapper/locate.ts'

const [site, question, ...patterns] = process.argv.slice(2)
const map = JSON.parse(readFileSync(join(import.meta.dirname, 'runs', 'cache', `${site}.json`), 'utf-8')) as { locations: Location[]; coverage: { fetched: number } }
const L = map.locations
console.log(`${site}: ${L.length} locations · Q: ${question}`)
for (const p of patterns) {
  const re = new RegExp(p, 'i')
  const right = L.filter((l) => re.test(l.url))
  console.log(`\n── want /${p}/ : ${right.length} locations on matching URLs (${new Set(right.map((l) => l.url)).size} pages; kinds ${[...new Set(right.map((l) => l.kind))].join(',')})`)
  for (const l of right.slice(0, 8)) console.log(`   ${l.id} ${l.kind}${l.inferred ? '(inf)' : ''} ${new URL(l.url).pathname} | nav ${l.navPath.join('>')} | head "${l.heading.slice(0, 50)}" | contains ${l.contains.join(',')} | summary: ${l.summary.slice(0, 140)}`)
  const all = search(L, question, 400)
  const rank = all.findIndex((h) => re.test(h.location.url))
  console.log(`   rank in search(question): ${rank < 0 ? 'not in top 400' : rank + 1}${rank >= 0 ? ` (score ${all[rank]!.score.toFixed(2)} vs top ${all[0]!.score.toFixed(2)}; why ${all[rank]!.why.join(',')})` : ''}`)
}
console.log('\n── top 8 for the question:')
for (const h of search(L, question, 8)) console.log(`   ${h.score.toFixed(2)} ${describe(h.location)} ${new URL(h.location.url).pathname} [${h.why.join(',')}] {${h.location.contains.join(',')}}`)
