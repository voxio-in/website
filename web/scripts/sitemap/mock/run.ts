// Map one mock site and print the result: node --experimental-strip-types scripts/sitemap/mock/run.ts clinic ["query" ...]
import { mapSite } from '../../../src/lib/sitemap/mapper/map.ts'
import { describe, search } from '../../../src/lib/sitemap/mapper/locate.ts'
import * as sites from './sites.ts'

const [name = 'clinic', ...queries] = process.argv.slice(2)
const site = (sites as Record<string, unknown>)[name] as sites.Site
const map = await mapSite(site.origin, { fetch: sites.mockFetch(sites.ALL), deadlineMs: 20_000 })
console.log(JSON.stringify(map.coverage, null, 1))
console.log('templates', map.templates.map((t) => `${t.id} ${t.key} ${t.pageType} members=${t.members.length} sampled=${t.sampled.length}`))
console.log('menus', JSON.stringify(map.menus.map((m) => ({ r: m.region, pages: m.pages, nodes: m.nodes.map((n) => n.label + (n.children.length ? `[${n.children.map((c) => c.label + (c.children.length ? `[${c.children.map((x) => x.label).join(',')}]` : '')).join(',')}]` : '')) }))))
for (const p of map.pages) console.log(p.outcome.padEnd(10), (p.pageType ?? '').padEnd(10), (p.template ?? '').padEnd(4), new URL(p.url).pathname + new URL(p.url).search, '|', (p.navPath ?? []).join(' > '))
for (const l of map.locations.filter((l) => l.kind === 'section')) console.log(' ', l.id, new URL(l.url).pathname, '|', l.headingPath.join(' > '), '#', l.heading, l.state.length ? 'STATE ' + JSON.stringify(l.state) : '', l.contains.join(','), l.everyPage ? 'EVERY' : '')
for (const q of queries) {
  console.log('\nQ:', q)
  for (const h of search(map.locations, q, 3)) console.log('  ', h.score.toFixed(1), h.location.kind, h.location.url, '→', describe(h.location))
}
