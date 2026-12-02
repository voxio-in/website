// Resume live test, MODE=reload (page reload mid-call, default) or MODE=drop (the connection fails, same page): web navigation WITH a face, on the avatar voicebot (docs/WEB_NAV_AVATAR_PLAN.md).
// One real call. Headless Chrome, the local SDK, the clinic web-nav customs + a face, a fake mic that asks for cardiology.
// Checks: she speaks, a video track arrives, its frames are real (not black) and change while she talks, web actions arrive.
//   node scripts/webnav-avatar/dump-customs.mjs <customs.json>
//   node --experimental-strip-types scripts/webnav-avatar/live-face.mts <customs.json>
// The student types (session.sendText): a fake mic is not heard by the voicebot.
// Keys: VX_FLOW_API_KEY + VOXIO_USER_API_KEY from .env, added to the forwarded requests in Node like /api/rtc-proxy
// does (never in the page).
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'

const DIST = 'D:/vx/voice-bot-sdk/packages/voxioagent/dist'
const ORIGIN = 'https://sim.voxio.test'
const SERVER = 'gpu.voice.voxio.in'
const RATE = 48000

function envOf(file: string, k: string): string {
  const line = readFileSync(file, 'utf8').split(/\r?\n/).find((l) => l.startsWith(k + '='))
  return (line?.slice(k.length + 1).trim() ?? '').replace(/^["']|["']$/g, '')
}
const FLOW = envOf('.env', 'VX_FLOW_API_KEY')
const ADMIN = envOf('.env', 'VOXIO_USER_API_KEY')
const DG = envOf('D:/vx/vx-backend-monorepo/voicebot/.env', 'DEEPGRAM_API_KEY')
if (!FLOW || !ADMIN || !DG) throw new Error('missing keys')
const AUTH = { flow_api_key: FLOW, api_key: FLOW, user_api_key: ADMIN }
const { customs, participants } = JSON.parse(readFileSync(process.argv[2]!, 'utf8'))

async function speak(text: string): Promise<string> {
  const r = await fetch(`https://api.deepgram.com/v1/speak?model=aura-2-thalia-en&encoding=linear16&sample_rate=${RATE}&container=none`, {
    method: 'POST',
    headers: { Authorization: `Token ${DG}`, 'content-type': 'application/json' },
    body: JSON.stringify({ text }),
  })
  const pcm = Buffer.from(await r.arrayBuffer())
  const h = Buffer.alloc(44)
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12)
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(RATE, 24)
  h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40)
  return Buffer.concat([h, pcm]).toString('base64')
}

