// GUI lab: the island going through every form on the fixture site, recorded as a video (desktop and phone)
// with a still of each form. No dev server, no call: the overlay is driven by script.
//   node --experimental-strip-types --no-warnings scripts/webnav-lab/gui/reel.mts [tag]
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, renameSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ORIGIN, PAGES } from '../quality/site.ts'

const HERE = dirname(fileURLToPath(import.meta.url))
const SDK = 'D:/vx/voice-bot-sdk'
const OUT = join(HERE, 'shots', process.argv[2] ?? 'reel')
/** island (default) or pill */
const KIND = process.argv[3] ?? 'island'
const BUNDLE = join(HERE, '.cache', 'overlay.js')

mkdirSync(dirname(BUNDLE), { recursive: true })
const entry = join(dirname(BUNDLE), 'entry.ts')
writeFileSync(entry, `export * from '${SDK}/packages/client/src/web-actions/overlay'\n`)
const store = join(SDK, 'node_modules/.pnpm')
const esb = join(store, readdirSync(store).filter((d) => d.startsWith('esbuild@')).sort().pop()!, 'node_modules/esbuild/bin/esbuild')
execFileSync(process.execPath, [esb, entry, '--bundle', '--format=iife', '--global-name=VXO', `--outfile=${BUNDLE}`, '--log-level=error'])
mkdirSync(OUT, { recursive: true })

/** The reel: [ms to wait first, form name for the still, script]. */
const BEATS: [number, string, string][] = [
  [1000, '1-connecting', `o.present(true); o.voice('connecting')`],
  [1500, '2-listening', `o.voice('listening'); window.lv = setInterval(() => o.level(Math.random()*0.8), 90)`],
  [1400, '2b-heard', `if (o.hear) o.hear('B.Tech ki fees kitni hai, aur hostel milta hai kya?')`],
  [1200, '3-thinking', `o.voice('thinking')`],
  [2600, '4-speaking', `o.voice('speaking'); const w = 'B.Tech fees are one lakh eighty-five thousand a year, and hostel is extra. Let me open the enquiry form.'.split(' '); w.forEach((_, i) => setTimeout(() => o.say(w.slice(0, i + 1).join(' '), i === w.length - 1), i * 110))`],
  [120, '5a-merging', `o.busy(true); o.step('Filling 3 fields'); o.target('Mobile → 98290 12345', 2, 3)`],
  [1070, '5-working', ''],
  [1100, '6-working-2of2', `o.step('Filling 3 fields', 'done'); o.step('Choosing “B.Tech”')`],
  [900, '7-done', `o.step('Choosing “B.Tech”', 'done'); o.busy(false)`],
  [1600, '8-asking', `o.voice('listening'); o.confirm('Submit enquiry for B.Tech Computer Science with hostel')`],
  [1300, '9-muted', `if (o.island) o.island.answer(false); else o.host.shadowRoot.querySelector('.bar button.ghost').click(); o.muted(true)`],
  [1600, '10-hindi', `o.muted(false); o.voice('speaking'); o.say('फीस स्ट्रक्चर पेज के अनुसार बी.टेक की फीस एक लाख पचासी हज़ार रुपये सालाना है।', true)`],
  [1400, '11-open', `o.host.shadowRoot.querySelector('.isl .shell')?.click()`],
  [1200, '12-back', `o.host.shadowRoot.querySelector('.isl button.less')?.click(); o.voice('listening')`],
  [1500, '12b-history', `o.host.shadowRoot.querySelector('.isl .sat.hist')?.click()`],
  [1300, '12c-history-corner', `if (o.island) o.island.el.dataset.a = 'bottom-right'`],
  [600, '', `o.host.shadowRoot.querySelector('.isl .sat.hist')?.click()`],
  [1000, '13-corner', `if (o.island) o.island.el.dataset.a = 'top-right'`],
  [1200, '14-gone', `o.present(false)`],
]

const browser = await chromium.launch()
for (const vp of [{ tag: 'desk', width: 1280, height: 720 }, { tag: 'phone', width: 390, height: 780 }]) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, recordVideo: { dir: OUT, size: { width: vp.width, height: vp.height } } })
  await ctx.route(`${ORIGIN}/**`, (r) => {
    const p = new URL(r.request().url()).pathname.replace(/\/$/, '') || '/'
    return r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: PAGES[p] ?? '<h1>404</h1>' })
  })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message))
  await page.goto(ORIGIN + '/enquire')
  await page.evaluate(() => { try { localStorage.clear(); sessionStorage.clear() } catch {} })
  await page.addScriptTag({ path: BUNDLE })
  await page.evaluate(`window.__isl = new VXO.WebActionOverlay({ indicator: '${KIND}' }, () => {}); window.__isl.onMute = () => {}`)
  for (const [wait, name, run] of BEATS) {
    if (run) await page.evaluate(`(async () => { const o = window.__isl; ${run} })()`).catch((e) => console.log('beat failed', name, String(e).slice(0, 200)))
    await page.waitForTimeout(wait)
    if (name) await page.screenshot({ path: join(OUT, `${name}-${vp.tag}.png`) })
  }
  const video = page.video()
  await ctx.close()
  if (video) renameSync(await video.path(), join(OUT, `reel-${vp.tag}.webm`))
}
await browser.close()
console.log('reel in', OUT)
