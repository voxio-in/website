// Maps the lab clinic through the local server's /api/site-knowledge (prepare), then prints what was stored.
// node scripts/sitemap/map-lab.mjs [base]   — the flow key is read from the DB and never printed.
import { PrismaClient } from '@prisma/client'
const base = process.argv[2] ?? 'http://localhost:3000'
const db = new PrismaClient()
const flow = await db.flow.findFirst({ where: { flowName: { contains: 'Web-nav lab' } }, select: { apiKey: true, flowName: true } })
if (!flow) throw new Error('no lab flow')
const post = (body) => fetch(`${base}/api/site-knowledge`, { method: 'POST', headers: { 'content-type': 'text/plain', origin: base }, body: JSON.stringify({ flow: flow.apiKey, ...body }) }).then(async (r) => ({ status: r.status, body: await r.json().catch(() => null) }))
const t0 = Date.now()
console.log('prepare', JSON.stringify(await post({ prepare: true })))
for (let i = 0; i < 40; i++) {
  await new Promise((r) => setTimeout(r, 5000))
  const k = await post({ domain: base })
  const m = k.body?.mapping
  console.log(`${Math.round((Date.now() - t0) / 1000)}s`, m ? `${m.state} pages=${m.pages} facts=${m.facts}` : k.status)
  if (m && m.state !== 'running') {
    console.log('NAV', JSON.stringify(k.body.nav))
    console.log('TYPES', JSON.stringify(k.body.types))
    for (const f of k.body.facts) console.log('FACT', f.topic, '|', f.subject, '|', f.key, '|', f.value, '|', f.url.replace(base, ''), '|', f.quote.slice(0, 80))
    const site = await db.site.findUnique({ where: { domain: 'localhost' } })
    console.log('RUN', JSON.stringify({ ...site.crawl.progress }))
    break
  }
}
await db.$disconnect()