const PAGE = `<!doctype html><meta charset="utf-8"><body>
<video id="v" playsinline autoplay muted width="256" height="256"></video><canvas id="c" width="64" height="64"></canvas>
<script type="module">
// Keep the peer connections so MODE=drop can fail the live one
const RPC = window.RTCPeerConnection; window.__pcs = []
window.RTCPeerConnection = function (...a) { const pc = new RPC(...a); window.__pcs.push(pc); return pc }
window.RTCPeerConnection.prototype = RPC.prototype
window.__drop = () => { const pc = window.__pcs.at(-1); pc.close(); Object.defineProperty(pc, 'connectionState', { get: () => 'failed' }); pc.dispatchEvent(new Event('connectionstatechange')); pc.onconnectionstatechange?.(new Event('connectionstatechange')) }
import { createSession } from '/dist/client.esm.js'
const t0 = performance.now()
const log = (type, data) => window.__events.push({ t: Math.round(performance.now() - t0), type, data })
window.__events = []
const ctx = new AudioContext({ sampleRate: ${RATE} })
const mic = ctx.createMediaStreamDestination()
window.__say = async (b64) => {
  await ctx.resume()
  const buf = await ctx.decodeAudioData(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer)
  const s = ctx.createBufferSource(); s.buffer = buf; s.connect(mic)
  log('student-audio', { ms: Math.round(buf.duration * 1000) })
  await new Promise((r) => { s.onended = r; s.start() })
}
// Video stats: frames decoded, brightness (black = 0) and change between samples (lips moving)
window.__video = { frames: 0, samples: [] }
let prev = null
function sample() {
  const v = document.getElementById('v'), c = document.getElementById('c').getContext('2d', { willReadFrequently: true })
  if (!v.videoWidth) return
  c.drawImage(v, 0, 0, 64, 64)
  const d = c.getImageData(0, 0, 64, 64).data, cur = new Float32Array(4096)
  let sum = 0, diff = 0
  for (let i = 0; i < 4096; i++) { const y = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3; cur[i] = y; sum += y; if (prev) diff += Math.abs(y - prev[i]) }
  window.__video.samples.push({ t: Math.round(performance.now() - t0), w: v.videoWidth, h: v.videoHeight, bright: +(sum / 4096).toFixed(1), change: prev ? +(diff / 4096).toFixed(2) : 0 })
  prev = cur
}
setInterval(sample, 250)
window.__start = async (flowKey, customs, participants) => {
  await ctx.resume()
  const session = createSession({ flowKey, endpoints: { voice: 'https://${SERVER}' }, customs, participants, webActions: false, resume: true, env: { getUserMedia: async () => mic.stream } })
  window.__session = session
  for (const ev of ['resumed', 'resumeFailed', 'connectTiming', 'state', 'transcript', 'reply', 'error', 'ended']) session.on(ev, (d) => { let v; try { v = JSON.parse(JSON.stringify(d ?? null)) } catch { v = String(d) } log(ev, v) })
  // ?lose=1: the first page never answers its first action (F5 mid-click); the reload then must get it again
  session.on('webAction', (msg, ack) => {
    if (location.search.includes('lose=1') && !sessionStorage.getItem('__held')) { sessionStorage.setItem('__held', msg.id); log('webAction-held', { id: msg.id, ...msg.action }); return }
    log('webAction', { id: msg.id, ...msg.action }); setTimeout(() => ack('ok'), 300)
  })
  session.on('agentAudio', () => log('agentAudio', {}))
  session.on('agentVideo', (stream) => {
    log('agentVideo', { tracks: stream.getVideoTracks().length })
    const v = document.getElementById('v'); v.srcObject = stream; v.play().catch(() => {})
    const tick = () => { window.__video.frames++; v.requestVideoFrameCallback(tick) }
    v.requestVideoFrameCallback(tick)
  })
  await session.start()
  log('started', { sessionId: session.sessionId ?? null })
}
</script>`


const browser = await chromium.launch({ headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream'] })
const page = await (await browser.newContext({ permissions: ['microphone'] })).newPage()
const cors = { 'access-control-allow-origin': ORIGIN, 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS' }
await page.route(`${ORIGIN}/**`, (route) => {
  const u = new URL(route.request().url())
  if (u.pathname === '/') return route.fulfill({ contentType: 'text/html', body: PAGE })
  if (u.pathname.startsWith('/dist/')) return route.fulfill({ contentType: 'text/javascript', body: readFileSync(`${DIST}/${u.pathname.slice(6)}`) })
  return route.fulfill({ status: 404, body: '' })
})
await page.route(/voxio\.in\//, async (route) => {
  const req = route.request()
  if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors })
  const headers = Object.fromEntries(Object.entries(await req.allHeaders()).filter(([k]) => !/^(host|content-length|connection|origin|referer)$/i.test(k) && !k.startsWith(':')))
  const res = await fetch(req.url(), { method: req.method(), headers: { ...headers, ...AUTH }, body: req.method() === 'GET' ? undefined : (req.postDataBuffer() ?? undefined) })
  const out = Object.fromEntries([...res.headers].filter(([k]) => !k.startsWith('access-control-') && !/^(content-encoding|content-length|transfer-encoding)$/i.test(k)))
  return route.fulfill({ status: res.status, headers: { ...out, ...cors }, body: Buffer.from(await res.arrayBuffer()) })
})
const ev = () => page.evaluate(() => (window as any).__events as any[])
async function waitFor(fn: (e: any[]) => boolean, ms: number) {
  const until = Date.now() + ms
  while (Date.now() < until) { if (fn(await ev())) return true; await page.waitForTimeout(250) }
  return false
}
const lastState = (e: any[]) => [...e].reverse().find((x) => x.type === 'state')?.data
async function quiet(ms = 2500, max = 40000) {
  const until = Date.now() + max; let q = 0
  while (Date.now() < until) { if (lastState(await ev()) === 'listening') { q ||= Date.now(); if (Date.now() - q > ms) return true } else q = 0; await page.waitForTimeout(200) }
  return false
}
const say = (t: string) => page.evaluate((t) => (window as any).__session.sendText(t), t)
async function boot() {
  await page.waitForFunction(() => typeof (window as any).__start === 'function')
  await page.evaluate(([k, c, p]) => (window as any).__start(k, c, p), [FLOW, customs, participants] as const).catch((e) => console.log('start error', String(e)))
}
const show = (tag: string, e: any[]) => { for (const x of e) if (!['state', 'agentAudio'].includes(x.type)) console.log(tag, String(x.t).padStart(6), x.type.padEnd(13), JSON.stringify(x.data).slice(0, 130)) }

