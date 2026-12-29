// Checks VAvo's simulations and draws them as contact sheets, to look at them without a browser open.
//   node scripts/vavo-sheet.mjs [group] [outDir]
// Every scene is played through twice: it must end on its first frame and leave nothing behind.

import { mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { build } from 'vite'
import { chromium } from 'playwright'

const [only, out = 'vavo-sheets'] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const tmp = resolve(out, '.build')
await build({ configFile: false, logLevel: 'error', build: { ssr: true, outDir: tmp, emptyOutDir: true, rollupOptions: { input: { all: 'src/components/vavo/all.ts', known: 'src/lib/vavo/known.ts' }, output: { entryFileNames: '[name].mjs' } } } })
Object.assign((await import(pathToFileURL(resolve(tmp, 'known.mjs')))).known, { names: ['Asha', 'Front desk'], week: [0, 3, 5, 2, 9, 4, 1] })
const { ALL, ahead } = await import(pathToFileURL(resolve(tmp, 'all.mjs')))

let bad = 0
const first = JSON.stringify((await ahead(async () => {}, 0)).a)
const sheets = {}
for (const [group, scenes] of Object.entries(ALL)) {
  if (only && only !== group) continue
  sheets[group] = []
  for (const [id, script] of Object.entries(scenes)) {
    try {
      const secs = []
      for (let run = 0; run < 2; run++) {
        const k = await ahead(script, 1500)
        secs.push(k.time)
        const a = JSON.stringify(k.a, (_, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 + 0 : v))
        if (a !== first || k.items.length || k.others.length) { bad++; console.log(`END ${group}/${id}`, a, k.items.length, k.others.length) }
      }
      const long = Math.min(secs[0], group === 'idle' ? 60 : 99)
      const frames = []
      for (const f of [0.15, 0.32, 0.5, 0.68, 0.86]) frames.push((await ahead(script, long * f)).svg())
      sheets[group].push({ id, secs: secs[0].toFixed(1), frames })
    } catch (e) { bad++; console.log(`FAIL ${group}/${id}: ${e.stack?.split('\n').slice(0, 3).join(' ')}`) }
  }
}
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1500, height: 900 } })
for (const [group, rows] of Object.entries(sheets)) {
  const face = group === 'button'
  for (let i = 0; i * 12 < rows.length; i++) {
    const html = `<style>:root{--vs-ink:#062a30;--vs-paper:#fff;--vs-soft:#c9dedd;--vs-teal:#2f7d84}body{margin:6px;font:12px Inter,sans-serif;background:#f7f4ec;display:grid;grid-template-columns:repeat(2,1fr);gap:5px 12px}div{display:grid;grid-template-columns:repeat(5,1fr);gap:3px}b{grid-column:1/-1}svg{width:100%;background:#fff;border-radius:6px}</style>` +
      rows.slice(i * 12, i * 12 + 12).map((r) => `<div><b>${r.id} · ${r.secs}s</b>${r.frames.map((f) => `<svg viewBox="${face ? '82 70 76 64' : '0 0 240 150'}">${f}</svg>`).join('')}</div>`).join('')
    await page.setContent(html)
    await page.screenshot({ path: `${out}/${group}-${i + 1}.png`, fullPage: true })
  }
}
await browser.close()
rmSync(tmp, { recursive: true, force: true })
writeFileSync(`${out}/times.json`, JSON.stringify(Object.fromEntries(Object.values(sheets).flat().map((r) => [r.id, +r.secs]))))
console.log(bad ? `${bad} problems` : 'all good')
process.exit(bad ? 1 : 0)
