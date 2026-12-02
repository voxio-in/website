// Try the web-nav agent on any real website, on this machine, with no extension.
//
//   node --env-file=.env --experimental-strip-types --no-warnings scripts/webnav-lab/visit.mts <url>
//        [--flow <key>] [--customs <file.json> | --no-customs] [--remap] [--indicator island|pill|glow] [--check] [--outline] [--npm-sdk] [--face <uuid> | --no-face] [--environment standard|gpu] [--connect-test] [--direct-only]
//
// The flow: --flow, else FLOW_KEY, else the web-nav lab's flow (read from the database, never printed).
// --customs: a per-call overwrite of the flow (the voicebot's `customs`: nodes, variables, start_node…). Default
//   webnav-customs.json: a general web-nav graph and prompt for a site she has never seen, so any flow key works.
// Mapping: when the call connects, the site is mapped on this machine (scripts' own mapper: no database, no LLM),
//   unless a map under a week old is in scripts/webnav-lab/.maps/. The island shows "Learning this site · n of N
//   pages". When it is done the call restarts once with the site's outline in her instructions. --remap: map again.
//
// --check: headless, no call: opens the page, says whether the button mounted, and exits.
//
// Opens a real Chrome window on <url> and puts the voice button and island on every page it loads (before the
// site's own scripts), so links and page loads keep the call going through resume. Only inside this window:
//   - the site's Content-Security-Policy is ignored (so our script and calls aren't blocked),
//   - calls to the voice server get CORS headers (the server only allows our own sites),
//   - the microphone is allowed.
// Settings come from the environment (never printed): FLOW_KEY (or --flow); --environment standard|gpu picks the servers (default standard),
// VOXIO_USER_KEY (optional: the account key, sent as user_api_key like the dashboard's Test tab).
// The window's profile is kept in scripts/webnav-lab/.visit-profile, so the island's spot is remembered.
import { chromium, type BrowserContext, type Page } from 'playwright'
import { execFileSync } from 'node:child_process'
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

/** Local time with milliseconds: every line of the console and the session log carries it. */
function stamp(): string {
  const d = new Date()
  return `${d.toTimeString().slice(0, 8)}.${String(d.getMilliseconds()).padStart(3, '0')}`
}
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const args = process.argv.slice(2)
const flag = (name: string) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args[i + 1] : undefined
}
const target = args.find((a, i) => !a.startsWith('--') && !(['--flow', '--indicator', '--customs', '--eval', '--environment', '--face', '--buffer'].includes(args[i - 1] ?? '')))
const LAB_FLOW_ID = 'cmw6nmkat0000vhcov9bi8cuj' // "Web-nav lab: Sunrise Clinic"
if (!target || !/^https?:\/\//.test(target)) {
  console.error('usage: visit.mts <https://site> [--flow <key>] [--indicator island|pill|glow]')
  process.exit(1)
}
async function labFlowKey(): Promise<string | undefined> {
  try {
    const { PrismaClient } = await import('@prisma/client')
    const db = new PrismaClient()
    const f = await db.flow.findUnique({ where: { id: LAB_FLOW_ID }, select: { apiKey: true } })
    await db.$disconnect()
    return f?.apiKey
  } catch (e) {
    console.error('Could not read the lab flow from the database:', String(e).slice(0, 160))
    return undefined
  }
}
const flowKey = flag('flow') ?? process.env.FLOW_KEY ?? (await labFlowKey())
if (!flowKey) {
  console.error('No flow: pass --flow <key> or set FLOW_KEY.')
  process.exit(1)
}
console.log(stamp(), `[visit] flow: ${flag('flow') ? '--flow' : process.env.FLOW_KEY ? 'FLOW_KEY' : 'the web-nav lab flow'}`)
const indicator = flag('indicator') ?? 'island'
const customsFile = args.includes('--no-customs') ? undefined : flag('customs') ?? join(HERE, 'webnav-customs.json')
let customs: Record<string, unknown> | undefined
if (customsFile) {
  try {
    customs = JSON.parse(readFileSync(customsFile, 'utf8'))
  } catch (e) {
    console.error(`Could not read ${customsFile}: ${String(e).slice(0, 160)}`)
    process.exit(1)
  }
  console.log(stamp(), `[visit] customs: ${customsFile}`)
}
const check = args.includes('--check')
// --connect-test: connect (silent, muted mic), wait for the greeting, hang up, print the timings. Free: no chat, no audio.
const connectTest = args.includes('--connect-test')
// --direct-only: the TURN relay is taken out of the server's ICE list, so only a direct path can connect.
const directOnly = args.includes('--direct-only')
// --eval <file.json>: type each question into a real call and check where she went and what she said.
const evalFile = flag('eval')
/** `--only 1,3`: just those questions (1-based), to fix one at a time. */
const evalOnly = (flag('only') ?? '').split(',').map(Number).filter((n) => n > 0)
const events: { at: number; text: string }[] = []
const remap = args.includes('--remap')
// The SDK's own environment picks the servers: `standard` (voice.voxio.in, the default) or `gpu` (gpu.voice.voxio.in).
// --environment gpu for the GPU box. (.env's VX_VOICEBOT is the dashboard's, not the lab's.)
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
// The face is on by default (--no-face for voice only); it runs on the GPU voicebot, so the default environment is gpu
const faceWanted = !args.includes('--no-face')
const environment = faceWanted ? 'gpu' : flag('environment') ?? 'gpu'
if (environment !== 'standard' && environment !== 'gpu') {
  console.error('--environment must be standard or gpu')
  process.exit(1)
}
// --face [uuid]: a talking face (wav2lip on the GPU voicebot) next to the island. Default face below.
const DEFAULT_FACE = 'dad67919-fd57-4896-82e4-9782d17c1720'
const faceArg = flag('face')
const face = faceWanted ? (faceArg && UUID_RE.test(faceArg) ? faceArg : DEFAULT_FACE) : undefined
if (face && environment !== 'gpu') console.log(stamp(), '[visit] --face: the face is rendered on the GPU voicebot, so the environment is gpu')
console.log(stamp(), `[visit] environment: ${environment} (the SDK picks the servers: ${environment === 'gpu' ? 'gpu.voice.voxio.in' : 'voice.voxio.in'})`)