// Page A: greet, ask, let the first action run
await page.goto(`${ORIGIN}/${process.env.LOSE ? '?lose=1' : ''}`)
await boot()
await waitFor((e) => e.some((x) => x.type === 'reply' && x.data?.final), 45000)
await quiet()
await say('Hi, I would like to book an appointment with cardiology, please.')
await waitFor((e) => e.some((x) => x.type === 'webAction' || x.type === 'webAction-held'), 40000)
const a = await ev()
const sidA = a.find((x) => x.type === 'started')?.data?.sessionId
show('A', a)
const stored = await page.evaluate(() => sessionStorage.getItem('voxio_resume') ?? localStorage.getItem('voxio_resume'))
console.log('stored resume state:', stored ? Object.keys(JSON.parse(stored)).join(',') : null)

// Reload mid-call (what a real page load does), then start again on the new page
const MODE = process.env.MODE ?? 'reload'
const t0 = Date.now()
if (MODE === 'drop') {
  await page.evaluate(() => { (window as any).__events.length = 0; (window as any).__video.frames = 0; (window as any).__video.samples.length = 0; (window as any).__drop() })
} else {
  await page.reload()
  await boot()
}
const resumed = await waitFor((e) => e.some((x) => x.type === 'resumed' || x.type === 'resumeFailed'), 30000)
const gotVideo = await waitFor(() => true, 1) && await page.waitForFunction(() => (window as any).__video.frames > 0, null, { timeout: 30000 }).then(() => true, () => false)
const videoMs = Date.now() - t0
const realAfter = await page.waitForFunction(() => (window as any).__video.samples.some((s: any) => s.bright > 8), null, { timeout: 30000 }).then(() => Date.now() - t0, () => null)
await quiet(2500, 40000)
await say('Yes, please continue.')
await waitFor((e) => e.filter((x) => x.type === 'reply' && x.data?.final).length >= 1 && e.some((x) => x.type === 'transcript'), 40000)
await page.waitForTimeout(8000)
const b = await ev()
const video = await page.evaluate(() => (window as any).__video)
await page.evaluate(() => (window as any).__session?.stop?.()).catch(() => {})
await browser.close()
show('B', b)
const sidB = b.find((x) => x.type === 'started' || x.type === 'resumed')?.data?.sessionId
const greetedAgain = b.some((x) => x.type === 'reply' && /Civil Hospital appointments\. What is the trouble/.test(x.data?.text ?? '') && !b.some((y) => y.type === 'transcript' && y.t < x.t))
const r = {
  resumedEvent: b.some((x) => x.type === 'resumed'),
  resumeFailed: b.some((x) => x.type === 'resumeFailed'),
  sameSession: !!sidA && sidA === sidB,
  noNewGreeting: !greetedAgain,
  faceBack: gotVideo, firstFrameAfterReloadMs: videoMs, firstRealFrameMs: realAfter,
  realFramesAfter: (video.samples as any[]).filter((s) => s.bright > 8).length,
  answersAfter: b.some((x) => x.type === 'reply' && x.data?.final),
}
console.log('RESULT', MODE, r, { sidA, sidB }, r.resumedEvent && r.sameSession && r.noNewGreeting && r.faceBack && r.answersAfter ? 'PASS' : 'CHECK')
