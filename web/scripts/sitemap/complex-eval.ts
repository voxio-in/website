// Complex-question evaluation on real sites (question types: research_notes/Visitor question types/notes.md).
// Each question lists its needs as URL patterns that count as a right place; 'none' = not on the site
// (any place given is a made-up location); 'vague' = a clarifying question or a hub page is right.
// Compares: keyword top-1, keyword top-3, LLM single pick, LLM split-into-needs. Measures LLM cost.
// node --env-file=.env --experimental-strip-types --no-warnings scripts/sitemap/complex-eval.ts [site-id ...]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { mapSite } from '../../src/lib/sitemap/mapper/map.ts'
import { describe, search } from '../../src/lib/sitemap/mapper/locate.ts'
import { answerQuestion, describeSections, openRouter, pickLocation, type Usage } from '../../src/lib/sitemap/mapper/llm.ts'
import { playwrightRenderer } from '../../src/lib/sitemap/mapper/render.ts'
import { httpFetchHtml } from '../../src/lib/sitemap/mapper/ondemand.ts'
// --no-read: answer from the map only (no fetch on demand).
const fetchHtml = process.argv.includes('--no-read') ? undefined : httpFetchHtml()

type Q = { type: string; q: string; needs: RegExp[] | 'none'; vague?: RegExp }
const SITES: { id: string; url: string; qs: Q[] }[] = [
  { id: 'uni', url: 'https://jaipur.manipal.edu', qs: [
    { type: 'multi-part', q: 'What is the B.Tech fee and is there a hostel on campus?', needs: [/fee-structure|b-tech-(?!fashion)[^/]*\.php/i, /hostel/i] },
    { type: 'eligibility', q: 'Can I get B.Tech admission with 60 percent in 12th?', needs: [/eligib/i] },
    { type: 'procedural', q: 'How do I pay my semester fee online?', needs: [/pay-fee-online/i] },
    { type: 'comparison', q: 'Compare the fees of B.Tech computer science and B.Tech civil', needs: [/fee-structure|computer|cse/i, /fee-structure|civil/i] },
    { type: 'hinglish', q: 'hostel ki fees kitni hai aur admission ke liye apply kaise karein', needs: [/hostel|fee-structure/i, /admission/i] },
    { type: 'temporal', q: 'When does the orientation programme for new students start?', needs: [/orientation/i] },
    { type: 'conditional', q: 'If I withdraw after taking admission, will I get my fee back?', needs: [/refund/i] },
    { type: 'multi-hop', q: 'Whom should I contact about scholarships during admission?', needs: [/admission-contact|contact-university|scholarship/i] },
    { type: 'not-on-site', q: 'Does the university offer a commercial pilot licence course?', needs: 'none' },
    { type: 'vague', q: 'fees', needs: [/fee/i], vague: /fee/i },
  ] },
  { id: 'hospital', url: 'https://www.sdmh.in', qs: [
    { type: 'multi-part', q: 'Do you have a neurology department, and how do I book an appointment?', needs: [/centre-of-excellence\//, /sdmh\.in\/?$|appointment|contact/i] },
    { type: 'temporal', q: 'What are the visiting hours for patients?', needs: [/patient-care/i] },
    { type: 'hinglish', q: 'bachon ke doctor kaun se department mein hain', needs: [/centre-of-excellence\//] },
    { type: 'eligibility', q: 'Is there a free clinic for poor patients?', needs: [/free-clinic/i] },
    { type: 'multi-part', q: 'Tell me about thalassemia treatment and how I can donate to support it', needs: [/thalassemia/i, /thalassemia|support-a-cause|donat/i] },
    { type: 'navigational', q: 'nursing college admissions', needs: [/nursing-college/i] },
    { type: 'not-on-site', q: 'Can I order medicines online with home delivery?', needs: 'none' },
    { type: 'informational', q: 'emergency phone number', needs: [/sdmh\.in\/?$|contact/i] },
  ] },
  { id: 'gov', url: 'https://jaipur.rajasthan.gov.in', qs: [
    { type: 'multi-part', q: 'Who is the district collector and what is the office phone number?', needs: [/contact-directory/i, /contact-directory/i] },
    { type: 'hinglish', q: 'jaipur mein ghumne ki jagah kaun si hain', needs: [/12184|tourist/i] },
    { type: 'navigational', q: 'Aadhaar enrolment centre list', needs: [/contact-directory\/13887|aadhar/i] },
    { type: 'multi-part', q: 'List of tehsils and panchayat samitis in the district', needs: [/12247|tehsil/i, /12250|panchayat/i] },
    { type: 'not-on-site', q: 'How do I apply for a caste certificate?', needs: 'none' },
    { type: 'comparison', q: 'district population and total area', needs: [/12186|population/i, /12178|area/i] },
    { type: 'temporal', q: 'fairs and festivals of Jaipur', needs: [/36706|fair/i] },
    { type: 'navigational', q: 'current tenders', needs: [/tender/i] },
  ] },
  { id: 'shop', url: 'https://www.bombayshavingcompany.com', qs: [
    { type: 'multi-part', q: 'How much is the beard trimmer and does it come with a warranty?', needs: [/trimmer/i, /trimmer|customer-support|warranty/i] },
    { type: 'procedural', q: 'How do I return a product and when will I get my refund?', needs: [/cancellations|return/i, /cancellations|return|customer-support|refund/i] },
    { type: 'navigational', q: 'track my order', needs: [/cancellations|customer-support|track/i] },
    { type: 'eligibility', q: 'Is cash on delivery available?', needs: [/customer-support|cancellations|shipping/i] },
    { type: 'hinglish', q: 'razor kitne ka hai', needs: [/razor/i] },
    { type: 'informational', q: 'customer care number', needs: [/contact|customer-support/i] },
    { type: 'not-on-site', q: 'Do you have a physical store in Jaipur?', needs: 'none' },
    { type: 'multi-part', q: 'What are the shipping charges and how long does delivery take?', needs: [/cancellations|shipping/i, /shipping|cancellations|customer-support/i] },
  ] },
  { id: 'bank', url: 'https://www.aubank.in', qs: [
    { type: 'multi-part', q: 'What are FD rates for senior citizens and how do I open an FD?', needs: [/fixed-deposit-interest/i, /term-deposit|apply-now|fixed-deposit/i] },
    { type: 'comparison', q: 'Compare savings account interest with fixed deposit interest', needs: [/savings-account-interest/i, /fixed-deposit-interest/i] },
    { type: 'procedural', q: 'I lost my debit card, how do I block it?', needs: [/debit-card|contact-us/i] },
    { type: 'multi-part', q: 'Home loan interest rate and documents required', needs: [/home-loan|interest-rates/i, /home-loan|au-forms/i] },
    { type: 'hinglish', q: 'credit card ke liye apply kaise kare', needs: [/credit-card|cconboarding|apply-now/i] },
    { type: 'procedural', q: 'I want to raise a complaint', needs: [/raise-complaint|contact-us/i] },
    { type: 'informational', q: 'service charges for a cheque book', needs: [/service-fee|charges/i] },
    { type: 'not-on-site', q: 'Can I open a crypto trading account?', needs: 'none' },
  ] },
  { id: 'saas', url: 'https://cal.com', qs: [
    { type: 'multi-part', q: 'What does the Teams plan cost and is there a free trial?', needs: [/pricing/i, /pricing|faq/i] },
    { type: 'multi-part', q: 'Does it integrate with Google Calendar and Zoom?', needs: [/integrat|apps|help/i, /integrat|apps|help/i] },
    { type: 'procedural', q: 'How do I embed my booking page on my website?', needs: [/embed/i] },
    { type: 'transactional', q: 'I want to talk to sales about enterprise', needs: [/talk-to-sales|pricing|contact|enterprise/i] },
    { type: 'informational', q: 'privacy policy and data protection', needs: [/privacy|security|gdpr/i] },
    { type: 'navigational', q: 'job openings', needs: [/jobs|careers/i] },
    { type: 'not-on-site', q: 'Do you sell office furniture?', needs: 'none' },
    { type: 'vague', q: 'help', needs: [/help|support|contact/i], vague: /help|support/i },
  ] },
  { id: 'docs', url: 'https://fastapi.tiangolo.com', qs: [
    { type: 'multi-part', q: 'How do I add CORS and OAuth2 authentication?', needs: [/cors/i, /security|oauth/i] },
    { type: 'multi-part', q: 'Run my app in Docker behind a reverse proxy', needs: [/docker/i, /proxy|docker/i] },
    { type: 'procedural', q: 'upload multiple files together with form fields', needs: [/request-files|forms-and-files/i] },
    { type: 'navigational', q: 'testing my app', needs: [/testing/i] },
    { type: 'not-on-site', q: 'How do I set up the Django admin panel?', needs: 'none' },
  ] },
]

const useCache = process.argv.includes('--cached')
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'))
// --failed=<report.json>: run only the questions the split method got wrong in that report.
const failedFrom = process.argv.find((a) => a.startsWith('--failed='))?.slice(9)
const failed = failedFrom ? new Set((JSON.parse(readFileSync(failedFrom, 'utf-8')).rows as { site: string; q: string; grade: { split: boolean } }[]).filter((r) => !r.grade.split).map((r) => `${r.site}|${r.q}`)) : null
if (failed) for (const s of SITES) s.qs = s.qs.filter((q) => failed.has(`${s.id}|${q.q}`))
const llm = openRouter()
if (!llm) throw new Error('OPENROUTER_API_KEY is not set (run with --env-file=.env)')
const render = useCache ? null : await playwrightRenderer()
const out = join(import.meta.dirname, 'runs', `complex-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`)
mkdirSync(out, { recursive: true })
const sub = (a: Usage, b: Usage) => ({ calls: a.calls - b.calls, input: a.input - b.input, output: a.output - b.output, usd: a.usd - b.usd })

/** Needs covered by a set of URLs (each expected need matched by at least one URL), and made-up places. */
function grade(q: Q, urls: string[], clarified = false, exactUrls = urls) {
  // Not on the site: pointing to the closest place (Contact) is fine; claiming it is there is made up.
  if (q.needs === 'none') return { covered: exactUrls.length ? 0 : 1, total: 1, full: !exactUrls.length, madeUp: exactUrls.length > 0 }
  if (q.vague && clarified) return { covered: q.needs.length, total: q.needs.length, full: true, madeUp: false }
  const covered = q.needs.filter((re) => urls.some((u) => re.test(u))).length
  return { covered, total: q.needs.length, full: covered === q.needs.length, madeUp: false }
}

const rows: Record<string, unknown>[] = []
const tally = new Map<string, { n: number; kw1: number; kw3: number; one: number; split: number; madeKw: number; madeOne: number; madeSplit: number }>()
const add = (k: string, r: { kw1: boolean; kw3: boolean; one: boolean; split: boolean; madeKw: boolean; madeOne: boolean; madeSplit: boolean }) => {
  const t = tally.get(k) ?? { n: 0, kw1: 0, kw3: 0, one: 0, split: 0, madeKw: 0, madeOne: 0, madeSplit: 0 }
  t.n++
  t.kw1 += +r.kw1; t.kw3 += +r.kw3; t.one += +r.one; t.split += +r.split; t.madeKw += +r.madeKw; t.madeOne += +r.madeOne; t.madeSplit += +r.madeSplit
  tally.set(k, t)
}
const siteCost: Record<string, unknown> = {}

for (const site of SITES.filter((s) => (!only.length || only.includes(s.id)) && s.qs.length)) {
  console.log(`\n━━ ${site.id} — ${site.url}`)
  // --cached reuses the last map of this site (to compare answering methods without re-crawling).
  const cacheFile = join(import.meta.dirname, 'runs', 'cache', `${site.id}.json`)
  const map = useCache && existsSync(cacheFile)
    ? (JSON.parse(readFileSync(cacheFile, 'utf-8')) as Awaited<ReturnType<typeof mapSite>>)
    : await mapSite(site.url, { maxPages: 80, deadlineMs: 150_000, concurrency: 6, renderBudget: 10, render: render ?? undefined })
  mkdirSync(join(import.meta.dirname, 'runs', 'cache'), { recursive: true })
  if (!useCache || !existsSync(cacheFile)) writeFileSync(cacheFile, JSON.stringify({ ...map, pages: [] }))
  console.log(`  map: ${map.coverage.fetched} fetched, ${map.coverage.rendered} rendered, ${(map.coverage.elapsedMs / 1000).toFixed(0)} s, ${map.locations.length} locations`)
  const b0 = { ...llm.usage }
  await describeSections(map.locations, llm, 20)
  const mapCost = sub(llm.usage, b0)
  let askCost = { calls: 0, input: 0, output: 0, usd: 0 }
  for (const q of site.qs) {
    const kw = search(map.locations, q.q, 3).map((h) => h.location.url)
    const b1 = { ...llm.usage }
    const one = await pickLocation(map.locations, q.q, llm)
    const b2 = { ...llm.usage }
    const split = await answerQuestion(map.locations, q.q, llm, site.url, { fetchHtml })
    if (split.read?.length) console.log(`     read now: ${split.read.map((u) => new URL(u).pathname).join(', ')}`)
    if (split.clarify) console.log(`     asks back: ${split.clarify}`)
    const c = sub(llm.usage, b2)
    const cOne = sub(b2, b1)
    askCost = { calls: askCost.calls + c.calls, input: askCost.input + c.input, output: askCost.output + c.output, usd: askCost.usd + c.usd }
    const gKw1 = grade(q, kw.slice(0, 1))
    const gKw3 = grade(q, kw)
    const gOne = grade(q, one.location ? [one.location.url] : [])
    const placed = split.needs.filter((n) => n.location).map((n) => n.location!.url)
    const gSplit = grade(q, placed, !!split.clarify, split.needs.filter((n) => n.location && n.exact).map((n) => n.location!.url))
    const r = { kw1: gKw1.full, kw3: gKw3.full, one: gOne.full, split: gSplit.full, madeKw: gKw1.madeUp, madeOne: gOne.madeUp, madeSplit: gSplit.madeUp }
    add(q.type, r)
    add('ALL', r)
    const mark = (ok: boolean) => (ok ? '✓' : '✗')
    console.log(`  [${q.type}] ${q.q}`)
    console.log(`     kw1 ${mark(r.kw1)}  kw3 ${mark(r.kw3)}  llm-one ${mark(r.one)}  llm-split ${mark(r.split)} (${gSplit.covered}/${gSplit.total} needs, $${c.usd.toFixed(5)}, ${c.calls} calls)`)
    for (const n of split.needs) console.log(`       • ${n.need} → ${n.location ? `${n.exact ? '' : '(closest) '}${describe(n.location)}  ${n.location.url}` : 'not on the site'}`)
    if (split.clarify) console.log(`       ? asks back: ${split.clarify}`)
    rows.push({ site: site.id, ...q, needs: q.needs === 'none' ? 'none' : q.needs.map(String), kw, one: one.location?.url ?? null, split: split.needs.map((n) => ({ need: n.need, query: n.query, url: n.location?.url ?? null, place: n.location ? describe(n.location) : null, reason: n.reason })), clarify: split.clarify ?? null, grade: r, cost: { split: c, one: cOne } })
  }
  siteCost[site.id] = { map: mapCost, questions: askCost, perQuestion: askCost.usd / site.qs.length }
  console.log(`  LLM: map phrases $${mapCost.usd.toFixed(5)} (${mapCost.calls} calls) · questions $${askCost.usd.toFixed(5)} (${askCost.calls} calls, $${(askCost.usd / site.qs.length).toFixed(5)} each)`)
}
await render?.close()

console.log('\nRight answers (all needs placed; nothing made up)')
console.log('type'.padEnd(14), 'n'.padStart(3), '  kw-top1  kw-top3  llm-one  llm-split   made-up (kw / one / split)')
for (const [k, t] of [...tally].sort((a, b) => (a[0] === 'ALL' ? 1 : b[0] === 'ALL' ? -1 : b[1].n - a[1].n))) {
  const p = (x: number) => `${x}/${t.n}`.padStart(7)
  console.log(k.padEnd(14), String(t.n).padStart(3), ' ', p(t.kw1), ' ', p(t.kw3), ' ', p(t.one), ' ', p(t.split), '   ', `${t.madeKw} / ${t.madeOne} / ${t.madeSplit}`)
}
console.log(`\nLLM overall (${llm.model}): ${llm.usage.calls} calls, ${llm.usage.input} in + ${llm.usage.output} out tokens, $${llm.usage.usd.toFixed(4)}`)
writeFileSync(join(out, 'report.json'), JSON.stringify({ model: llm.model, usage: llm.usage, siteCost, tally: Object.fromEntries(tally), rows }, null, 1))
console.log(`report: ${out}`)