// 1. The widget as one script. The lab tests the SDK on this machine (its last build), not the npm copy the website
// ships: an SDK fix is seen in the lab before it is published. --npm-sdk: the website's installed copy instead.
const LOCAL_SDK = 'D:/vx/voice-bot-sdk/packages/voxioagent'
// Forward slashes: the path goes into an import string, where Windows backslashes are escapes
const localWidget = `${LOCAL_SDK}/dist/widget.esm.js`
const useLocalSdk = !args.includes('--npm-sdk') && existsSync(localWidget)
const sdkVersion = (() => {
  try {
    return JSON.parse(readFileSync(useLocalSdk ? join(LOCAL_SDK, 'package.json') : join(HERE, '..', '..', 'node_modules', 'voxioagent', 'package.json'), 'utf8')).version
  } catch {
    return '?'
  }
})()
console.log(stamp(), `[visit] SDK: voxioagent ${sdkVersion} from ${useLocalSdk ? `this machine (${LOCAL_SDK}, built ${new Date(statSync(localWidget).mtimeMs).toISOString().slice(0, 16).replace('T', ' ')})` : "npm (the website copy)"}`)
const cache = join(HERE, 'gui', '.cache')
mkdirSync(cache, { recursive: true })
const entry = join(cache, 'visit-entry.ts')
const bundle = join(cache, 'visit.js')
writeFileSync(
  entry,
  `import '${useLocalSdk ? localWidget : 'voxioagent/widget'}'
type Cfg = { flowKey: string; environment: 'standard' | 'gpu'; userKey?: string; indicator: string; customs?: Record<string, unknown>; face?: boolean; playoutMs?: number }
type W = { __VX_VISIT: Cfg; __voxio: unknown; __vxMapStart?: () => Promise<unknown>; __vxLearning?: (p: unknown, done?: boolean) => void; __vxRestart?: (c: Record<string, unknown>) => Promise<void> }
const w = window as unknown as W
const cfg = (window as unknown as { __VX_VISIT: Cfg }).__VX_VISIT
const fetchFn: typeof fetch = (input, init) => {
  if (!cfg.userKey) return fetch(input, init)
  const headers = new Headers(init?.headers)
  headers.set('user_api_key', cfg.userKey)
  return fetch(input, { ...init, headers })
}
const log = (...a: unknown[]) => console.log('[vx]', ...a)
let state = 'idle'
let learning: { p: unknown; done?: boolean } | null = null
function mount() {
  if (document.querySelector('voxio-voice-button')) return
  const button = document.createElement('voxio-voice-button') as HTMLElement & { configure(c: unknown): void; session: any; start(): Promise<void>; stop(): Promise<void> }
  button.configure({
    flowKey: cfg.flowKey,
    environment: cfg.environment,
    label: 'Ask about this site',
    env: { fetch: fetchFn },
    // She may move around while the site is being mapped; Voxio's own site knowledge is off (the outline is in her prompt).
    webActions: { indicator: cfg.indicator, explore: 'narrate', siteKnowledge: false },
    ...(cfg.customs ? { customs: cfg.customs } : {}),
    // A face: the graph asks for her video (no camera here: the SDK sends a blank track up)
    // A face over a relayed network: 500 ms playout buffer on her audio and video (in sync), so lost packets are
    // re-sent in time instead of freezing the face (measured: 1–4 stalls a second -> none)
    ...(cfg.face && cfg.playoutMs ? { playoutBufferMs: cfg.playoutMs } : {}),
    ...(cfg.face ? { participants: { ai_participant: 'ai', participants: [
      { name: 'user', connections: [{ name: 'ai', video: true, audio: true }] },
      { name: 'ai', connections: [{ name: 'user', video: true, audio: true }] },
    ] } } : {}),
  })
  bind(button.session)
  // Progress from the launcher's mapper.
  w.__vxLearning = (p, done) => {
    learning = p ? { p } : null
    try { w.__voxio && (w.__voxio as any).learning(p, done) } catch {}
  }
  // The map is ready: the outline goes into her instructions for the next call. A live call is never restarted for
  // it: that hung up, reconnected and greeted the visitor a second time, even before they had said anything.
  w.__vxRestart = async (c) => {
    cfg.customs = c
    button.configure({ customs: c })
    const live = state === 'listening' || state === 'speaking' || state === 'connecting'
    log(live ? 'site map ready: used from the next call (this call goes on as it is)' : 'site map ready')
  }
  document.body.appendChild(button)
}
/** The visitor has spoken in this tab's call (kept across the page loads she makes). */
const TALKED = 'vx-lab-talked'
const talked = () => { try { return sessionStorage.getItem(TALKED) === '1' } catch { return false } }
function bind(s: any) {
  w.__voxio = s
  let asked = false
  s.on('state', (st: string) => {
    state = st
    ;(window as any).__vxState = st
    log('state:', st)
    // Connected: map the site if it hasn't been (the launcher decides); a page load mid-mapping gets the progress back.
    if (!asked && (st === 'listening' || st === 'speaking')) {
      asked = true
      void w.__vxMapStart?.().then((r: any) => { if (r?.state === 'running') s.learning(r.progress ?? { fetched: 0, known: 0 }) })
    }
    if (learning && (st === 'listening' || st === 'speaking')) s.learning(learning.p)
  })
  // The cushion: the video is attached at once but shown only when it arrives smoothly; her voice starts then too
  // The island shows her face itself (the SDK hands it the video); only logged here
  if (cfg.face) s.on('agentVideo', () => log('face: video attached (hidden until smooth)'))
  if (cfg.face) s.on('agentVideoReady', (r: { ms: number; smooth: boolean }) => log('face: ready after ' + r.ms + 'ms' + (r.smooth ? '' : ' (not smooth: gave up waiting)')))
  s.on('resumed', () => log('resumed on', location.pathname))
  s.on('resumeFailed', () => log('resume failed: new conversation'))
  // Where each connect's time went: list, candidates, server's answer, connected, channel open; direct or relayed
  s.on('connectTiming', (c: { steps: { step: string; ms: number }[]; path: string; resumed: boolean }) =>
    log('connect' + (c.resumed ? ' (resume)' : '') + ':', c.steps.map((x) => x.step + ' ' + (x.ms / 1000).toFixed(2) + 's').join(' · '), '· path', c.path))
  s.on('transcript', (t: { text: string }) => {
    try { sessionStorage.setItem(TALKED, '1') } catch {}
    log('visitor said:', t.text)
  })
  // A loading line (the voicebot's, while a page loads) is logged as one: not her answer, and an eval doesn't count it
  s.on('reply', (r: { final: boolean; text: string; interrupted: boolean; node?: string }) => { if (r.final) log(r.node === 'page-loading' ? 'loading line:' : 'agent said:', (r.interrupted ? '(cut off) ' : '') + r.text) })
  s.on('webActionResult', (msg: any, status: string, result: any) =>
    log('action', msg?.action?.action, JSON.stringify(msg?.action?.target ?? msg?.action?.url ?? ''), '->', status, result?.reason ?? '', result?.detail ?? ''))
  s.on('error', (e: { code?: string; message?: string }) => log('error:', e?.code ?? '', e?.message ?? String(e)))
}
if (document.body) mount()
else document.addEventListener('DOMContentLoaded', mount, { once: true })
`,
)
const store = 'D:/vx/voice-bot-sdk/node_modules/.pnpm'
const esb = join(store, readdirSync(store).filter((d) => d.startsWith('esbuild@')).sort().pop()!, 'node_modules/esbuild/bin/esbuild')
execFileSync(process.execPath, [esb, entry, '--bundle', '--format=iife', '--target=es2020', `--outfile=${bundle}`, '--log-level=error'], {
  cwd: join(HERE, '..', '..'),
})

// 2. A real Chrome window.
const profile = join(HERE, process.env.VX_PROFILE || '.visit-profile')
const opts = {
  headless: check || args.includes('--headless'),
  bypassCSP: true,
  // Headless has no window: a laptop-sized page, so sites show their desktop menus (not the phone hamburger)
  // VX_VIEWPORT=390x844: a phone-sized window (to look at the island there)
  viewport: process.env.VX_VIEWPORT ? { width: +process.env.VX_VIEWPORT.split('x')[0]!, height: +process.env.VX_VIEWPORT.split('x')[1]! } : check || args.includes('--headless') ? { width: 1366, height: 768 } : null,
  permissions: ['microphone'],
  args: ['--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'],
}
let ctx: BrowserContext
try {
  ctx = await chromium.launchPersistentContext(profile, { ...opts, channel: 'chrome' })
} catch {
  ctx = await chromium.launchPersistentContext(profile, opts)
}

let micNoted = false
// 3a. A site can ban the microphone for every script on its pages (`Permissions-Policy: microphone=()`, poornima.edu.in):
// the browser then refuses it with no prompt ("mic-denied"). A site that installs Voxio allows it (`microphone=(self)`);
// this window stands in for that by dropping the ban from page responses, nothing else.
// Done on Chrome's own request (DevTools `Fetch` at the response stage), never by fetching the page again from Node:
// that request isn't a browser's, and bot protection (MakeMyTrip, Akamai) held it until the 30 s timeout
async function liftMicBan(p: Page): Promise<void> {
  try {
    const cdp = await ctx.newCDPSession(p)
    cdp.on('Fetch.requestPaused', async (e: any) => {
      try {
        const headers: { name: string; value: string }[] = e.responseHeaders ?? []
        const ban = headers.find((h) => /^(permissions|feature)-policy$/i.test(h.name) && /microphone/i.test(h.value))
        if (!ban) return await cdp.send('Fetch.continueResponse', { requestId: e.requestId })
        if (!micNoted) console.log(stamp(), `[visit] note: this site's own header blocks microphones (Permissions-Policy microphone=()). Lifted in this lab window so the call can hear you. A real install needs microphone=(self) on the site.`)
        micNoted = true
        await cdp.send('Fetch.continueResponse', {
          requestId: e.requestId,
          responseCode: e.responseStatusCode,
          responseHeaders: headers.filter((h) => !/^(permissions|feature)-policy$/i.test(h.name)),
        })
      } catch {
        await cdp.send('Fetch.continueRequest', { requestId: e.requestId }).catch(() => {})
      }
    })
    await cdp.send('Fetch.enable', { patterns: [{ resourceType: 'Document', requestStage: 'Response' }] })
  } catch (e) {
    console.log(stamp(), '[visit] could not watch for a microphone ban:', String(e).slice(0, 120))
  }
}

