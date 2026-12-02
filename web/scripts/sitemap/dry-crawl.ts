// Free dry run of 2.1 (no LLM): node --experimental-strip-types scripts/sitemap/dry-crawl.ts jecrcu.edu.in
import { contentBlocks, dedupeBlocks, parseRobots, parseSitemap, siteWideBlocks } from '../../src/lib/sitemap/crawl.ts'
const domain = process.argv[2] ?? 'jecrcu.edu.in'
const UA = { 'user-agent': 'VoxioBot/1.0 (+https://voxio.in/bot)' }
const get = async (u: string) => { const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(15000) }); return { s: r.status, t: await r.text() } }
const robots = parseRobots((await get(`https://${domain}/robots.txt`)).t)
console.log('robots', robots)
const queue = robots.sitemaps.length ? robots.sitemaps : [`https://${domain}/sitemap_index.xml`]
const pages: string[] = []
for (let i = 0; i < queue.length && i < 30; i++) { const m = parseSitemap((await get(queue[i]!)).t); queue.push(...m.sitemaps); pages.push(...m.pages.map((p) => p.url)) }
console.log('sitemaps', queue.length, 'pages', pages.length)
const sample = pages.filter((u) => /fee|course|b-tech|btech|hostel/i.test(u)).slice(0, 4)
const read = []
for (const u of sample) { await new Promise((r) => setTimeout(r, 1000)); const { s, t } = await get(u); const c = contentBlocks(t); read.push(c.blocks); console.log(s, u, c.blocks.length, 'blocks', t.length, 'bytes') }
const wide = siteWideBlocks(read, 0.5)
for (const [i, b] of read.entries()) { const d = dedupeBlocks(b, wide); console.log(sample[i], '→', d.length, 'kept,', d.join(' ').length, 'chars;', d.filter((x) => /₹|fee/i.test(x)).slice(0, 3)) }
