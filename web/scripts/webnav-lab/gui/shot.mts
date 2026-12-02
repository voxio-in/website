// GUI lab: the SDK overlay (cursor, ring, pill / island / glow) on the fixture site, in each state, screenshotted
// on desktop and phone. No dev server: Playwright serves the fixture HTML and the bundled overlay.
//   node --experimental-strip-types --no-warnings scripts/webnav-lab/gui/shot.mts [tag]
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ORIGIN, PAGES } from '../quality/site.ts'

const HERE = dirname(fileURLToPath(import.meta.url))
const SDK = 'D:/vx/voice-bot-sdk'
const OUT = join(HERE, 'shots', process.argv[2] ?? 'now')
const BUNDLE = join(HERE, '.cache', 'overlay.js')

function bundle() {
  mkdirSync(dirname(BUNDLE), { recursive: true })
  const entry = join(dirname(BUNDLE), 'entry.ts')
  writeFileSync(entry, `export * from '${SDK}/packages/client/src/web-actions/overlay'\n`)
  const store = join(SDK, 'node_modules/.pnpm')
  const dir = readdirSync(store).filter((d) => d.startsWith('esbuild@')).sort().pop()!
  const bin = join(store, dir, 'node_modules/esbuild/bin/esbuild')
  execFileSync(process.execPath, [bin, entry, '--bundle', '--format=iife', '--global-name=VXO', `--outfile=${BUNDLE}`, '--log-level=error'])
}

/** Each scene: overlay options + a script of states to show before the screenshot. */
type Scene = { name: string; opts: Record<string, unknown>; page: string; run: string }
const SCENES: Scene[] = [
  { name: 'pill-present', page: '/fees', opts: {}, run: `o.present(true)` },
  { name: 'pill-guiding', page: '/fees', opts: {}, run: `o.present(true); o.busy(true); await o.point(document.querySelector('[role=tab]')); o.ring(document.querySelector('[role=tab]'), 9000)` },
  { name: 'pill-ask', page: '/fees', opts: {}, run: `o.present(true); o.ask()` },
  { name: 'island-present', page: '/fees', opts: { indicator: 'island' }, run: `o.present(true)` },
  { name: 'island-guiding', page: '/fees', opts: { indicator: 'island' }, run: `o.present(true); o.busy(true); o.finding('Postgraduate')` },
  { name: 'island-confirm', page: '/enquire', opts: { indicator: 'island' }, run: `o.present(true); o.confirm('Submit enquiry')` },
  { name: 'isl-listening', page: '/fees', opts: { indicator: 'island' }, run: `o.present(true); o.voice('listening'); o.level(0.6)` },
  { name: 'isl-speaking-en', page: '/fees', opts: { indicator: 'island' }, run: `o.present(true); o.voice('speaking'); o.say('B.Tech fees are one lakh eighty-five thousand a year, hostel extra.', false)` },
  { name: 'isl-speaking-hi', page: '/fees', opts: { indicator: 'island' }, run: `o.present(true); o.voice('speaking'); o.say('फीस स्ट्रक्चर पेज के अनुसार बी.टेक की फीस एक लाख पचासी हज़ार रुपये सालाना है।', false)` },
  { name: 'isl-working', page: '/fees', opts: { indicator: 'island' }, run: `o.present(true); o.busy(true); o.step('Opening “Fee structure”')` },
  { name: 'isl-ask-long', page: '/enquire', opts: { indicator: 'island' }, run: `o.present(true); o.confirm('Submit enquiry for B.Tech Computer Science with hostel')` },
  { name: 'isl-expanded', page: '/fees', opts: { indicator: 'island' }, run: `o.present(true); o.voice('speaking'); for (const t of ['Opening “Admissions”','Opening “Fee structure”','Pressing “Postgraduate”']) { o.step(t); o.step(t,'done') } o.say('Here are the postgraduate fees.', true); o.host.shadowRoot.querySelector('.isl button.more').click()` },
  { name: 'isl-top-left', page: '/fees', opts: { indicator: 'island', position: 'top-left' }, run: `o.present(true); o.voice('listening')` },
  { name: 'isl-bottom-right', page: '/fees', opts: { indicator: 'island', position: 'bottom-right' }, run: `o.present(true); o.voice('listening')` },
  { name: 'glow-guiding', page: '/fees', opts: { indicator: 'glow' }, run: `o.present(true); o.busy(true)` },
]

bundle()
mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch()
for (const vp of [{ tag: 'desk', width: 1280, height: 800 }, { tag: 'phone', width: 390, height: 780 }]) {
  for (const dark of [false, true]) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, colorScheme: dark ? 'dark' : 'light', deviceScaleFactor: 1 })
    await ctx.route(`${ORIGIN}/**`, (r) => {
      const p = new URL(r.request().url()).pathname.replace(/\/$/, '') || '/'
      return r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: PAGES[p] ?? '<h1>404</h1>' })
    })
    const page = await ctx.newPage()
    for (const s of SCENES) {
      if (dark && !s.name.startsWith('isl') && !s.name.startsWith('pill-guiding')) continue
      await page.goto(ORIGIN + s.page)
      await page.evaluate(() => { try { localStorage.clear() } catch {} })
      await page.addScriptTag({ path: BUNDLE })
      await page.evaluate(`(async () => { const o = new VXO.WebActionOverlay(${JSON.stringify(s.opts)}, () => {}); window.o = o; ${s.run} })()`).catch(() => {})
      await page.waitForTimeout(900)
      await page.screenshot({ path: join(OUT, `${s.name}-${vp.tag}${dark ? '-dark' : ''}.png`) })
    }
    await ctx.close()
  }
}
await browser.close()
console.log('shots in', OUT, existsSync(OUT) ? readdirSync(OUT).length : 0)