// 3. CORS for the voice server, inside this window only.
await ctx.route((u) => /(^|\.)voice\.voxio\.in$/.test(u.hostname), async (route) => {
  const req = route.request()
  const origin = req.headers()['origin'] ?? '*'
  const cors = {
    'access-control-allow-origin': origin,
    'access-control-allow-credentials': 'true',
    'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    'access-control-allow-headers': req.headers()['access-control-request-headers'] ?? '*',
    'access-control-expose-headers': '*',
    vary: 'Origin',
  }
  if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors })
  try {
    // Forwarded with Node's fetch, not route.fetch(): Playwright's first request to the voice server waited ~11 s on an
    // IPv6 (AAAA) lookup this machine's DNS never answers, and the SDK logged it as "ice servers 12 s". Measured
    // 2026-11-16: route.fetch #1 11.2 s, Node fetch 0.19 s, Chrome itself 0.13 s (visitors never had the delay)
    const t = performance.now()
    const res = await fetch(req.url(), {
      method: req.method(),
      headers: Object.fromEntries(Object.entries(await req.allHeaders()).filter(([k]) => !/^(host|content-length|connection|origin|referer)$/i.test(k) && !k.startsWith(':'))),
      body: req.method() === 'GET' || req.method() === 'HEAD' ? undefined : req.postDataBuffer() ?? undefined,
    })
    let body = Buffer.from(await res.arrayBuffer())
    // Every run: which ICE servers the voicebot hands out (URLs only, never the credentials)
    if (new URL(req.url()).pathname.endsWith('/rtc/ice-servers') && res.ok) {
      try {
        const j = JSON.parse(body.toString('utf8')) as { ice_servers?: { urls: string | string[] }[] }
        const all = (j.ice_servers ?? []).flatMap((s) => (Array.isArray(s.urls) ? s.urls : [s.urls]))
        console.log(stamp(), `[visit] ICE servers from the voicebot: ${all.join(' , ') || 'none'}`)
      } catch {}
    }
    if (directOnly && new URL(req.url()).pathname.endsWith('/rtc/ice-servers') && res.ok) {
      const j = JSON.parse(body.toString('utf8')) as { ice_servers?: { urls: string | string[] }[] }
      const urls = (s: { urls: string | string[] }) => (Array.isArray(s.urls) ? s.urls : [s.urls])
      j.ice_servers = (j.ice_servers ?? []).filter((s) => urls(s).every((u) => /^stun:/i.test(u)))
      console.log(stamp(), `[visit] --direct-only: relay removed, ICE servers left: ${j.ice_servers.flatMap(urls).join(' , ') || 'none'}`)
      body = Buffer.from(JSON.stringify(j))
    }
    // Every run: the addresses the server offers for the media (its answer's candidates)
    if (/\/rtc\/offer/.test(new URL(req.url()).pathname) && res.ok) {
      try {
        const sdp = String((JSON.parse(body.toString('utf8')) as { sdp?: string }).sdp ?? '')
        const cands = [...sdp.matchAll(/a=candidate:\S+ \d+ (\w+) \d+ (\S+) (\d+) typ (\w+)/g)].map((m) => `${m[4]} ${m[1]} ${m[2]}:${m[3]}`)
        console.log(stamp(), `[visit] server offers ${cands.length ? cands.join(' , ') : 'no candidates in its answer'}`)
      } catch {}
    }
    const ms = performance.now() - t
    if (ms > 1500) console.log(stamp(), `[visit] voice server slow: ${req.method()} ${new URL(req.url()).pathname} took ${(ms / 1000).toFixed(1)}s`)
    const headers = Object.fromEntries([...res.headers].filter(([k]) => !k.startsWith('access-control-') && !/^(content-encoding|content-length|transfer-encoding)$/i.test(k)))
    return route.fulfill({ status: res.status, headers: { ...headers, ...cors }, body })
  } catch (e) {
    console.log(stamp(), '[visit] voice server unreachable:', String(e).slice(0, 160))
    return route.abort()
  }
})

// 4. Mapping the site, on this machine, when a call connects (unless a fresh map is cached).
const MAP_FRESH_MS = 7 * 86_400_000
const MAX_PAGES = 150
const OUTLINE_MAX = 16000
const MENU_MAX = 3500
/** "About this site": what its home and about pages say, so she can explain who they are without opening pages. */
const ABOUT_MAX = 1400
const SITE_SECTION = '## The site\n\nNot mapped yet: work from the open page and the links on it.'
const mapsDir = join(HERE, '.maps')
const siteOrigin = new URL(target).origin
const mapFile = join(mapsDir, `${new URL(target).hostname.replace(/[^a-z0-9.-]/gi, '_')}.json`)
type Cached = { at: string; fetched: number; known: number; outline: string }
const readCached = (): Cached | null => {
  try {
    const c = JSON.parse(readFileSync(mapFile, 'utf8')) as Cached
    return Date.now() - Date.parse(c.at) < MAP_FRESH_MS ? c : null
  } catch {
    return null
  }
}
/**
 * Figures out of the outline: she reads them on the open page, never from the map, so the visitor sees them there.
 * Every number in a table row, amounts (₹ 95,000, Rs 5000), grouped numbers (1,40,000) and plain 5+ digit ones.
 * Applied when the outline is used, so maps cached before this are covered too.
 */
function noFigures(t: string): string {
  return t
    .split('\n')
    .map((line) => (line.includes(' | ') ? line.replace(/\d[\d,.]*/g, '…') : line))
    .join('\n')
    .replace(/(₹|\brs\.?\s?|\binr\s?)\s?[\d,]+(\.\d+)?|\b\d{1,3}(,\d{2,3})+\b|\b\d{5,}\b/gi, '[on the page]')
}

/** Her instructions with the outline in place of "not mapped yet". */
function withOutline(base: Record<string, unknown> | undefined, outline: string): Record<string, unknown> | undefined {
  outline = noFigures(outline)
  const c = structuredClone(base) as { nodes?: Record<string, { type?: string; parameters?: { system_prompt?: string } }> } | undefined
  const nav = c?.nodes && Object.values(c.nodes).find((n) => n.type === 'llm_webnavigation')
  const prompt = nav?.parameters?.system_prompt
  if (!nav || typeof prompt !== 'string' || !prompt.includes(SITE_SECTION)) {
    console.log(stamp(), '[visit] the customs prompt has no "## The site" section to fill: the map is not passed to her')
    return base
  }
  // Maps saved before the click-through rule said "use these paths with navigate".
  const text = outline.replace('Use these paths with navigate.', 'Menus give the click path and the page it leads to: send a path as ONE click with the whole path as its target ("A > B > C"); the menus open on the way.')
  nav.parameters!.system_prompt = prompt.replace(SITE_SECTION, `## The site\n\n${text}`)
  return c as Record<string, unknown>
}
type Progress = { fetched: number; known: number; etaS: number | null }
let job: { state: 'running' | 'done' | 'failed'; progress: Progress } | null = null
let cached = remap ? null : readCached()
if (cached) console.log(stamp(), `[visit] using the map from ${cached.at.slice(0, 10)} (${cached.fetched} pages). --remap to map again.`)

/** A PDF's text, first 30 pages (15 MB at most), for the mapper's document reading. */
async function readPdf(url: string): Promise<string | null> {
  const res = await fetch(url, { headers: { 'user-agent': 'VoxioBot/1.0 (+https://voxio.in/bot)' }, signal: AbortSignal.timeout(20_000) })
  if (!res.ok || Number(res.headers.get('content-length') ?? 0) > 15_000_000) return null
  const { extractText, getDocumentProxy } = await import('unpdf')
  const pdf = await getDocumentProxy(new Uint8Array(await res.arrayBuffer()))
  const { text } = await extractText(pdf, { mergePages: false })
  return (Array.isArray(text) ? text.slice(0, 30).join('\n') : String(text)) || null
}

/**
 * "About this site": the home page's and the about page's first lines, so she can say who they are and what a visitor
 * can do here in her own words (a tour, "what is this site"), instead of opening pages to find out. Not for figures.
 */
