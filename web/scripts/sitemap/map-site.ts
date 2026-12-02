// Map a real site (no DB, no LLM) and ask it questions:
// node --experimental-strip-types --no-warnings scripts/sitemap/map-site.ts <url> [--render] [--max=150] [--seed=url] ["question" ...]
import { mapSite } from '../../src/lib/sitemap/mapper/map.ts'
import { describe, search } from '../../src/lib/sitemap/mapper/locate.ts'
import { playwrightRenderer } from '../../src/lib/sitemap/mapper/render.ts'

const args = process.argv.slice(2)
const url = args.find((a) => /^https?:/.test(a))!
const flag = (k: string) => args.find((a) => a.startsWith(`--${k}=`))?.split('=').slice(1).join('=')
const render = args.includes('--render') ? await playwrightRenderer() : undefined
const map = await mapSite(url, { maxPages: Number(flag('max') ?? 150), render: render ?? undefined, seeds: args.filter((a) => a.startsWith('--seed=')).map((a) => a.slice(7)), log: console.log })
await render?.close()
const { coverage: c } = map
console.log(`\n${c.fetched} fetched (${c.rendered} rendered) in ${(c.elapsedMs / 1000).toFixed(1)} s · access ${c.access} · robots ${c.robots} · ${c.discovered.total} URLs known (${c.discovered.sitemap} sitemap)`)
console.log(`outcomes ${JSON.stringify(c.outcomes)} · skipped ${JSON.stringify(c.skipped)}`)
console.log(`${map.templates.length} templates (${c.templatePages} pages), ${c.singletons} unique pages, ${c.sections} sections (${c.revealedSections} behind a click), ${c.documents} documents, ${c.offsite} off-site`)
for (const t of map.templates) console.log(`  ${t.id} ${t.key} → ${t.pageType}, ${t.members.length} pages, ${t.sampled.length} sampled`)
if (c.notes.length) console.log('notes:', c.notes.join(' | '))
for (const q of args.filter((a) => !a.startsWith('--') && a !== url)) {
  console.log(`\nQ: ${q}`)
  for (const h of search(map.locations, q, 3)) console.log(`  ${h.score.toFixed(1)}  ${describe(h.location)}  ${h.location.url}`)
}
