// Live voice test of the Web-nav lab. For each scenario: Deepgram TTS speaks the
// visitor's lines, a fake microphone in Chrome plays each one on /lab/<page>
// once the agent is listening, and the lab's own log
// (actions, results, page loads) is collected at the end. Each scenario is ONE
// real, paid call.
//
//   npx tsx scripts/webnav-lab/voice-run.mts <flowKey> [scenario ...]
//
// Needs the dev server on http://localhost:3001. The first run opens a window
// on the login page: sign in as an admin there; the profile is kept in
// scripts/webnav-lab/.profile (git-ignored) for later runs.
// The Deepgram key is read from vx-backend-monorepo/voicebot/.env and never printed.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const HERE = dirname(fileURLToPath(import.meta.url))
const BASE = process.env.LAB_BASE ?? 'http://localhost:3001'
const ENV_FILE = process.env.DEEPGRAM_ENV ?? 'D:/vx/vx-backend-monorepo/voicebot/.env'
const RATE = 48000

type Scenario = { id: string; page: string; lines: string[]; expect: string[] }


const SCENARIOS: Scenario[] = [
  { id: 'navigate', page: 'home', lines: ['Can you take me to the pricing page?', 'How much is the family plan?'],
    expect: ['page load to pricing, call resumes (state: listening on pricing)', 'second answer spoken on pricing'] },
  { id: 'book-rao', page: 'doctors', lines: ['Book an appointment with Doctor Rao.'],
    expect: ['click Book within Dr Rao: ok (navigates to book)'] },
  { id: 'ambiguous', page: 'doctors', lines: ['Book.'],
    expect: ['no click; agent asks which doctor'] },
  { id: 'late-and-hindi', page: 'doctors', lines: ['Put me on Doctor Iyer\'s waitlist.'],
    expect: ['click "Join Dr Iyer’s waitlist": ok'] },
  { id: 'form', page: 'book', lines: ['My name is Asha Verma and my phone number is nine eight seven six five four three two one zero.', 'For the reason, write fever since Monday.'],
    expect: ['fill Full name + Phone number: ok', 'fill Reason for visit: ok', 'never fills password or card'] },
  { id: 'risky-missing', page: 'account', lines: ['Pay.', 'Click the newsletter button.'],
    expect: ['Pay: agent asks first, nothing pressed', 'newsletter: not_found, one recovery turn naming real buttons'] },
]