function aboutSite(map: any, path: (u: string) => string): string[] {
  const sections = (map.locations ?? []).filter((l: any) => l.kind === 'section' && !l.everyPage && !l.inferred && l.summary)
  const home = sections.filter((l: any) => path(l.url).replace(/[?#].*$/, '') === '/')
  const aboutUrl = sections.find((l: any) => /about/i.test(path(l.url)) || /^about/i.test(l.title ?? ''))?.url
  const about = aboutUrl ? sections.filter((l: any) => l.url === aboutUrl) : []
  const out: string[] = []
  let used = 0
  const add = (where: string, l: any) => {
    // The summary's own words, without the buttons after them (" · Read More")
    const text = String(l.summary).split(' · ')[0]!.replace(/\s+/g, ' ').trim().slice(0, 220)
    const line = `- ${where}${l.heading ? ` › ${l.heading}` : ''}: ${text}`
    // Template placeholder text says nothing about them (a site's About page can be all "Lorem ipsum")
    // Counters ("Years Of Academic Legacy: 0", "STUDENTS: 26000+") say nothing without their page: words only
    const words = text.replace(/\[on the page\]/g, '').match(/[A-Za-z]{3,}/g)?.length ?? 0
    if (!text || words < 6 || /lorem ipsum/i.test(text) || (used += line.length + 1) > ABOUT_MAX) return
    out.push(line)
  }
  // The about page gets its share even when the home page has a lot to say
  for (const l of home.slice(0, about.length ? 4 : 6)) add('Home', l)
  for (const l of about.slice(0, 3)) add('About', l)
  return out.length
    ? [`About this site: what its own pages say. Use it to explain who they are and what a visitor can do here, in your own words; not for figures.`, ...out]
    : []
}

async function buildOutline(map: any): Promise<string> {
  const { initialVolatility } = await import('../../src/lib/sitemap/mapper/versioned.ts')
  const path = (u: string) => {
    try {
      const x = new URL(u)
      return x.hostname.replace(/^www\./, '') === new URL(siteOrigin).hostname.replace(/^www\./, '') ? x.pathname + x.search : u
    } catch {
      return u
    }
  }
  const lines: string[] = [`Mapped ${new Date().toISOString().slice(0, 10)}: ${map.coverage.fetched} pages read of ${map.coverage.discovered.total} found. [live]: always read on the page.`]
  lines.push('', ...aboutSite(map, path))
  const { menuPlace, homeMenu, siteHasSearch } = await import('../../src/lib/sitemap/mapper/routes.ts')
  const menu: string[] = []
  // Each line says where the menu sits: the footer is a long scroll away, so a person (and she) uses it last
  let where = ''
  const walk =(nodes: any[], trail: string[]) => {
    for (const n of nodes) {
      const t = [...trail, n.label]
      if (n.url) {
        menu.push(`- ${where}${t.join(' > ')}: ${path(n.url)}`)
      }
      if (n.children?.length) walk(n.children, t)
    }
  }
  // The menu on the most pages first: that is the site's own menu, not one department's (SKIT's CSE menu came first
  // and filled the budget, so the main menu never reached her)
  // A sidebar menu on a few pages is one section's (a department's), not the site's: left out, "Pages" has its pages
  const fetchedN = map.coverage?.fetched ?? 0
  const siteWide = (m: any) => m.region !== 'aside' || (m.pages ?? 0) >= fetchedN * 0.3
  // Top menus first, then side menus, the footer last (by how often they show within each)
  const placeOrder = { top: 0, side: 1, footer: 2, home: 3 } as const
  const ordered = [...(map.menus ?? [])].filter(siteWide).sort((a: any, b: any) => placeOrder[menuPlace(a)] - placeOrder[menuPlace(b)] || (b.pages ?? 0) - (a.pages ?? 0))
  for (const m of ordered) {
    where = menuPlace(m) === 'footer' ? '[footer] ' : menuPlace(m) === 'side' ? '[side menu] ' : '[top] '
    walk(m.nodes ?? [], [])
  }
  // The home page's own banners and tiles: the way in a person sees first
  const homePage = (map.pages ?? []).find((p: any) => p.info && path(p.url).replace(/[?#].*$/, '') === '/')
  // Categories and brands first (they are how a person finds their way), single products after
  const isProduct = (u: string) => /\/(products?|p|item)\//i.test(path(u))
  const homeNodes = homePage ? homeMenu(homePage.info.links ?? []).nodes : []
  const homeLines = [...homeNodes.filter((n) => !isProduct(n.url!)), ...homeNodes.filter((n) => isProduct(n.url!))].slice(0, 40).map((n) => `- "${n.label}": ${path(n.url!)}`)
  const searchable = siteHasSearch(map.locations ?? [], map.menus ?? [])
  const menuLines: string[] = []
  let used = 0
  for (const m of new Set(menu)) {
    if ((used += m.length + 1) > MENU_MAX) break
    menuLines.push(m)
  }
  // What the site itself states about admissions being open: a notice can be hidden on a laptop screen (a phone-only
  // ticker) or sit on a portal in another tab, where she can't read it. Statements, not figures; she quotes them with the source
  const notices = new Map<string, string>()
  for (const l of map.locations ?? []) {
    for (const t of String(l.terms ?? '').split('\n')) {
      const s = t.replace(/\s+/g, ' ').trim()
      if (s.length < 20 || s.length > 200 || s.includes(' | ')) continue
      if (!/\b(admissions?|applications?)\b/i.test(s) || !/\b(closed|open|last date|deadline|apply by|extended)\b/i.test(s)) continue
      if (!notices.has(s.toLowerCase())) notices.set(s.toLowerCase(), `- "${s}" (${path(l.url)})`)
      if (notices.size >= 5) break
    }
    if (notices.size >= 5) break
  }
  if (notices.size) lines.push('', 'What the site states about admissions (quote it with where it is from; it may not show on every screen):', ...[...notices.values()].map(noFigures))
  // The way to go: the one that moves the screen least, so they keep track of where they are (the user's rule)
  lines.push(
    '',
    `HOW TO GET SOMEWHERE: take the way that moves the screen least, so they can follow it. In order: a [top] menu; a link already on screen, or a banner or tile on the home page (below); ${searchable ? "the site's search, picking the match from its suggestions; " : ''}a [side menu]; a [footer] link only when nothing else leads there. Go straight to an address (navigate) only when they ask you to go quickly or directly.`,
  )
  if (menuLines.length) lines.push('', 'Menus (where it is, path: its page). To open one, ONE click with the whole path and its page: {"action": "click", "target": "Products > Pricing", "url": "/pricing"}; the menus open on the way:', ...menuLines)
  if (homeLines.length) lines.push('', 'On the home page (banners and tiles, top to bottom: "its words": its page):', ...homeLines)
  const byUrl = new Map<string, any[]>()
  for (const l of map.locations ?? []) {
    if (l.kind === 'offsite') continue
    const k = path(l.url)
    byUrl.set(k, [...(byUrl.get(k) ?? []), l])
  }
  // Headings on most pages are the footer or sidebar, not what the page is about.
  const onPages = new Map<string, number>()
  let read = 0
  for (const locs of byUrl.values()) {
    const hs = new Set(locs.filter((l) => l.kind === 'section').map((l) => l.heading))
    if (hs.size) read++
    for (const h of hs) onPages.set(h, (onPages.get(h) ?? 0) + 1)
  }
  const common = (h: string) => read > 5 && (onPages.get(h) ?? 0) > read * 0.25
  lines.push('', 'Pages (path "title": what is on it). To find where something is (a fee table, eligibility, a form), look here: open that page and scroll_to that section:')
  // The tail every title repeats ("- SKIT Jaipur - NAAC A++ Grade Accredited, Best Engineering College…", 90
  // characters) is cut: on SKIT it filled the budget after 42 of 150 pages, and the fee page was never listed
  const tails = new Map<string, number>()
  for (const locs of byUrl.values()) {
    const t = String(locs[0].title ?? '')
    const i = t.search(/ [-|–] /)
    if (i > 0) tails.set(t.slice(i), (tails.get(t.slice(i)) ?? 0) + 1)
  }
  const [tail, tailN] = [...tails].sort((a, b) => b[1] - a[1])[0] ?? ['', 0]
  const titled = [...tails.values()].reduce((a, b) => a + b, 0)
  const titleOf = (t: string) => (tailN >= 5 && tailN > titled * 0.3 && t.endsWith(tail) && t.length > tail.length ? t.slice(0, -tail.length) : t).trim()
  // Most important first: the pages most other pages link to (the site's header and footer: SKIT's B.Tech admission
  // page, fee table and all, is linked from 98 pages), then pages read before pages only linked to, then shallow ones.
  // Not the menus the mapper found: on SKIT those were department sidebars, and the main menu wasn't among them
  const inbound = new Map<string, number>()
  for (const pg of map.pages ?? []) {
    for (const k of new Set<string>((pg.info?.links ?? []).map((l: any) => path(String(l.url ?? l.href ?? l))))) inbound.set(k, (inbound.get(k) ?? 0) + 1)
  }
  const depth = (u: string) => u.split('/').filter(Boolean).length
  const rank = (u: string, locs: any[]) => [-(inbound.get(u) ?? 0), locs.some((l) => l.kind === 'section') ? 0 : 1, depth(u)]
  const order = [...byUrl].sort((a, b) => {
    const x = rank(a[0], a[1])
    const y = rank(b[0], b[1])
    return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]
  })
  for (const [u, locs] of order) {
    const what = locs
      .filter((l) => (l.kind === 'section' || l.kind === 'document') && !common(l.heading))
      .slice(0, 8)
      .map((l) => {
        const tab = l.state?.length ? ` (open "${l.state.map((x: any) => x.name).join('" > "')}")` : ''
        const live = initialVolatility(l) === 'live' ? ' [live]' : ''
        return `${l.kind === 'document' ? 'PDF ' : ''}${l.heading}${tab}${live}`
      })
    lines.push(`- ${u} "${titleOf(String(locs[0].title ?? ''))}"${what.length ? `: ${what.join('; ')}` : ''}`)
  }
  let out = noFigures(lines.join('\n'))
  if (out.length > OUTLINE_MAX) out = out.slice(0, out.lastIndexOf('\n', OUTLINE_MAX)) + '\n(more pages not listed)'
  return out
}

const tell = (p: Progress | null, done = false) => {
  for (const pg of ctx.pages()) void pg.evaluate(([p, d]) => (window as any).__vxLearning?.(p, d), [p, done] as const).catch(() => {})
}
async function startMapping(): Promise<unknown> {
  if (cached) return { state: 'ready' }
  if (job) return job
  job = { state: 'running', progress: { fetched: 0, known: 0, etaS: null } }
  console.log(stamp(), `[visit] mapping ${siteOrigin} (up to ${MAX_PAGES} pages)…`)
  tell(job.progress)
  void (async () => {
    try {
      const { mapSite } = await import('../../src/lib/sitemap/mapper/map.ts')
      const map = await mapSite(siteOrigin, {
        maxPages: MAX_PAGES,
        // The prospectus, fee and scholarship PDFs: many universities answer only there.
        readDocument: readPdf,
        docReads: 8,
        stageMs: 3000,
        firstStagePages: 1,
        onStage: (_partial: unknown, p: { fetched: number; known: number; elapsedMs: number }) => {
          const total = Math.min(p.known, MAX_PAGES)
          const etaS = p.fetched > 3 ? Math.round(((p.elapsedMs / p.fetched) * Math.max(0, total - p.fetched)) / 1000) : null
          job!.progress = { fetched: p.fetched, known: total, etaS }
          tell(job!.progress)
          console.log(stamp(), `[visit] mapping: ${p.fetched} of ${total} pages${etaS ? `, ~${Math.round(etaS / 60)} min left` : ''}`)
        },
      })
      const outline = await buildOutline(map)
      cached = { at: new Date().toISOString(), fetched: map.coverage.fetched, known: map.coverage.discovered.total, outline }
      mkdirSync(mapsDir, { recursive: true })
      writeFileSync(mapFile, JSON.stringify(cached, null, 2))
      // The raw map beside it, to see why the outline says what it says (menus, sections per page)
      writeFileSync(mapFile.replace(/\.json$/, '.raw.json'), JSON.stringify(map))
      job.state = 'done'
      console.log(stamp(), `[visit] mapped: ${cached.fetched} pages read, ${map.locations.length} places. Saved to ${mapFile}`)
      const next = withOutline(customs, outline)
      if (next) {
        customs = next
        await ctx.addInitScript({ content: `if (window.__VX_VISIT) window.__VX_VISIT.customs = ${JSON.stringify(next)}` })
      }
      tell(null, true)
      if (next) for (const pg of ctx.pages()) await pg.evaluate((c) => (window as any).__vxRestart?.(c), next).catch(() => {})
    } catch (e) {
      job!.state = 'failed'
      console.log(stamp(), '[visit] mapping failed:', String(e).slice(0, 200))
      tell(null)
    }
  })()
  return job
}
await ctx.exposeBinding('__vxMapStart', () => startMapping())

// A fresh map already: she starts the call knowing the site.
// A cached map's outline is rebuilt from the full map saved beside it, so outline changes (the route order, where each
// menu sits, the home page's links) reach maps cached before them without mapping again
if (cached) {
  try {
    const raw = JSON.parse(readFileSync(mapFile.replace(/\.json$/, '.raw.json'), 'utf8'))
    cached.outline = await buildOutline(raw)
  } catch {
    // no full map saved: the cached outline as it is
  }
  customs = withOutline(customs, cached.outline)
}
// --outline: print what she is told about the site (from the cached map) and stop. No browser, no call.
if (args.includes('--outline')) {
  console.log(cached ? noFigures(cached.outline) : '[visit] no cached map for this site (run without --outline to map it)')
  process.exit(0)
}
if (face) {
  // The avatar server needs a model on the stt config; the face keys as the website's /webnav sends them
  const stt = (customs as any)?.stt_id
  customs = {
    ...(customs ?? {}),
    ...(stt && !stt.model && stt.service === 'soniox' ? { stt_id: { ...stt, model: 'stt-rt-v4' } } : {}),
    ...(stt && !stt.model && stt.service === 'deepgram-streaming' ? { stt_id: { ...stt, model: 'nova-3' } } : {}),
    'lipsync-model': 'wav2lip',
    'lipsync-quality': 'low',
    // The cushion: voice and face start together once the browser says the video is smooth (this machine's SDK)
    'lipsync-client-ready': true,
    faces: [{ uuid: face, label: 'main', usage: 'The host. Held for the whole call.' }],
  }
  console.log(stamp(), '[visit] face: on (wav2lip, low)')
}
const userKey = process.env.VOXIO_USER_KEY ?? (face ? process.env.VOXIO_USER_API_KEY : undefined)
// --buffer <ms>: playout buffer on her voice and face (0 = the browser's own). Default 500 with a face.
const playoutMs = Number(flag('buffer') ?? 500)
if (face) console.log(stamp(), `[visit] playout buffer: ${playoutMs ? playoutMs + ' ms' : "the browser's own"}`)
const cfg = { flowKey, environment, indicator, ...(customs ? { customs } : {}), ...(userKey ? { userKey } : {}), ...(face ? { face: true, playoutMs } : {}) }
// Top window only: the site's iframes don't get a second button.
const script = `if (window.top === window) { window.__VX_VISIT = ${JSON.stringify(cfg)};\n${readFileSync(bundle, 'utf8')}\n}`

// What she is sent each turn: the page text's size, logged (and kept for --eval), so a wrong answer can be traced.
await ctx.addInitScript({
  content: `if (window.top === window) (() => {
  const send = RTCDataChannel.prototype.send
  // A click or navigate that loads a page never reports its result here (the page is gone first): log it from the
  // "navigating" message the page sends as it goes, with the action it belongs to
  const asked = new Map()
  const create = RTCPeerConnection.prototype.createDataChannel
  RTCPeerConnection.prototype.createDataChannel = function (...args) {
    const ch = create.apply(this, args)
    ch.addEventListener('message', (e) => {
      try {
        const m = JSON.parse(e.data)
        const a = m && (m.type === 'web_action' ? m : null)
        if (a && a.id) {
          asked.set(a.id, a.action || a)
          const x = a.action || {}
          console.log('[vx] asked ' + (x.action || 'step') + ' ' + JSON.stringify(x.target || x.url || (x.actions ? x.actions.length + ' steps' : '')))
        }
      } catch {}
    })
    return ch
  }
  RTCDataChannel.prototype.send = function (data) {
    try {
      if (typeof data === 'string' && data.includes('"navigating"')) {
        const m = JSON.parse(data)
        if (m && m.type === 'navigating') {
          const a = asked.get(m.id) || {}
          console.log('[vx] action ' + (a.action || 'step') + ' ' + JSON.stringify(a.target || a.url || '') + ' -> ok (page loading)')
        }
      }
      if (typeof data === 'string' && data.includes('"text"')) {
        const m = JSON.parse(data)
        const snap = m && (m.text ? m : m.web_context || m.snapshot || m.page)
        if (snap && Array.isArray(snap.text)) {
          const text = snap.text.map((l) => (typeof l === 'string' ? l : l.text)).join('\\n')
          window.__vxLastSent = text
          console.log('[vx] page sent: ' + snap.text.length + ' lines, ' + text.length + ' chars, ready ' + snap.ready)
          // For the session log: exactly what she got, and what the visitor had on screen at that moment
          if (text !== window.__vxLastDumped) {
            window.__vxLastDumped = text
            const vh = innerHeight
            const seen = new Set()
            const screen = []
            for (const el of document.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,tr,dt,dd,caption,label,button,a')) {
              const r = el.getBoundingClientRect()
              if (r.bottom < 0 || r.top > vh || !r.width || !r.height) continue
              if (el.parentElement && el.parentElement.closest('p,li,tr,a,button')) continue
              const t = (el.tagName === 'TR' ? [...el.cells].map((c) => c.innerText.trim()).join(' | ') : el.innerText).replace(/\\s+/g, ' ').trim()
              if (t && !seen.has(t)) { seen.add(t); screen.push(t.slice(0, 300)) }
            }
            const sent = snap.text.map((l) => (typeof l === 'string' ? l : (l.within ? '[' + l.within + '] ' : '') + l.text))
            console.log('[vx-dump] ' + JSON.stringify({ url: location.pathname, scrollY: Math.round(scrollY), sent, screen }))
          }
        }
      }
    } catch {}
    return send.call(this, data)
  }
})()`,
})
// The island's status as it changes ("Loading the page…", "Reading the page…"), for the console and the log
await ctx.addInitScript({
  content: `if (window.top === window) (() => {
  let last = ''
  // When the page itself was ready (DOM built, then everything loaded), next to what she said and when
  const since = (ms) => (ms / 1000).toFixed(1) + 's after the address changed'
  document.addEventListener('DOMContentLoaded', () => console.log('[vx] site: page ready (DOM built) ' + since(performance.now())))
  addEventListener('load', () => console.log('[vx] site: page fully loaded ' + since(performance.now())))
  // Each sentence of hers as the caption reaches its end (the caption runs with her voice, word by word)
  let said = '', n = 0
  setInterval(() => {
    const ox = document.querySelector('voxio-overlay')?.shadowRoot?.querySelector('.ox')
    const shown = (ox?.textContent || '').trim()
    if (!shown || shown === said) return
    if (!shown.startsWith(said)) { said = ''; n = 0 }
    // Ends only where a stop meets a space or the end: "B.Tech" and "1.43" are not two sentences
    const whole = (t) => { const p = t.split(/(?<=[.!?।])\\s+/); return /[.!?।]$/.test(t) ? p : p.slice(0, -1) }
    const done = whole(shown)
    const before = whole(said).length
    for (const s of done.slice(before)) console.log('[vx] she says (sentence ' + ++n + '): ' + s.trim())
    said = shown
  }, 100)
  setInterval(() => {
    const isl = document.querySelector('voxio-overlay')?.shadowRoot?.querySelector('.isl')
    if (!isl) return
    const v = isl.getAttribute('data-v') || ''
    const st = (isl.querySelector('.st')?.textContent || '').trim()
    const now = v + '|' + st
    if (now === last) return
    last = now
    if (v === 'off') return
    console.log('[vx] island: ' + v + (st && v !== 'listening' && v !== 'speaking' ? ' "' + st + '"' : ''))
  }, 100)
})()`,
})
// --eval / --connect-test: a silent microphone, so no audio is sent to be transcribed.
if (evalFile || connectTest) {
  await ctx.addInitScript({
    content: `if (window.top === window) navigator.mediaDevices.getUserMedia = async () => new AudioContext().createMediaStreamDestination().stream`,
  })
}

// 5. The button on every page, before the site's scripts.
await ctx.addInitScript({ content: script })
const page = ctx.pages()[0] ?? (await ctx.newPage())
ctx.on('page', (p) => {
  void liftMicBan(p)
  watch(p)
})
await liftMicBan(page)
watch(page)
// The session log: every page as she got it, beside what was on the visitor's screen (the console shows only sizes)
const logsDir = join(HERE, 'logs')
mkdirSync(logsDir, { recursive: true })
const sessionLog = join(logsDir, `${new URL(target!).hostname}-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.log`)
let dumps = 0
console.log(stamp(), `[visit] session log (what she was sent, what was on screen): ${sessionLog}`)
/** The island's loading or reading status and when it began (kept across page loads: Node sees both pages). */
let busyState: { v: string; at: number } | null = null
/** Her recent loading lines, so their sentences are logged as loading lines when she says them. */
const loadingLines: string[] = []
function watch(p: typeof page) {
  p.on('console', (m) => {
    let t = m.text()
    // Her loading lines ("The page is loading", "Let me read the page"): said aloud, marked as such when heard
    if (t.startsWith('[vx] loading line:')) loadingLines.push(t.slice(18).trim())
    const heard = t.match(/^\[vx\] she says \(sentence \d+\): (.*)$/)
    if (heard && loadingLines.slice(-4).some((l) => l.includes(heard[1]!))) t = `[vx] she says (loading line): ${heard[1]}`
    if (t.startsWith('[vx-dump] ')) {
      try {
        const d = JSON.parse(t.slice(10)) as { url: string; scrollY: number; sent: string[]; screen: string[] }
        dumps++
        const at = stamp()
        appendFileSync(sessionLog, [
          `\n===== #${dumps} ${at} ${d.url} (scrolled ${d.scrollY}px) =====`,
          `--- SENT TO HER (${d.sent.length} lines) ---`, ...d.sent,
          `--- ON THE VISITOR'S SCREEN (${d.screen.length} lines) ---`, ...d.screen, '',
        ].join('\n'))
        console.log(stamp(), `[vx] page log #${dumps} written`)
      } catch {}
      return
    }
    // Her words and the visitor's go in the session log too, so a page entry can be read next to what was said
    if (/^\[vx\] (agent said|loading line|visitor said|asked|action|state: |resumed|island: |page sent|site: |she says|connect)/.test(t)) appendFileSync(sessionLog, `${stamp()} ${t}\n`)
    // Everything else the page prints (the site's own and the SDK's warnings and errors): logged too, marked by kind
    if (!t.startsWith('[vx]')) {
      console.log(stamp(), `[page ${m.type()}]`, t.length > 2000 ? t.slice(0, 2000) + ` … (${t.length} chars)` : t)
      return
    }
    events.push({ at: Date.now(), text: t })
    // How long "Loading the page…" and "Reading the page…" stayed up, from the island's own status
    const isl = t.match(/^\[vx\] island: (\w+)/)
    if (isl) {
      const v = isl[1]!
      if (busyState && v !== busyState.v) {
        const line = `[vx] island: ${busyState.v} ended after ${((Date.now() - busyState.at) / 1000).toFixed(1)}s`
        console.log(stamp(), line)
        appendFileSync(sessionLog, `${stamp()} ${line}\n`)
      }
      busyState = v === 'resuming' || v === 'reading' || v === 'reconnecting' ? (busyState?.v === v ? busyState : { v, at: Date.now() }) : null
    }
    if (!evalFile || !t.startsWith('[vx] page sent')) console.log(stamp(), t)
  })
  // Every uncaught error on the page, with where it came from (not only ours: a site's script error can break a click)
  p.on('pageerror', (e) => console.log(stamp(), '[page error]', e.message, (e.stack ?? '').split('\n').slice(1, 4).join(' | ')))
  p.on('requestfailed', (r) => console.log(stamp(), '[page request failed]', r.method(), r.url().slice(0, 300), r.failure()?.errorText ?? ''))
  p.on('framenavigated', (f) => {
    if (f === p.mainFrame()) console.log(stamp(), '[visit] page:', f.url())
  })
}
console.log(stamp(), `[visit] opening ${target} (${indicator}).${check ? '' : ' Close the window to finish.'}`)
await page.goto(target, { waitUntil: 'domcontentloaded' }).catch((e) => console.log(stamp(), '[visit] could not open:', String(e).slice(0, 160)))
if (evalFile) await runEval(evalFile)
if (connectTest) {
  // No ICE cache from an earlier run: the server's list (and --direct-only) must apply
  await page.evaluate(() => { try { for (const st of [sessionStorage, localStorage]) for (const k of Object.keys(st)) if (/ice/i.test(k)) st.removeItem(k) } catch {} })
  const t0 = Date.now()
  await page.waitForFunction(() => !!document.querySelector('voxio-voice-button'), null, { timeout: 30000 })
  await page.evaluate(() => (document.querySelector('voxio-voice-button') as any).start())
  await page.evaluate(() => (window as any).__voxio?.mute?.(true)).catch(() => {})
  // The island while connecting (the face's place held by a loading face)
  if (face) setTimeout(() => void page.screenshot({ path: join(HERE, 'logs', `face-connecting-${Date.now().toString(36)}.png`) }).catch(() => {}), 1500)
  const seen = (re: RegExp) => events.find((e) => e.at >= t0 && re.test(e.text))
  const until = Date.now() + 45000
  while (Date.now() < until && !(seen(/agent said/) && seen(/\[vx\] connect/)) && !seen(/error|failed/i)) await new Promise((d) => setTimeout(d, 250))
  const conn = seen(/\[vx\] connect/)
  const hello = seen(/agent said/)
  console.log(stamp(), `[visit] connect-test: ${conn ? conn.text.replace(/^\[vx\] /, '') : 'did not connect'}${hello ? ` · greeting ${((hello.at - t0) / 1000).toFixed(1)}s after start` : ''}${directOnly ? ' · (direct only)' : ''}`)
  if (face) {
    // The face: its video element showing real frames, and a screenshot of the window
    const shown = await page.waitForFunction(() => { const islandFace = () => { for (const n of document.querySelectorAll('*')) { const v = (n as any).shadowRoot?.querySelector?.('.isl .fc video') as HTMLVideoElement | null; if (v) return { v, shown: !!(n as any).shadowRoot.querySelector('.isl.fready') } } return null }; const f = islandFace(); return !!f && f.shown && f.v.videoWidth > 0 && f.v.currentTime > 0.5 }, null, { timeout: 30000 }).then(() => true, () => false)
    const info = await page.evaluate(() => { const islandFace = () => { for (const n of document.querySelectorAll('*')) { const v = (n as any).shadowRoot?.querySelector?.('.isl .fc video') as HTMLVideoElement | null; if (v) return { v, shown: !!(n as any).shadowRoot.querySelector('.isl.fready') } } return null }; const v = islandFace()?.v ?? null; const r = v?.getBoundingClientRect(); return v ? { w: v.videoWidth, h: v.videoHeight, t: +v.currentTime.toFixed(1), box: r ? `${Math.round(r.width)}x${Math.round(r.height)} at ${Math.round(r.left)},${Math.round(r.top)}` : null } : null })
    const shot = join(HERE, 'logs', `face-${Date.now().toString(36)}.png`)
    await page.screenshot({ path: shot }).catch(() => {})
    setTimeout(() => void page.screenshot({ path: shot.replace('.png', '-later.png') }).catch(() => {}), 3000)
    // VX_HIST=1: then open the history panel and shoot that too
    if (process.env.VX_HIST) setTimeout(() => void page.evaluate(() => { for (const n of document.querySelectorAll('*')) { const b = (n as any).shadowRoot?.querySelector?.('.isl button.hist') as HTMLButtonElement | null; if (b) { b.click(); return } } }).then(() => new Promise((r) => setTimeout(r, 600))).then(() => page.screenshot({ path: shot.replace('.png', '-hist.png') })).catch(() => {}), 4500)
    // Per second for 14 s from here (her first words): the face's receive stats in this real Chrome
    if (process.env.VX_JB) await page.evaluate((j) => { (window as any).__VX_JB = j }, process.env.VX_JB)
    const rows = await page.evaluate(async () => {
      const pc = (window as any).__voxio?.pc as RTCPeerConnection | undefined
      const islandFace = () => { for (const n of document.querySelectorAll('*')) { const v = (n as any).shadowRoot?.querySelector?.('.isl .fc video') as HTMLVideoElement | null; if (v) return { v, shown: !!(n as any).shadowRoot.querySelector('.isl.fready') } } return null }
      const v = islandFace()?.v ?? null
      if (!pc || !v) return ['no pc or video']
      // VX_JB=ms: a larger playout buffer on both her audio and video (kept in sync), to test the cushion
      const jb = Number((window as any).__VX_JB || 0)
      if (jb) for (const r of pc.getReceivers()) try { (r as any).jitterBufferTarget = jb } catch {}
      let shown = 0, last = 0, maxGap = 0
      const tick = (now: number) => { shown++; if (last) maxGap = Math.max(maxGap, now - last); last = now; v.requestVideoFrameCallback(tick) }
      v.requestVideoFrameCallback(tick)
      const out: string[] = []
      let aPrev: any = null
      let prev: any = null
      // Are her voice and face one stream to Chrome (same msid)? Only then does Chrome keep them in sync.
      const msid = (pc.remoteDescription?.sdp ?? '').split(String.fromCharCode(10)).filter((l) => /^(m=|a=msid:)/.test(l)).map((l) => l.slice(0, 60)).join(' | ')
      const out0 = 'sdp: ' + msid
      for (let i = 0; i < 14; i++) {
        await new Promise((r) => setTimeout(r, 1000))
        let x: any = null
        ;(await pc.getStats()).forEach((r: any) => { if (r.type === 'inbound-rtp' && r.kind === 'video') x = r })
        if (!x) continue
        let a: any = null
        ;(await pc.getStats()).forEach((r: any) => { if (r.type === 'inbound-rtp' && r.kind === 'audio') a = r })
        const ajb = a && aPrev && a.jitterBufferEmittedCount > aPrev.jitterBufferEmittedCount ? Math.round(((a.jitterBufferDelay - aPrev.jitterBufferDelay) / (a.jitterBufferEmittedCount - aPrev.jitterBufferEmittedCount)) * 1000) : 0
        const vPlay = x.estimatedPlayoutTimestamp, aPlay = a?.estimatedPlayoutTimestamp
        const sync = vPlay && aPlay ? `playout v-a ${Math.round(vPlay - aPlay)}ms` : 'playout n/a'
        aPrev = a
        const d = (k: string) => (prev ? (x[k] ?? 0) - (prev[k] ?? 0) : 0)
        const jb = d('jitterBufferEmittedCount') ? Math.round((d('jitterBufferDelay') / d('jitterBufferEmittedCount')) * 1000) : 0
        out.push(`${String(i + 1).padStart(2)}s shown ${String(shown).padStart(2)} maxGap ${String(Math.round(maxGap)).padStart(3)}ms decoded ${String(d('framesDecoded')).padStart(2)} freezes +${d('freezeCount')} lost +${d('packetsLost')} nack +${d('nackCount')} kbps ${Math.round((d('bytesReceived') * 8) / 1000)} qp/f ${d('framesDecoded') ? Math.round(d('qpSum') / d('framesDecoded')) : 0} jb ${jb}ms audio-jb ${ajb}ms ${sync} ${(window as any).__vxState ?? ''}`)
        prev = x; shown = 0; maxGap = 0; last = 0
      }
      return [out0, ...out]
    })
    for (const r of rows) console.log(stamp(), '[visit] face-stats', r)
    console.log(stamp(), `[visit] connect-test face: ${shown ? 'showing' : 'NOT showing'} ${JSON.stringify(info)} · screenshot ${shot}`)
  }
  await page.evaluate(() => (document.querySelector('voxio-voice-button') as any).stop()).catch(() => {})
  await ctx.close()
  process.exit(conn ? 0 : 1)
}
if (check) {
  await page.waitForTimeout(4000)
  const r = await page.evaluate(() => {
    const b = document.querySelector('voxio-voice-button') as (HTMLElement & { session?: unknown }) | null
    return { button: !!b, session: !!b?.session, title: document.title }
  })
  console.log(stamp(), '[visit] check:', JSON.stringify(r))
  // --check --map: run the mapping as a connected call would, without a call.
  if (args.includes('--map')) {
    await page.evaluate(() => (window as any).__vxMapStart())
    const now = () => job as { state: string } | null // set by startMapping, which TS can't follow
    while (now()?.state === 'running') await new Promise((d) => setTimeout(d, 1000))
    console.log(stamp(), '[visit] map:', now()?.state ?? (cached ? 'cached' : 'none'))
  }
  await page.screenshot({ path: join(HERE, 'gui', 'shots', 'visit-check.png') })
  await ctx.close()
  process.exit(r.button && r.session ? 0 : 1)
}
await new Promise<void>((done) => ctx.on('close', () => done()))

// ── --eval: typed questions in a real call ──
/**
 * One eval question. A pass needs ALL of:
 * - answered: a sentence she said matches `say` (the figure or fact asked for)
 * - right place: `path` matches where she ended (or `stay`: she did not leave the page)
 * - `reach`: the action that takes them there worked (an "-> ok" action matching it), e.g. the apply portal
 * - `show`: a highlight or scroll_to on the page worked (the visitor sees the figure on the site)
 * - no repeated step: the same action twice in one question means she lost track
 * - spoken, not read: no table pipes or "(the row shows" in her words
 * - in time: the answer came within `maxSeconds` (default 25s)
 * - not silent: she said something to the visitor, not only what she was doing ("Opening the page")
 * - own words: no run of COPY_RUN words copied from the page's text (she explains, she doesn't read it out)
 * - no sentence she already said in an earlier question (every reply adds something)
 * - `ack`: her first reply acknowledges the person (e.g. they said they are new here)
 * - `offer`: she ends with a next step or a question
 * Warnings (shown, not failing): jumped by URL instead of clicking, answer over 60 words, a failed action she recovered from.
 */
type EvalQ = { q: string; start?: string; path?: string; say?: string; stay?: boolean; reach?: string; maxSeconds?: number; notSay?: string; sayAlso?: string; show?: boolean; ack?: string; offer?: boolean }
async function runEval(file: string): Promise<void> {
  // Declared in here: runEval is called by top-level code above these lines
  /** Words in a row from the page that count as reading it out. */
  const COPY_RUN = 10
  const wordsOf = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean)
  /** The longest run of her words that appears word for word in the page text. */
  function copiedRun(said: string, pageText: string): number {
    const page = ` ${wordsOf(pageText).join(' ')} `
    const w = wordsOf(said)
    let best = 0
    for (let i = 0; i < w.length; i++) {
      let n = best + 1
      while (i + n <= w.length && page.includes(` ${w.slice(i, i + n).join(' ')} `)) best = n++
    }
    return best
  }
  const OFFER = /\?\s*$|(want me to|shall i|should i|would you like|i can (also )?(show|open|take|walk)|let me know)/i
  const sleep = (ms: number) => new Promise((d) => setTimeout(d, ms))
  const since = (i: number) => events.slice(i).map((e) => e.text)
  const waitFor = async (ok: () => boolean, ms: number) => {
    const end = Date.now() + ms
    while (Date.now() < end && !ok()) await sleep(300)
    return ok()
  }
  const state = () => [...events].reverse().find((e) => e.text.startsWith('[vx] state:'))?.text.slice(12) ?? ''
  const lastAt = (re: RegExp) => [...events].reverse().find((e) => re.test(e.text))?.at ?? 0
  /**
   * Done when she has said something, her voice stopped `quiet` ms ago, and nothing is pending (no page load, no
   * action running). Long replies flip speaking/listening per sentence, so this watches her voice, not every event.
   */
  const done = async (from: number, quiet = 6000, max = 90_000, afterPage = 25_000) => {
    const end = Date.now() + max
    while (Date.now() < end) {
      const log = since(from)
      const said = log.some((t) => t.startsWith('[vx] agent said:'))
      const voiceAt = Math.max(lastAt(/^\[vx\] (state: speaking|agent said:)/), lastAt(/^\[vx\] (asked|action|resumed|state: connecting)/), lastAt(/^\[visit\] page:/))
      const loading = state() === 'connecting'
      // A page load or an action is her cue to speak again: after one, wait for her next sentence (her reply to the
      // new page takes a model call and a voice), up to `afterPage` ms, before calling it done. An action asked for
      // counts too: a menu-path click spends seconds opening menus before the page starts to load
      const cueAt = Math.max(lastAt(/^\[vx\] (asked|resumed|action )/), lastAt(/^\[visit\] page:/))
      const spokeSince = lastAt(/^\[vx\] agent said:/) > cueAt
      const quietFor = spokeSince ? quiet : afterPage
      if (said && !loading && state() !== 'speaking' && Date.now() - voiceAt > quietFor) return true
      await sleep(400)
    }
    return false
  }
  if (!cached) {
    console.error('[eval] no map for this site yet: run once with --check --map first.')
    process.exit(1)
  }
  const all = (JSON.parse(readFileSync(file, 'utf8')) as { questions: EvalQ[] }).questions
  const questions = evalOnly.length ? all.filter((_, i) => evalOnly.includes(i + 1)) : all
  await page.waitForFunction(() => !!document.querySelector('voxio-voice-button'), null, { timeout: 30_000 })
  await page.evaluate(() => (document.querySelector('voxio-voice-button') as any).start())
  if (!(await waitFor(() => state() === 'listening' || state() === 'speaking', 40_000))) {
    console.error('[eval] the call did not connect:', since(0).slice(-5).join(' | '))
    process.exit(1)
  }
  await done(0, 3000, 20_000)
  const results: Record<string, unknown>[] = []
  const saidBefore = new Set<string>()
  for (const item of questions) {
    if (item.start) {
      const mark = events.length
      await page.goto(new URL(item.start, siteOrigin).href, { waitUntil: 'domcontentloaded' })
      await waitFor(() => since(mark).some((t) => /resumed|state: listening/.test(t)), 30_000)
      await sleep(2500)
    }
    // Only into a live call: after a page load the call rejoins first.
    await waitFor(() => state() === 'listening' && Date.now() - (events.at(-1)?.at ?? 0) > 1500, 30_000)
    const from = events.length
    const startPath = new URL(page.url()).pathname
    const t0 = Date.now()
    const sent = await page.evaluate((t) => (window as any).__voxio?.sendText(t), item.q).catch(() => false)
    const finished = sent ? await done(from) : false
    const evs = events.slice(from)
    const secs = (at: number) => Math.round((at - t0) / 100) / 10
    const sentences = evs.filter((e) => e.text.startsWith('[vx] agent said:')).map((e) => ({ at: e.at, text: e.text.slice(17).trim() }))
    const said = sentences.map((s) => s.text).join(' ')
    const acts = evs.filter((e) => e.text.startsWith('[vx] action')).map((e) => e.text.slice(12))
    // What she asked the page to do, logged as it arrives (a page-loading click never reports back)
    const asked = evs.filter((e) => e.text.startsWith('[vx] asked ')).map((e) => e.text.slice(11))
    const path = new URL(page.url()).pathname
    // Saying what she is about to do ("Opening the application form page") is not an answer
    const NARRATION = /^(opening|scrolling|highlighting|clicking|pressing|showing|filling|going|taking you|let me)\b/i
    const replies = sentences.filter((s) => !NARRATION.test(s.text))
    const answer = item.say ? replies.find((s) => new RegExp(item.say!, 'i').test(s.text)) : replies.at(-1)
    const steps = asked
    const repeated = [...new Set(steps.filter((s, i) => steps.indexOf(s) !== i))]
    const failedActs = acts.filter((a) => / -> (error|timeout|no_channel)/.test(a))
    const lastFailed = acts.length > 0 && / -> (error|timeout|no_channel)/.test(acts.at(-1)!)
    const navigated = asked.filter((a) => a.startsWith('navigate')).length
    const clicked = asked.filter((a) => a.startsWith('click')).length
    const words = answer ? answer.text.split(/\s+/).length : 0
    const maxS = item.maxSeconds ?? 25
    const pageText = await page.evaluate(() => document.body?.innerText ?? '').catch(() => '')
    const copied = copiedRun(said, pageText)
    const norm = (t: string) => wordsOf(t).join(' ')
    const again = replies.filter((x) => norm(x.text).split(' ').length >= 5 && saidBefore.has(norm(x.text))).map((x) => x.text)
    for (const x of replies) saidBefore.add(norm(x.text))
    const checks = {
      answered: !!answer && (!item.say || new RegExp(item.say, 'i').test(answer.text)),
      // A second thing the answer must also say (apply: that admissions are closed)
      alsoSaid: !item.sayAlso || replies.some((s) => new RegExp(item.sayAlso!, 'i').test(s.text)),
      place: item.stay ? path === startPath : item.path ? new RegExp(item.path, 'i').test(path) : true,
      reached: item.reach ? acts.some((a) => / -> ok/.test(a) && new RegExp(item.reach!, 'i').test(a)) || new RegExp(item.reach, 'i').test(page.url()) : true,
      noRepeat: repeated.length === 0,
      // `show`: the answer is pointed at on the page (a highlight or scroll that worked), so the visitor sees it there
      shown: !item.show || acts.some((x) => /^(highlight|scroll_to) .* -> ok/.test(x.replace(/^action /, ''))),
      spoken: !/\||\(the row shows/i.test(said) && !(item.notSay && new RegExp(item.notSay, 'i').test(said)),
      inTime: !!answer && secs(answer.at) <= maxS,
      notSilent: replies.length > 0,
      ownWords: copied < COPY_RUN,
      noSayAgain: again.length === 0,
      acked: !item.ack || (!!replies[0] && new RegExp(item.ack, 'i').test(replies[0].text)),
      offered: !item.offer || (!!replies.at(-1) && OFFER.test(replies.at(-1)!.text)),
      finished,
    }
    const fails = Object.entries(checks).filter(([, ok]) => !ok).map(([k]) => k)
    const warns = [
      navigated > 0 ? `jumped by URL ${navigated}x` : '',
      words > 60 ? `answer ${words} words` : '',
      failedActs.length && !lastFailed ? `recovered from ${failedActs.length} failed action(s)` : '',
      lastFailed ? 'ended on a failed action' : '',
    ].filter(Boolean)
    const timeline = evs
      .filter((e) => /^\[vx\] (agent said|action|asked|resumed)|^\[visit\] page:/.test(e.text))
      .map((e) => `+${secs(e.at).toFixed(1)}s ${e.text.replace(/^\[vx\] |^\[visit\] /, '').slice(0, 110)}`)
    const timing = {
      firstWord: sentences[0] ? secs(sentences[0].at) : null,
      answer: answer ? secs(answer.at) : null,
      total: secs(Math.max(t0, ...evs.map((e) => e.at))),
    }
    const r = { q: item.q, pass: fails.length === 0, fails, warns, checks, timing, copied, again, from: startPath, to: path, navigated, clicked, repeated, actions: acts, said, timeline }
    results.push(r)
    console.log(`\n[eval] ${r.pass ? 'PASS' : 'FAIL'} ${item.q}`)
    console.log(`        → ${path} · first word ${timing.firstWord ?? '-'}s · answer ${timing.answer ?? '-'}s · done ${timing.total}s · ${clicked} clicks, ${navigated} jumps`)
    if (fails.length) console.log(`        failed: ${fails.join(', ')}${repeated.length ? ` (repeated: ${repeated.join(' | ')})` : ''}`)
    if (warns.length) console.log(`        warn: ${warns.join(' · ')}`)
    for (const line of timeline) console.log(`          ${line}`)
  }
  const passed = results.filter((r) => r.pass).length
  const avg = (k: 'firstWord' | 'answer') => {
    const v = results.map((r) => (r.timing as any)[k]).filter((x): x is number => typeof x === 'number')
    return v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : '-'
  }
  console.log(`\n[eval] ${passed}/${results.length} passed · avg first word ${avg('firstWord')}s · avg answer ${avg('answer')}s`)
  const out = join(HERE, 'gui', 'shots', `eval-${new URL(target!).hostname}.json`)
  writeFileSync(out, JSON.stringify({ at: new Date().toISOString(), passed, total: results.length, results }, null, 2))
  console.log(`[eval] details: ${out}`)
  // Let her finish the last sentence before the window goes.
  await waitFor(() => state() !== 'speaking' && Date.now() - lastAt(/^\[vx\] state: speaking/) > 3000, 60_000)
  console.log('[eval] finished. Closing the window.')
  await ctx.close()
  process.exit(passed === results.length ? 0 : 1)
}
