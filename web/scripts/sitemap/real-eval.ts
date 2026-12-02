// Real-site evaluation: map each site (headless rendering where needed), add LLM section phrases, then
// answer "where is X?" twice: keyword search alone, and keyword candidates + LLM pick. Measures time,
// pages, coverage and the LLM's tokens and cost.
// node --env-file=.env --experimental-strip-types --no-warnings scripts/sitemap/real-eval.ts [site-id ...]
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { mapSite } from '../../src/lib/sitemap/mapper/map.ts'
import { describe, search } from '../../src/lib/sitemap/mapper/locate.ts'
import { describeSections, openRouter, pickLocation, type Usage } from '../../src/lib/sitemap/mapper/llm.ts'
import { playwrightRenderer } from '../../src/lib/sitemap/mapper/render.ts'

const SITES: { id: string; kind: string; url: string; questions: string[] }[] = [
  { id: 'gov', kind: 'Indian district site (Rajasthan)', url: 'https://jaipur.rajasthan.gov.in', questions: ['district collector contact number', 'tenders', 'RTI information', 'how to get a caste certificate', 'tourist places in Jaipur'] },
  { id: 'uni', kind: 'Indian private university', url: 'https://jaipur.manipal.edu', questions: ['B.Tech fee structure', 'hostel facilities', 'admission process', 'scholarships', 'contact number for admissions'] },
  { id: 'hospital', kind: 'Hospital (Jaipur)', url: 'https://www.sdmh.in', questions: ['book an appointment', 'find a cardiologist', 'health check-up packages', 'emergency contact number', 'visiting hours'] },
  { id: 'shop', kind: 'Shopify D2C store', url: 'https://www.bombayshavingcompany.com', questions: ['return policy', 'track my order', 'beard trimmer', 'customer care contact', 'shipping charges'] },
  { id: 'docs', kind: 'Docs site (MkDocs)', url: 'https://fastapi.tiangolo.com', questions: ['how to enable CORS', 'background tasks', 'deploy with Docker', 'dependency injection', 'upload a file'] },
  { id: 'saas', kind: 'SaaS (Next.js)', url: 'https://cal.com', questions: ['pricing plans', 'enterprise plan', 'help center', 'privacy policy', 'integrations with Zoom'] },
  { id: 'bank', kind: 'Bank', url: 'https://www.aubank.in', questions: ['savings account interest rate', 'fixed deposit rates', 'customer care number', 'find a branch', 'apply for a credit card'] },
  { id: 'wiki', kind: 'Wiki (MediaWiki)', url: 'https://wiki.archlinux.org', questions: ['installation guide', 'pacman package manager', 'network configuration', 'code of conduct'] },
]

const only = process.argv.slice(2)
const llm = openRouter()
if (!llm) throw new Error('OPENROUTER_API_KEY is not set (run with --env-file=.env)')
const render = await playwrightRenderer()
const out = join(import.meta.dirname, 'runs', `real-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`)
mkdirSync(out, { recursive: true })
const delta = (a: Usage, b: Usage) => ({ calls: a.calls - b.calls, input: a.input - b.input, output: a.output - b.output, usd: a.usd - b.usd })
const report: unknown[] = []

for (const site of SITES.filter((s) => !only.length || only.includes(s.id))) {
  console.log(`\n━━ ${site.id}: ${site.kind} — ${site.url}`)
  const t0 = Date.now()
  const map = await mapSite(site.url, { maxPages: 80, deadlineMs: 150_000, concurrency: 6, renderBudget: 10, render: render ?? undefined })
  const mapMs = Date.now() - t0
  const c = map.coverage
  console.log(`  map: ${c.fetched} fetched, ${c.rendered} rendered, ${(mapMs / 1000).toFixed(1)} s · access ${c.access} · robots ${c.robots} · ${c.discovered.total} URLs (${c.discovered.sitemap} from sitemaps) · ${JSON.stringify(c.outcomes)}`)
  console.log(`  structure: ${map.templates.length} templates (${c.templatePages} pages), ${c.singletons} unique pages, ${c.sections} sections (${c.revealedSections} behind a click), ${c.documents} documents, ${c.offsite} off-site · menus ${map.menus.length}`)
  if (c.notes.length) console.log(`  notes: ${c.notes.slice(0, 4).join(' | ')}`)
  const before = { ...llm.usage }
  const t1 = Date.now()
  const described = await describeSections(map.locations, llm, 20)
  const labelUse = delta(llm.usage, before)
  console.log(`  LLM section phrases: ${described} sections, ${labelUse.calls} calls, ${labelUse.input}+${labelUse.output} tokens, $${labelUse.usd.toFixed(5)}, ${((Date.now() - t1) / 1000).toFixed(1)} s`)
  const answers = []
  for (const q of site.questions) {
    const kw = search(map.locations, q, 1)[0]?.location
    const b = { ...llm.usage }
    const t = Date.now()
    const pick = await pickLocation(map.locations, q, llm)
    const u = delta(llm.usage, b)
    console.log(`  Q: ${q}`)
    console.log(`     keyword: ${kw ? `${describe(kw)}  ${kw.url}` : '—'}`)
    console.log(`     LLM:     ${pick.location ? `${describe(pick.location)}  ${pick.location.url}` : 'not on the map'}  (${Date.now() - t} ms, $${u.usd.toFixed(5)})`)
    answers.push({ q, keyword: kw && { url: kw.url, place: describe(kw) }, llm: pick.location && { url: pick.location.url, place: describe(pick.location) }, reason: pick.reason, ms: Date.now() - t, usage: u })
  }
  const total = delta(llm.usage, before)
  console.log(`  LLM total for site: ${total.calls} calls, ${total.input}+${total.output} tokens, $${total.usd.toFixed(5)}`)
  report.push({ site, mapMs, coverage: c, templates: map.templates.map((t) => ({ key: t.key, type: t.pageType, members: t.members.length, sampled: t.sampled.length })), llm: { label: labelUse, total }, answers })
  writeFileSync(join(out, `${site.id}-locations.json`), JSON.stringify(map.locations, null, 1))
}
await render?.close()
writeFileSync(join(out, 'report.json'), JSON.stringify({ model: llm.model, usage: llm.usage, sites: report }, null, 1))
console.log(`\nLLM overall (${llm.model}): ${llm.usage.calls} calls, ${llm.usage.input} input + ${llm.usage.output} output tokens, $${llm.usage.usd.toFixed(4)}, ${(llm.usage.ms / 1000).toFixed(1)} s of model time`)
console.log(`report: ${out}`)
