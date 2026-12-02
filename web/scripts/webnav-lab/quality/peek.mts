// Prints what she receives on a page: the page block and the site block (debug aid).
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { ORIGIN, PAGES } from './site.ts'
const HERE = dirname(fileURLToPath(import.meta.url))
const path = '/' + (process.argv[2] ?? 'fees').replace(/^\/+/, '')
const b = await chromium.launch(); const ctx = await b.newContext()
await ctx.route(`${ORIGIN}/**`, (r) => { const p = new URL(r.request().url()).pathname.replace(/\/$/, '') || '/'; return r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: PAGES[p] ?? 'x' }) })
const page = await ctx.newPage(); await page.goto(ORIGIN + path)
await page.addScriptTag({ path: join(HERE, '..', '.cache', 'vx-sdk.js') })
const snap = await page.evaluate(() => (window as any).VX.takeSnapshot(document.body))
const py = spawn('python', ['-I', join(HERE, '..', 'bridge.py')], { stdio: ['pipe', 'pipe', 'inherit'] })
const it = createInterface({ input: py.stdout! })[Symbol.asyncIterator]()
py.stdin!.write(JSON.stringify({ op: 'turn', snapshot: snap, knowledge: null, knowledge_off: process.argv[3] !== 'on', text: process.argv[4] ?? 'What is the fee?', mode: process.argv[5] ?? 'together', flow_mode: 'together' }) + '\n')
const out = JSON.parse((await it.next()).value as string)
console.log('=== PAGE ===\n' + out.page + '\n=== SITE ===\n' + out.site)
py.kill(); await b.close()
