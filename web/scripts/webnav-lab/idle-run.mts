// Live soft-idle test: talk, stay silent past the server's idle timer, talk again.
// Checks that she answers after the idle stretch and that her video keeps decoding.
//
//   npx tsx scripts/webnav-lab/idle-run.mts [flowKey] [--silence=200] [--hidden]
//
// Uses the running site (LAB_BASE, default http://localhost:3000) and the saved admin
// profile (.profile, from `voice-run.mts --login`). One real, paid call.
// --hidden : the tab is reported hidden during the silence (visibility message), then visible.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, type Page } from 'playwright'

const HERE = dirname(fileURLToPath(import.meta.url))
const BASE = process.env.LAB_BASE ?? 'http://localhost:3000'
const ENV_FILE = process.env.DEEPGRAM_ENV ?? 'D:/vx/vx-backend-monorepo/voicebot/.env'
const RATE = 48000
const args = process.argv.slice(2)
const SILENCE = Number(args.find((a) => a.startsWith('--silence='))?.split('=')[1] ?? 200)
const HIDDEN = args.includes('--hidden')
let flow = args.find((a) => !a.startsWith('--'))

const t0 = Date.now()
const log = (m: string) => process.stdout.write(`[${((Date.now() - t0) / 1000).toFixed(1).padStart(6)}s ${new Date().toISOString().slice(11, 19)}Z] ${m}\n`)