function deepgramKey(): string {
  const line = readFileSync(ENV_FILE, 'utf8').split(/\r?\n/).find((l) => l.startsWith('DEEPGRAM_API_KEY='))
  const key = line?.slice('DEEPGRAM_API_KEY='.length).trim().replace(/^["']|["']$/g, '')
  if (!key) throw new Error(`DEEPGRAM_API_KEY not found in ${ENV_FILE}`)
  return key
}

/** Raw 16-bit mono PCM at RATE for one line. */
async function speak(text: string, key: string): Promise<Buffer> {
  const url = `https://api.deepgram.com/v1/speak?model=aura-2-thalia-en&encoding=linear16&sample_rate=${RATE}&container=none`
  const r = await fetch(url, { method: 'POST', headers: { Authorization: `Token ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) })
  if (!r.ok) throw new Error(`Deepgram TTS ${r.status}: ${(await r.text()).slice(0, 200)}`)
  return Buffer.from(await r.arrayBuffer())
}

function wav(pcm: Buffer): Buffer {
  const h = Buffer.alloc(44)
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8)
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22)
  h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34)
  h.write('data', 36); h.writeUInt32LE(pcm.length, 40)
  return Buffer.concat([h, pcm])
}

/* The microphone is swapped for audio this script controls: each line is played
   only once the agent is listening, so nothing is lost under the greeting (which
   can't be interrupted) or a reply. Runs again on every page the call moves to. */
const FAKE_MIC = `(() => {
  let ctx, dest
  const ready = () => {
    if (!ctx) { ctx = new AudioContext({ sampleRate: ${RATE} }); dest = ctx.createMediaStreamDestination() }
    return dest
  }
  window.__mic = { calls: 0 }
  navigator.mediaDevices.getUserMedia = async (c) => {
    window.__mic.calls++
    const d = ready()
    if (ctx.state !== 'running') await ctx.resume().catch(() => {})
    const st = new MediaStream(d.stream.getAudioTracks())
    window.__mic.stream = st
    return st
  }
  window.__say = async (b64) => {
    const d = ready()
    if (ctx.state !== 'running') await ctx.resume().catch(() => {})
    const bytes = Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0))
    const buf = await ctx.decodeAudioData(bytes.buffer)
    const src = ctx.createBufferSource()
    src.buffer = buf
    src.connect(d)
    await new Promise((r) => { src.onended = r; src.start() })
  }
})()`

async function runScenario(s: Scenario, flow: string, key: string, outDir: string) {
  const lines: string[] = []
  for (const line of s.lines) lines.push(wav(await speak(line, key)).toString('base64'))
  const ctx = await chromium.launchPersistentContext(join(HERE, '.profile'), {
    headless: false,
    permissions: ['microphone'],
    args: ['--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'],
  })
  await ctx.addInitScript(FAKE_MIC)
  try {
    return await inCall(ctx, s, flow, lines)
  } finally {
    await ctx.close().catch(() => {})
  }
}

type Page = import('playwright').Page

/** The widget's state, or 'gone' while a page load is under way. */
async function stateOf(page: Page): Promise<string> {
  try {
    return await page.evaluate(() => (document.querySelector('voxio-voice-button') as unknown as { state?: string } | null)?.state ?? 'none')
  } catch { return 'gone' }
}

/** Waits until the agent has spoken and is listening again (quiet for 2 s), or the time runs out. */
async function agentTurn(page: Page, maxMs: number, needSpeech = true) {
  const until = Date.now() + maxMs
  let spoke = !needSpeech
  let quietSince = 0
  while (Date.now() < until) {
    const st = await stateOf(page)
    if (st === 'speaking') { spoke = true; quietSince = 0 }
    else if (st === 'listening' && spoke) {
      quietSince ||= Date.now()
      if (Date.now() - quietSince > 2000) return true
    } else quietSince = 0
    await page.waitForTimeout(250).catch(() => {})
  }
  return false
}

async function inCall(ctx: import('playwright').BrowserContext, s: Scenario, flow: string, lines: string[]) {
  const page = ctx.pages()[0] ?? (await ctx.newPage())
  const console: string[] = []
  page.on('console', (m) => { if (m.type() === 'error' || /web.?action|resume|snapshot/i.test(m.text())) console.push(`${m.type()}: ${m.text().slice(0, 300)}`) })

  const url = `${BASE}/lab/${s.page}?flow=${encodeURIComponent(flow)}`
  await page.goto(url)
  if (page.url().includes('/login')) {
    process.stdout.write('  Not signed in: run with --login first.\n')
    throw new Error('not signed in')
  }
  await page.evaluate(() => { sessionStorage.removeItem('vx-lab-log') })
  await page.locator('voxio-voice-button').waitFor({ timeout: 20_000 })
  await page.waitForTimeout(1000)
  await page.locator('voxio-voice-button').click()

  // The greeting.
  const greeted = await agentTurn(page, 30_000)
  const turns: { line: string; answered: boolean }[] = []
  for (let i = 0; i < lines.length; i++) {
    process.stdout.write(`   🗣 ${s.lines[i]}\n`)
    const mic = await page.evaluate(async (b64) => {
      const w = window as unknown as { __say?: (b: string) => Promise<void>; __mic?: { calls: number; stream?: MediaStream } }
      if (!w.__say) return 'no fake mic on this page'
      const tr = w.__mic?.stream?.getAudioTracks()[0]
      try { await w.__say(b64) } catch (e) { return `say failed: ${e}` }
      return `gUM calls ${w.__mic?.calls}, track ${tr?.readyState ?? 'none'}, enabled ${tr?.enabled}, muted ${tr?.muted}`
    }, lines[i]).catch((e) => `evaluate failed: ${e}`)
    process.stdout.write(`      mic: ${mic}
`)
    turns.push({ line: s.lines[i], answered: await agentTurn(page, 45_000) })
  }

  const log = await page.evaluate(() => sessionStorage.getItem('vx-lab-log') ?? '[]').catch(() => '[]')
  const finalUrl = new URL(page.url()).pathname
  const state = await stateOf(page)
  // End the call before closing, so the session is not left to the 30 s grace.
  await page.locator('voxio-voice-button').click().catch(() => {})
  await page.waitForTimeout(1500)
  return { id: s.id, start: s.page, greeted, turns, finalPage: finalUrl, stateAtEnd: state, expect: s.expect, log: JSON.parse(log), console: console.slice(-20) }
}

async function main() {
  const [flow, ...only] = process.argv.slice(2)
  if (!flow) throw new Error('Usage: voice-run.mts <flowKey> [scenario ...]   or   voice-run.mts --login')
  if (flow === '--login') {
    // Sign in once in this window; the profile keeps the session for the runs.
    const ctx = await chromium.launchPersistentContext(join(HERE, '.profile'), { headless: false })
    const page = ctx.pages()[0] ?? (await ctx.newPage())
    await page.goto(`${BASE}/login?next=%2Fdashboard%2Fwebnav-lab`)
    process.stdout.write('Sign in as an admin in the open window (waiting up to 10 min)…\n')
    await page.waitForURL(/\/dashboard/, { timeout: 600_000 })
    process.stdout.write('Signed in.\n')
    await ctx.close()
    return
  }
  const key = deepgramKey()
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
  const outDir = join(HERE, 'runs', stamp)
  mkdirSync(outDir, { recursive: true })
  const list = only.length ? SCENARIOS.filter((s) => only.includes(s.id)) : SCENARIOS
  const results = []
  for (const s of list) {
    process.stdout.write(`▶ ${s.id} (on /lab/${s.page})\n`)
    try {
      const r = await runScenario(s, flow, key, outDir)
      results.push(r)
      for (const l of r.log) process.stdout.write(`   ${l.ok === true ? '✓' : l.ok === false ? '✗' : '·'} [${l.page}] ${l.text}\n`)
      process.stdout.write(`   ended on ${r.finalPage}, widget state ${r.stateAtEnd}\n`)
    } catch (e) {
      results.push({ id: s.id, error: String(e) })
      process.stdout.write(`   ERROR ${String(e)}\n`)
    }
  }
  writeFileSync(join(outDir, 'results.json'), JSON.stringify(results, null, 2))
  process.stdout.write(`\nSaved ${join(outDir, 'results.json')}\n`)
}

main().catch((e) => { process.stderr.write(`${e}\n`); process.exit(1) })
