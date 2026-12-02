// Headless rendering for the pages that need it (app shells, panels filled by script). Server/CLI only.
// Opens tabs, accordions and <details> one by one and marks each revealed panel with the click that
// revealed it (data-voxio-step), so the page analyser records the reach path. Images, fonts and media
// are blocked to keep a render to a few seconds.

import type { Renderer } from './map.ts'

type PwBrowser = { newContext(o: object): Promise<PwContext>; close(): Promise<void> }
type PwContext = { newPage(): Promise<PwPage>; route(p: string, h: (r: PwRoute) => unknown): Promise<void>; close(): Promise<void> }
type PwRoute = { request(): { resourceType(): string }; abort(): Promise<void>; continue(): Promise<void> }
type PwPage = {
  goto(u: string, o: object): Promise<unknown>
  waitForLoadState(s: string, o: object): Promise<void>
  evaluate<T>(fn: string | ((a: never) => T), arg?: unknown): Promise<T>
  content(): Promise<string>
  url(): string
  close(): Promise<void>
}

/** In-page: click every tab/accordion/details control once and mark what it reveals. Runs as a string. */
const REVEAL = `async (max) => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  const name = (el) => (el.getAttribute('aria-label') || el.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 80)
  const role = (el) => el.getAttribute('role') === 'tab' || el.closest('[role=tablist]') ? 'tab' : el.tagName === 'SUMMARY' ? 'summary' : el.tagName === 'A' ? 'link' : 'button'
  const controls = [...document.querySelectorAll('[role=tab],[data-bs-toggle=tab],[data-toggle=tab],[data-bs-toggle=collapse],[data-toggle=collapse],[aria-controls][aria-expanded],details>summary,.accordion-button,.elementor-tab-title')].slice(0, max)
  let n = 0
  for (const c of controls) {
    const before = new Set([...document.querySelectorAll('body *')].filter((e) => e.offsetParent !== null || e.tagName === 'BODY'))
    if (c.getAttribute('aria-expanded') === 'true' || c.getAttribute('aria-selected') === 'true') continue
    try { c.scrollIntoView(); c.click() } catch { continue }
    await sleep(150)
    const id = c.getAttribute('aria-controls') || (c.getAttribute('data-bs-target') || c.getAttribute('data-target') || c.getAttribute('href') || '').replace(/^#/, '')
    let panel = id && /^[\\w-]+$/.test(id) ? document.getElementById(id) : null
    if (!panel && c.tagName === 'SUMMARY') panel = c.parentElement
    if (!panel) {
      // The largest newly visible block.
      const fresh = [...document.querySelectorAll('body *')].filter((e) => e.offsetParent !== null && !before.has(e) && (e.textContent || '').trim().length > 20)
      panel = fresh.sort((a, b) => (b.textContent || '').length - (a.textContent || '').length)[0] || null
    }
    if (panel && panel !== document.body && (panel.textContent || '').trim()) {
      const step = JSON.stringify({ role: role(c), name: name(c) })
      // Default-open panels need no click: only mark panels that were hidden before.
      if (!before.has(panel)) { panel.setAttribute('data-voxio-step', step); panel.setAttribute('hidden', '') }
      if (panel.tagName === 'DETAILS') panel.removeAttribute('open')
      n++
    }
  }
  return n
}`

/** A Playwright-backed renderer, or null when Playwright is not installed. Call `close()` when done. */
export async function playwrightRenderer(opts: { timeoutMs?: number; userAgent?: string } = {}): Promise<(Renderer & { close(): Promise<void> }) | null> {
  let chromium: { launch(o: object): Promise<PwBrowser> }
  try {
    const mod = 'playwright'
    chromium = ((await import(/* @vite-ignore */ mod)) as { chromium: typeof chromium }).chromium
  } catch {
    return null
  }
  const browser = await chromium.launch({ headless: true })
  const ctx = await browser.newContext({ userAgent: opts.userAgent ?? 'Mozilla/5.0 (compatible; VoxioBot/1.0; +https://voxio.in/bot)', javaScriptEnabled: true })
  // Images, fonts, media and trackers never change what a page says.
  const TRACKERS = /google-analytics|googletagmanager|doubleclick|facebook\.(net|com)\/tr|connect\.facebook|hotjar|clarity\.ms|segment\.(io|com)|mixpanel|intercom|crisp\.chat|tawk\.to|zopim|youtube\.com\/embed|maps\.googleapis/
  await ctx.route('**/*', (r) => (/^(image|font|media)$/.test(r.request().resourceType()) || TRACKERS.test((r.request() as unknown as { url(): string }).url()) ? r.abort() : r.continue()))
  const render = (async (url: string) => {
    const page = await ctx.newPage()
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: opts.timeoutMs ?? 10_000 })
      await page.waitForLoadState('networkidle', { timeout: 1_500 }).catch(() => {})
      await page
        .evaluate(`(async () => {
          const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
          let last = -1, stable = 0
          for (let i = 0; i < 16 && stable < 2; i++) {
            const text = document.body ? document.body.innerText : ''
            const loading = /(^|\\n)\\s*(loading|please wait|fetching)[.…]*\\s*(\\n|$)/i.test(text) || !!document.querySelector('[aria-busy=true],.spinner,.loader,.loading,.skeleton')
            stable = !loading && text.length === last ? stable + 1 : 0
            last = text.length
            await sleep(300)
          }
        })()`)
        .catch(() => {})
      await page.evaluate(`(${REVEAL})(12)`).catch(() => 0)
      return { html: await page.content(), url: page.url() }
    } catch {
      return null
    } finally {
      await page.close().catch(() => {})
    }
  }) as Renderer & { close(): Promise<void> }
  render.close = async () => {
    await ctx.close().catch(() => {})
    await browser.close().catch(() => {})
  }
  return render
}