function deepgramKey(): string {
  const line = readFileSync(ENV_FILE, 'utf8').split(/\r?\n/).find((l) => l.startsWith('DEEPGRAM_API_KEY='))
  const key = line?.slice('DEEPGRAM_API_KEY='.length).trim().replace(/^["']|["']$/g, '')
  if (!key) throw new Error('DEEPGRAM_API_KEY not found')
  return key
}
async function speak(text: string, key: string): Promise<string> {
  const r = await fetch(`https://api.deepgram.com/v1/speak?model=aura-2-thalia-en&encoding=linear16&sample_rate=${RATE}&container=none`, {
    method: 'POST', headers: { Authorization: `Token ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) })
  if (!r.ok) throw new Error(`Deepgram TTS ${r.status}`)
  const pcm = Buffer.from(await r.arrayBuffer())
  const h = Buffer.alloc(44)
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12)
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(RATE, 24)
  h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40)
  return Buffer.concat([h, pcm]).toString('base64')
}

/* Fake mic + a hook on RTCPeerConnection so the script can read inbound video stats. */
const INIT = `(() => {
  let ctx, dest
  const ready = () => { if (!ctx) { ctx = new AudioContext({ sampleRate: ${RATE} }); dest = ctx.createMediaStreamDestination() } return dest }
  navigator.mediaDevices.getUserMedia = async () => { const d = ready(); if (ctx.state !== 'running') await ctx.resume().catch(() => {}); return new MediaStream(d.stream.getAudioTracks()) }
  window.__say = async (b64) => {
    const d = ready(); if (ctx.state !== 'running') await ctx.resume().catch(() => {})
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
    const buf = await ctx.decodeAudioData(bytes.buffer)
    const src = ctx.createBufferSource(); src.buffer = buf; src.connect(d)
    await new Promise((r) => { src.onended = r; src.start() })
  }
  const PC = window.RTCPeerConnection; window.__pcs = []
  window.RTCPeerConnection = function (...a) { const pc = new PC(...a); window.__pcs.push(pc); return pc }
  window.RTCPeerConnection.prototype = PC.prototype
  window.__video = async () => {
    for (const pc of window.__pcs.slice().reverse()) {
      if (pc.connectionState === 'closed') continue
      let out = null
      ;(await pc.getStats()).forEach((r) => { if (r.type === 'inbound-rtp' && r.kind === 'video') out = { decoded: r.framesDecoded ?? 0, received: r.framesReceived ?? 0, keyframes: r.keyFramesDecoded ?? 0, freezes: r.freezeCount ?? 0, pli: r.pliCount ?? 0 } })
      return { conn: pc.connectionState, ...(out ?? {}) }
    }
    return null
  }
})()`

const stateOf = (p: Page) => p.evaluate(() => (document.querySelector('voxio-voice-button') as any)?.state ?? 'none').catch(() => 'gone')
const video = (p: Page) => p.evaluate(() => (window as any).__video()).catch(() => null)

async function turn(page: Page, maxMs: number) {
  const start = Date.now(); let spokeAt = 0; let quiet = 0
  while (Date.now() - start < maxMs) {
    const st = await stateOf(page)
    if (st === 'speaking') { spokeAt ||= Date.now(); quiet = 0 }
    else if (st === 'listening' && spokeAt) { quiet ||= Date.now(); if (Date.now() - quiet > 2000) return { answered: true, replyAfterMs: spokeAt - start } }
    await page.waitForTimeout(200)
  }
  return { answered: !!spokeAt, replyAfterMs: spokeAt ? spokeAt - start : null }
}

async function main() {
  const key = deepgramKey()
  const lines = [await speak('Hi, what can you help me with?', key), await speak('Are you still there? What are your opening hours?', key)]
  const ctx = await chromium.launchPersistentContext(join(HERE, '.profile'), {
    headless: false, permissions: ['microphone'], args: ['--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] })
  await ctx.addInitScript(INIT)
  const page = ctx.pages()[0] ?? (await ctx.newPage())
  const result: Record<string, unknown> = { base: BASE, silenceS: SILENCE, hidden: HIDDEN }
  try {
    if (!flow) {
      await page.goto(`${BASE}/dashboard/webnav-lab`)
      if (page.url().includes('/login')) throw new Error('not signed in: run voice-run.mts --login first')
      await page.waitForSelector('a[href*="/lab/"]', { timeout: 20_000 })
      const href = await page.getAttribute('a[href*="/lab/"]', 'href')
      flow = new URL(href!, BASE).searchParams.get('flow') ?? undefined
      if (!flow) throw new Error('no lab flow link found')
    }
    log(`flow ${flow}`); result.flow = flow
    await page.goto(`${BASE}/lab/home?flow=${encodeURIComponent(flow)}`)
    await page.locator('voxio-voice-button').waitFor({ timeout: 20_000 })
    await page.waitForTimeout(1000)
    await page.locator('voxio-voice-button').click()
    log('call started')
    result.greeting = await turn(page, 40_000); log(`greeting ${JSON.stringify(result.greeting)}`)

    await page.evaluate((b) => (window as any).__say(b), lines[0]); log('said line 1')
    result.turn1 = await turn(page, 45_000); log(`turn1 ${JSON.stringify(result.turn1)}`)

    if (HIDDEN) {
      await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')) })
      log('tab reported hidden')
    }
    const samples: unknown[] = []
    log(`silent for ${SILENCE}s (server idle is 180s)`)
    for (let s = 0; s < SILENCE; s += 10) {
      await page.waitForTimeout(10_000)
      const v = await video(page); const st = await stateOf(page)
      samples.push({ t: s + 10, state: st, ...v })
      log(`  ${s + 10}s state=${st} video=${JSON.stringify(v)}`)
    }
    result.silence = samples
    if (HIDDEN) {
      await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); document.dispatchEvent(new Event('visibilitychange')) })
      log('tab reported visible')
    }

    const before = await video(page)
    log('said line 2 (after idle)')
    await page.evaluate((b) => (window as any).__say(b), lines[1])
    const t2 = await turn(page, 45_000); result.turn2 = t2; log(`turn2 ${JSON.stringify(t2)}`)
    const after = await video(page)
    result.videoAroundWake = { before, after }
    log(`video before wake ${JSON.stringify(before)} after ${JSON.stringify(after)}`)

    await page.locator('voxio-voice-button').click().catch(() => {})
    await page.waitForTimeout(1500)
    log('call ended')
  } catch (e) {
    result.error = String(e); log(`ERROR ${e}`)
  } finally {
    const out = join(HERE, 'runs', `idle-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`)
    mkdirSync(out, { recursive: true }); writeFileSync(join(out, 'result.json'), JSON.stringify(result, null, 2))
    log(`saved ${out}`)
    await ctx.close().catch(() => {})
  }
}
main().catch((e) => { process.stderr.write(`${e}\n`); process.exit(1) })
