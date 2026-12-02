// Base live test: web navigation WITH a face, on the avatar voicebot (docs/WEB_NAV_AVATAR_PLAN.md).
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
const FLOW = process.env.FLOW_KEY || envOf('.env', 'VX_FLOW_API_KEY')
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
const RPC = window.RTCPeerConnection; window.__pcs = []
window.RTCPeerConnection = function (...a) { const pc = new RPC(...a); window.__pcs.push(pc); return pc }
window.RTCPeerConnection.prototype = RPC.prototype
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
window.__st = []
setInterval(async () => {
  const pc = window.__pcs.at(-1); if (!pc) return
  const r = await pc.getStats(); r.forEach((x) => { if (x.type === 'inbound-rtp' && x.kind === 'video') window.__st.push({ t: Math.round(performance.now() - t0), fd: x.framesDecoded, fdrop: x.framesDropped ?? 0, fr: x.framesReceived, fps: x.framesPerSecond ?? 0, jb: x.jitterBufferDelay, jbe: x.jitterBufferEmittedCount, jit: x.jitter, freeze: x.freezeCount ?? 0, pause: x.pauseCount ?? 0, nack: x.nackCount, pli: x.pliCount, kf: x.keyFramesDecoded, lost: x.packetsLost, w: x.frameWidth }) })
}, 1000)
window.__start = async (flowKey, customs, participants) => {
  await ctx.resume()
  const session = createSession({ flowKey, endpoints: { voice: 'https://${SERVER}' }, customs, participants, webActions: false, resume: false, maxRetries: 0, env: { getUserMedia: async () => mic.stream } })
  window.__session = session
  for (const ev of ['state', 'transcript', 'reply', 'error', 'ended']) session.on(ev, (d) => { let v; try { v = JSON.parse(JSON.stringify(d ?? null)) } catch { v = String(d) } log(ev, v) })
  session.on('webAction', (msg, ack) => { log('webAction', msg.action); setTimeout(() => ack('ok'), 300) })
  session.on('agentAudio', () => log('agentAudio', {}))
  session.on('agentVideo', (stream) => {
    log('agentVideo', { tracks: stream.getVideoTracks().length })
    const v = document.getElementById('v'); v.srcObject = stream; v.play().catch(() => {})
    window.__fr = []
    const tick = (now, m) => { window.__video.frames++; window.__fr.push({ t: Math.round(now - t0), media: m.mediaTime, rtp: m.rtpTimestamp }); v.requestVideoFrameCallback(tick) }
    v.requestVideoFrameCallback(tick)
  })
  await session.start()
  log('started', { sessionId: session.sessionId ?? null })
}
</script>`

// The fake mic is not heard by the voicebot: the student types instead (session.sendText)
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
await page.goto(`${ORIGIN}/`)
await page.waitForFunction(() => typeof (window as any).__start === 'function')
await page.evaluate(([k, c, p]) => (window as any).__start(k, c, p), [FLOW, customs, participants] as const).catch((e) => console.log('start error', String(e)))

const ev = () => page.evaluate(() => (window as any).__events as any[])
async function waitFor(fn: (e: any[]) => boolean, ms: number) {
  const until = Date.now() + ms
  while (Date.now() < until) {
    if (fn(await ev())) return true
    await page.waitForTimeout(250)
  }
  return false
}
const finals = (e: any[]) => e.filter((x) => x.type === 'reply' && x.data?.final).length
const greeted = await waitFor((e) => finals(e) >= 1, 45000)
// The greeting ignores speech over it (interruption 'no'): speak once she has finished and is listening
const lastState = (e: any[]) => [...e].reverse().find((x) => x.type === 'state')?.data
// The voice state flickers between her sentences: wait for 2.5 s of continuous listening (as the SFBC sim does)
await waitFor((e) => e.some((x) => x.type === 'state' && x.data === 'speaking'), 15000)
{
  const until = Date.now() + 30000
  let quiet = 0
  while (Date.now() < until) {
    if (lastState(await ev()) === 'listening') { quiet ||= Date.now(); if (Date.now() - quiet > 2500) break }
    else quiet = 0
    await page.waitForTimeout(200)
  }
}
const sent = await page.evaluate((t) => { const ok = (window as any).__session.sendText(t); (window as any).__events.push({ t: -1, type: "student-text", data: { ok } }); return ok }, "Hi, I would like to book an appointment with cardiology, please.")
console.log("sendText", sent)
await waitFor((e) => e.some((x) => x.type === 'webAction'), 40000)
await page.waitForTimeout(10000)

const events = await ev()
const video = await page.evaluate(() => (window as any).__video)
const fr = await page.evaluate(() => (window as any).__fr ?? [])
const st = await page.evaluate(() => (window as any).__st ?? [])
await page.evaluate(() => (window as any).__session?.stop?.()).catch(() => {})
await browser.close()

for (const e of events) if (e.type !== 'state') console.log(String(e.t).padStart(6), e.type.padEnd(12), JSON.stringify(e.data).slice(0, 150))
const s = video.samples as any[]
const real = s.filter((x) => x.bright > 8)
const moving = s.filter((x) => x.change > 0.5)
console.log('\nVIDEO', {
  framesDecoded: video.frames,
  size: s.at(-1) ? `${s.at(-1).w}x${s.at(-1).h}` : null,
  samples: s.length,
  nonBlack: real.length,
  firstRealAt: real[0]?.t ?? null,
  changing: moving.length,
  maxChange: Math.max(0, ...s.map((x) => x.change)),
})
const r = { spoke: greeted, video: events.some((e) => e.type === 'agentVideo'), realFrames: real.length > 0, lipsMove: moving.length > 0, webActions: events.filter((e) => e.type === 'webAction').length }
console.log('RESULT', r, Object.values(r).every(Boolean) ? 'PASS' : 'CHECK')

// Timeline: per second, her voice state (from 'state' events) next to how much the face changed
const states = events.filter((e) => e.type === 'state')
const stateAt = (t: number) => [...states].reverse().find((e) => e.t <= t)?.data ?? '-'
const acts = events.filter((e) => e.type === 'webAction')
console.log('\nTIMELINE  sec  state       maxChange  bar')
const end = Math.max(...s.map((x) => x.t), 0)
for (let sec = Math.floor((real[0]?.t ?? 0) / 1000); sec * 1000 <= end; sec++) {
  const win = s.filter((x) => x.t >= sec * 1000 && x.t < (sec + 1) * 1000)
  const mx = Math.max(0, ...win.map((x) => x.change))
  const a = acts.filter((e) => e.t >= sec * 1000 && e.t < (sec + 1) * 1000).map((e) => ` <${e.data?.action}>`).join('')
  console.log(`TIMELINE ${String(sec).padStart(4)}  ${String(stateAt(sec * 1000 + 999)).padEnd(10)}  ${mx.toFixed(2).padStart(6)}  ${'#'.repeat(Math.round(mx * 20))}${a}`)
}

// Jitter: per second, frames shown, the largest gap between shown frames, gaps between the frames' own media times
// (what the server stamped: uneven = the source is uneven), and the receiver's stats
if (process.env.JITTER) {
  console.log('\nJITTER sec  shown  maxGap  mediaGapMax  fps  dropped  freeze  jbMs  kf  nack lost')
  let prevSt: any = null
  for (const x of st) {
    const sec = Math.floor(x.t / 1000)
    const f = fr.filter((y: any) => y.t >= x.t - 1000 && y.t < x.t)
    let gap = 0, mgap = 0
    for (let i = 1; i < f.length; i++) { gap = Math.max(gap, f[i].t - f[i - 1].t); mgap = Math.max(mgap, Math.round((f[i].media - f[i - 1].media) * 1000)) }
    const jb = prevSt && x.jbe > prevSt.jbe ? Math.round(((x.jb - prevSt.jb) / (x.jbe - prevSt.jbe)) * 1000) : 0
    console.log(`JITTER ${String(sec).padStart(3)}  ${String(f.length).padStart(5)}  ${String(gap).padStart(6)}  ${String(mgap).padStart(11)}  ${String(x.fps).padStart(3)}  ${String(x.fdrop).padStart(7)}  ${String(x.freeze).padStart(6)}  ${String(jb).padStart(4)}  ${x.kf}  ${x.nack} ${x.lost}`)
    prevSt = x
  }
  const st0 = st.find((x: any) => x.fd > 0)
  console.log('first decoded frame at', st0?.t, 'ms; frames', fr.length)
}
