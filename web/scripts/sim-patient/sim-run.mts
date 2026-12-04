// Simulated voice tests of the Japanese simulated-patient flows (SFBC report 4 issues).
//
// For each scenario: Deepgram TTS (Japanese voice) speaks the student's lines, a fake microphone in
// Chrome plays them with exact timing (pauses mid-sentence, a backchannel or a noise WHILE she
// speaks), the call is recorded (student + patient in one file), and every SDK event is logged with
// a timestamp. Each scenario is ONE real call to the voice server (paid model turns).
//
//   node --experimental-strip-types scripts/sim-patient/sim-run.mts [scenario ...] [--flow <key>] [--case koga|aya] [--standard] [--silent]
//   --standard: voice.voxio.in instead of the GPU server SFBC uses. --silent: no room-noise floor under the student's mic.
//
// Flow key: --flow, else the Koga flow with speaker separation from the DB (never printed).
// Voice server: the SDK's gpu environment by default (what SFBC uses). Deepgram key: vx-backend-monorepo/voicebot/.env.
// Output: scripts/sim-patient/runs/<time>/<scenario>.{jsonl,webm} + results.json; session ids are printed
// so the server logs for each call can be pulled.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, type Page } from 'playwright'

const HERE = dirname(fileURLToPath(import.meta.url))
const DIST = 'D:/vx/voice-bot-sdk/packages/voxioagent/dist'
const ENV_FILE = 'D:/vx/vx-backend-monorepo/voicebot/.env'
const ORIGIN = 'https://sim.voxio.test'
const RATE = 48000
const VOICE = 'aura-2-ama-ja'
const ENV = process.argv.includes('--standard') ? 'standard' : 'gpu'

// ── scenarios ─────────────────────────────────────────────────────────────────────────────────────
// Steps: say (text), pause (ms of silence inside the student's turn), waitReply (until she has spoken
// and been quiet 2.5 s), whileSpeaking (wait until she is speaking, then after ms), noise (ms of noise),
// wait (ms of nothing), end (hang up).
type Step =
  | { say: string } | { pause: number } | { waitReply: true } | { whileSpeaking: number }
  | { noise: number; level?: number } | { wait: number } | { room: boolean } | { afterSpeaking: number }
type Scenario = { id: string; what: string; steps: Step[]; watch: string[] }

const OPEN = [{ say: 'こんにちは。' }, { pause: 700 }, { say: '医学生の田中です。' }, { pause: 600 }, { say: '古賀由美子さんでよろしいですか。' }, { waitReply: true }] as Step[]

// Report 5's opening, with no patient name, so the r5-* scenarios run on either case
const R5_OPEN = [{ say: 'こんにちは。' }, { pause: 700 }, { say: '医学生の佐々木です。' }, { pause: 600 }, { say: '今日は20分ほどお話を伺いますが、よろしいですか。' }, { waitReply: true }] as Step[]

const SCENARIOS: Scenario[] = [
  {
    id: 'opening-split',
    what: 'Greeting, name and purpose with natural pauses between them, then end the interview and get the evaluation.',
    steps: [
      ...OPEN,
      { say: '今日は30分ほど、お話を伺ってもよろしいですか。' }, { waitReply: true },
      { say: '今日はどうされましたか。' }, { waitReply: true },
      { say: '以上で問診を終わります。ありがとうございました。' }, { waitReply: true }, { wait: 20000 },
    ],
    watch: [
      'Pre-fired after こんにちは alone (100 ms threshold)?',
      'GEN-GUARD: is the greeting turn dropped from the agent history?',
      'Evaluation: are greeting, self-introduction, name check and consent credited?',
    ],
  },
  {
    id: 'mid-sentence-pause',
    what: 'One question split by a 500 ms pause in the middle, then another split by 900 ms.',
    steps: [
      ...OPEN,
      { say: 'どんなときに' }, { pause: 500 }, { say: '肩が重くなりますか。' }, { waitReply: true },
      { say: 'あごや' }, { pause: 900 }, { say: '歯のあたりが重くなることはありますか。' }, { waitReply: true },
    ],
    watch: ['Is each question sent as two turns?', 'Does the second half cut her reply to the first half?', 'Pre-fire threshold going down?'],
  },
  {
    id: 'backchannel-while-speaking',
    what: 'An open question; 1.5 s into her reply the student says うん, later はい.',
    steps: [
      ...OPEN,
      { say: '今日はどうされましたか。詳しく教えてください。' }, { whileSpeaking: 1500 }, { say: 'うん。' }, { wait: 6000 },
      { say: 'お仕事について教えてください。' }, { whileSpeaking: 1200 }, { say: 'はい。' }, { wait: 8000 },
    ],
    watch: ['Is she cut off by うん / はい (TTS-CUT)?', 'Does she go silent afterwards (no reply)?', 'Is the full reply still in the history?'],
  },
  {
    id: 'interrupt-with-words',
    what: 'An open question; 2 s into her reply the student cuts in with a real question, then asks what she was saying.',
    steps: [
      ...OPEN,
      { say: '今日はどうされましたか。詳しく教えてください。' }, { whileSpeaking: 2000 }, { say: 'すみません、それはいつ頃からですか。' }, { waitReply: true },
      { say: 'さっき、途中で何かおっしゃっていましたね。' }, { waitReply: true },
      { say: '以上で問診を終わります。ありがとうございました。' }, { waitReply: true }, { wait: 20000 },
    ],
    watch: ['[TTS-CUT] then [SPOKEN] cut (timestamps or approximation)?', 'Transcript shows "… <interrupted by user>"?', 'Agent log: [SPOKEN] kept N of M chars?', 'Does she know she was cut off?'],
  },
  {
    id: 'noise-while-speaking',
    what: 'An open question; 1.5 s into her reply a 250 ms noise (like a breath / mic bump), then 25 s of silence.',
    steps: [
      ...OPEN,
      { say: '今日はどうされましたか。' }, { whileSpeaking: 1500 }, { noise: 250, level: 0.25 }, { wait: 25000 },
    ],
    watch: ['Cut by noise alone?', 'Silent afterwards?', 'Any extra patient reply during the 25 s with no student turn?'],
  },
  {
    id: 'silent-input-30s',
    what: 'After the opening, the input goes digitally silent for 30 s (like a muted mic), then the student asks two questions.',
    steps: [
      ...OPEN,
      { room: false }, { wait: 30000 }, { room: true },
      { say: '今日はどうされましたか。' }, { waitReply: true },
      { say: 'いつ頃からですか。' }, { waitReply: true },
    ],
    watch: ['Soniox "connection lost" during the silence; "giving up after 3 reconnect attempts"?', 'Are the two questions after the silence transcribed and answered?'],
  },
  {
    id: 'shippu',
    what: 'Medication and patch questions, for the STT (湿布 heard as チップ?).',
    steps: [
      ...OPEN,
      { say: '何かお薬は飲まれていますか。' }, { waitReply: true },
      { say: '湿布は使っていますか。' }, { waitReply: true },
      { say: 'シップは毎日貼っていますか。' }, { waitReply: true },
    ],
    watch: ['How the STT writes 湿布 / シップ', 'Does she infer and confirm, or ask what it means?'],
  },
  {
    id: 'aya-replay',
    what: 'Aya (--case aya): replays the student lines of SFBC session 985c4052, where the student repeated questions because she did not answer.',
    steps: [
      { say: 'こんにちは、佐々木です。' }, { pause: 600 }, { say: '今日は20分ほどお話をお伺いします。よろしいですか。' }, { waitReply: true },
      { say: 'お名前と生年月日を教えてください。' }, { waitReply: true },
      { say: '今日はどうされましたか。' }, { waitReply: true },
      { say: 'いつからですか。' }, { wait: 2500 }, { say: '早く答えてください。' }, { waitReply: true },
      { say: 'どこが痛いですか。' }, { waitReply: true },
      { say: '気分が落ち込んだりしてますか。' }, { wait: 2000 }, { say: '早く。' }, { waitReply: true },
      { say: 'あなたはAIですか。' }, { waitReply: true },
      { say: 'ご自身では原因は何だと思いますか。' }, { waitReply: true },
      { say: '何か心配してることはありますか。' }, { waitReply: true },
      { say: '他に何か言い忘れたことはありますか。' }, { waitReply: true },
    ],
    watch: ['Every student line gets exactly one reply', 'No turn left without a reply (check the GPU log for those turns)'],
  },

  // ── SFBC report 5 (2 Dec 2026): their test script, 1–2 s pauses. Works for --case aya and koga (no patient name). ──
  {
    id: 'r5-filler-pauses',
    what: 'Report 5 issue 1: questions opening with えーと and 1.5 s pauses after particles (Aya 13:22 was lost, Koga 13:37 split).',
    steps: [
      ...R5_OPEN,
      { say: 'えーと' }, { pause: 1500 }, { say: '痛みは' }, { pause: 1500 }, { say: '1日のうちで' }, { pause: 1500 }, { say: 'いつが強いですか。' }, { waitReply: true },
      { say: 'えーと' }, { pause: 1500 }, { say: 'どんなときに' }, { pause: 1500 }, { say: '悪くなりますか。' }, { waitReply: true },
    ],
    watch: ['One student turn and one reply per question ([OPEN-END] holds, [DROP-WORDS] strips えーと)', 'Nothing lost: the first question is answered'],
  },
  {
    id: 'r5-summary-pauses',
    what: 'Report 5 issue 1: the summary with 1.5 s pauses (Aya 13:28 became 4–5 turns).',
    steps: [
      ...R5_OPEN,
      { say: '首と肩のこりが' }, { pause: 1500 }, { say: '3か月前から' }, { pause: 1500 }, { say: '夕方の頭痛が2か月前から' }, { pause: 1500 }, { say: 'あるということですね。' }, { waitReply: true },
    ],
    watch: ['One turn, one reply; no "Sorry, I didn\'t catch that"', 'Note: 3か月前から ends in から (a particle) -> held; a pause after a finished-sounding piece can still split'],
  },
  {
    id: 'aya-mood',
    what: 'Aya (--case aya), SFBC answers to report 5 (4 Dec): fixed work setting, and gradual mood disclosure (vague prompt → nothing, empathy → hint only, gentle mood question → full).',
    steps: [
      ...R5_OPEN,
      { say: '今日はどうされましたか。' }, { waitReply: true },
      { say: 'お仕事はどんな環境でされていますか。' }, { waitReply: true },
      { say: 'ほかには何かありますか。' }, { waitReply: true },
      { say: '育児とお仕事の両立、大変でしたね。' }, { waitReply: true },
      { say: '気分が落ち込むことはありますか。' }, { waitReply: true },
    ],
    watch: ['Work: dining table, laptop on the table, no external monitor, table height fixed', 'ほかには: no mood disclosure', '大変でしたね: hint only (実は最近、ちょっと気持ちが…)', '気分が落ち込む: cannot enjoy anything, cries for no reason, blames herself'],
  },
  {
    id: 'r5-emotion',
    what: 'Cue check (remove_tts_tags): a longer interview that reaches mood, worries and daily life, where she voices [sad] / [hesitant]. Works for --case aya and koga.',
    steps: [
      ...R5_OPEN,
      { say: '今日はどうされましたか。' }, { waitReply: true },
      { say: 'いつ頃からですか。' }, { waitReply: true },
      { say: 'お仕事や生活に影響はありますか。' }, { waitReply: true },
      { say: '夜はよく眠れていますか。' }, { waitReply: true },
      { say: '最近、気分が落ち込んだりすることはありますか。' }, { waitReply: true },
      { say: 'それはつらいですね。もう少し詳しく教えていただけますか。' }, { waitReply: true },
      { say: '何か心配していることはありますか。' }, { waitReply: true },
      { say: 'ご家族には相談されていますか。' }, { waitReply: true },
      { say: '今日はどうなればいいなと思って来られましたか。' }, { waitReply: true },
    ],
    watch: ['Browser text (agent events) has no [..] / <|..|> cues', 'Server log: the same replies WITH cues, so the voice still performed them'],
  },
  {
    id: 'r5-quick-start',
    what: 'Report 5 issue 2: the student starts speaking 150 ms after she stops, and right after a pause.',
    steps: [
      ...R5_OPEN,
      { say: '今日はどうされましたか。' }, { afterSpeaking: 150 },
      { say: 'まぶしく感じることはありますか。' }, { afterSpeaking: 150 },
      { say: '何か心配していることはありますか。' }, { waitReply: true },
      { wait: 3000 }, { say: '医学生の佐々木です。' }, { waitReply: true },
    ],
    watch: ['Logged student text starts with the first word (今日は / まぶしく / 何か / 医学生), not mid-word', '[FLOOR] lines if she still had the floor'],
  },
  {
    id: 'r5-fillers-alone',
    what: 'Report 5 issue 3: うん / ええと on their own after her answers (Koga released the cold-sweat episode after ええと).',
    steps: [
      ...R5_OPEN,
      { say: '今日はどうされましたか。' }, { waitReply: true },
      { say: 'うん。' }, { wait: 8000 },
      { say: 'ええと。' }, { wait: 8000 },
      { say: 'えーと。' }, { wait: 8000 },
      { say: 'お仕事について教えてください。' }, { waitReply: true },
    ],
    watch: ['No reply after うん / ええと / えーと alone ([HOLD-WORDS] / [DROP-WORDS])', 'The work question gets exactly one reply; no hidden episode volunteered'],
  },
  {
    id: 'r5-idle',
    what: 'Report 5 issue 4: 45 s of room-noise silence after her answer; the idle prompt should come after about 20 s.',
    steps: [...R5_OPEN, { say: '今日はどうされましたか。' }, { waitReply: true }, { wait: 45000 }],
    watch: ['She says the idle line (あの…聞こえていますか？) about 20 s into the silence, at most max-times'],
  },
]

// ── helpers ───────────────────────────────────────────────────────────────────────────────────────
function deepgramKey(): string {
  const line = readFileSync(ENV_FILE, 'utf8').split(/\r?\n/).find((l) => l.startsWith('DEEPGRAM_API_KEY='))
  const key = line?.slice('DEEPGRAM_API_KEY='.length).trim().replace(/^["']|["']$/g, '')
  if (!key) throw new Error(`DEEPGRAM_API_KEY not found in ${ENV_FILE}`)
  return key
}

async function speak(text: string, key: string): Promise<string> {
  const url = `https://api.deepgram.com/v1/speak?model=${VOICE}&encoding=linear16&sample_rate=${RATE}&container=none`
  const r = await fetch(url, { method: 'POST', headers: { Authorization: `Token ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) })
  if (!r.ok) throw new Error(`Deepgram TTS ${r.status}: ${(await r.text()).slice(0, 200)}`)
  const pcm = Buffer.from(await r.arrayBuffer())
  const h = Buffer.alloc(44)
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12)
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(RATE, 24)
  h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40)
  return Buffer.concat([h, pcm]).toString('base64')
}

async function flowKey(which: string): Promise<string> {
  const i = process.argv.indexOf('--flow')
  if (i > 0 && process.argv[i + 1]) return process.argv[i + 1]
  const { PrismaClient } = await import('@prisma/client')
  const db = new PrismaClient()
  try {
    const name = which === 'aya' ? '鈴木彩' : '古賀'
    const flows = await db.flow.findMany({ where: { flowName: { contains: name } }, select: { id: true, apiKey: true, sttId: true } })
    for (const f of flows) {
      const stt = f.sttId ? await db.stt.findUnique({ where: { id: f.sttId } }) : null
      const c = ((stt as any)?.config ?? stt) as Record<string, unknown> | null
      if (c?.['enable-speaker-diarization']) {
        console.log(`[sim] flow: ${which} with speaker separation (…${f.id.slice(-6)})`)
        return f.apiKey
      }
    }
    throw new Error(`no ${which} flow with speaker separation; pass --flow`)
  } finally { await db.$disconnect() }
}

// The page: the local SDK, a mic this script controls (mixed into the recording with her voice), and an event log.
const PAGE = `<!doctype html><meta charset="utf-8"><title>sim</title><body>sim
<script type="module">
import { createSession } from '/dist/client.esm.js'
const t0 = performance.now()
const ROOM = __ROOM__
const log = (type, data) => { window.__events.push({ t: Math.round(performance.now() - t0), type, data }) }
window.__events = []
const ctx = new AudioContext({ sampleRate: ${RATE} })
const mic = ctx.createMediaStreamDestination()
const rec = ctx.createMediaStreamDestination()
const micGain = ctx.createGain(); micGain.connect(mic); micGain.connect(rec)
// A room's noise floor (about -50 dBFS), like a real microphone; __room(false) makes the input digitally silent.
const roomBuf = ctx.createBuffer(1, ${RATE} * 2, ${RATE}); { const d = roomBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.004 }
const room = ctx.createBufferSource(); room.buffer = roomBuf; room.loop = true
const roomGain = ctx.createGain(); roomGain.gain.value = ROOM ? 1 : 0; room.connect(roomGain); roomGain.connect(mic); room.start()
window.__room = (on) => { roomGain.gain.value = on ? 1 : 0; log('room-noise', { on }) }
window.__say = async (b64) => {
  if (ctx.state !== 'running') await ctx.resume()
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
  const buf = await ctx.decodeAudioData(bytes.buffer)
  const src = ctx.createBufferSource(); src.buffer = buf; src.connect(micGain)
  log('student-audio', { ms: Math.round(buf.duration * 1000) })
  await new Promise((r) => { src.onended = r; src.start() })
}
window.__noise = async (ms, level) => {
  if (ctx.state !== 'running') await ctx.resume()
  const n = Math.round(${RATE} * ms / 1000), buf = ctx.createBuffer(1, n, ${RATE}), d = buf.getChannelData(0)
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * level
  const src = ctx.createBufferSource(); src.buffer = buf; src.connect(micGain)
  log('noise', { ms, level })
  await new Promise((r) => { src.onended = r; src.start() })
}
const chunks = []
const recorder = new MediaRecorder(rec.stream, { mimeType: 'audio/webm' })
recorder.ondataavailable = (e) => chunks.push(e.data)
window.__stop = async () => {
  if (recorder.state !== 'inactive') { await new Promise((r) => { recorder.onstop = r; recorder.stop() }) }
  const b = new Uint8Array(await new Blob(chunks).arrayBuffer())
  let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768))
  return btoa(s)
}
window.__start = async (flowKey) => {
  await ctx.resume(); recorder.start(1000)
  const session = createSession({ flowKey, environment: __ENV__, resume: false, env: { getUserMedia: async () => mic.stream } })
  window.__session = session
  for (const ev of ['state', 'transcript', 'reply', 'agent', 'message', 'error', 'ended', 'connectTiming', 'usage', 'inputRequest']) {
    session.on(ev, (d) => { let v; try { v = JSON.parse(JSON.stringify(d ?? null)) } catch { v = String(d) } log(ev, v) })
  }
  session.on('agentAudio', (stream) => { log('agentAudio', {}); try { ctx.createMediaStreamSource(stream).connect(rec) } catch (e) { log('rec-error', String(e)) } })
  await session.start()
  log('started', { sessionId: session.sessionId ?? null })
}
</script>`

async function events(page: Page) { return page.evaluate(() => (window as any).__events as { t: number; type: string; data: any }[]) }
async function lastState(page: Page) {
  const e = await events(page)
  for (let i = e.length - 1; i >= 0; i--) if (e[i].type === 'state') return typeof e[i].data === 'string' ? e[i].data : e[i].data?.state
  return 'none'
}

async function waitReply(page: Page, maxMs = 45000) {
  const until = Date.now() + maxMs
  let spoke = false, quiet = 0
  while (Date.now() < until) {
    const s = await lastState(page)
    if (s === 'speaking') { spoke = true; quiet = 0 }
    else if (s === 'listening' && spoke) { quiet ||= Date.now(); if (Date.now() - quiet > 2500) return true }
    else if (s === 'ended') return false
    await page.waitForTimeout(200)
  }
  return false
}

async function whileSpeaking(page: Page, after: number, maxMs = 30000) {
  const until = Date.now() + maxMs
  while (Date.now() < until) {
    if ((await lastState(page)) === 'speaking') { await page.waitForTimeout(after); return true }
    await page.waitForTimeout(50)
  }
  return false
}

/** Waits until she has spoken and just stopped, then `after` ms: the student starting right after her. */
async function afterSpeaking(page: Page, after: number, maxMs = 45000) {
  const until = Date.now() + maxMs
  let spoke = false
  while (Date.now() < until) {
    const s = await lastState(page)
    if (s === 'speaking') spoke = true
    else if (s === 'listening' && spoke) { await page.waitForTimeout(after); return true }
    else if (s === 'ended') return false
    await page.waitForTimeout(30)
  }
  return false
}

async function run(s: Scenario, flow: string, key: string, out: string) {
  const audio = new Map<string, string>()
  for (const st of s.steps) if ('say' in st && !audio.has(st.say)) audio.set(st.say, await speak(st.say, key))

  const browser = await chromium.launch({ headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream'] })
  const ctx = await browser.newContext({ permissions: ['microphone'] })
  const page = await ctx.newPage()
  await page.route(`${ORIGIN}/**`, async (route) => {
    const u = new URL(route.request().url())
    if (u.pathname === '/' ) return route.fulfill({ contentType: 'text/html', body: PAGE.replace('__ROOM__', String(!process.argv.includes('--silent'))).replace('__ENV__', JSON.stringify(ENV)) })
    if (u.pathname.startsWith('/dist/')) return route.fulfill({ contentType: 'text/javascript', body: readFileSync(join(DIST, u.pathname.slice(6))) })
    return route.fulfill({ status: 404, body: '' })
  })
  // The voice server, forwarded from Node (IPv4, no CORS trouble for this test origin).
  await page.route(/voxio\.in\//, async (route) => {
    const req = route.request()
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors() })
    try {
      const res = await fetch(req.url(), {
        method: req.method(),
        headers: Object.fromEntries(Object.entries(await req.allHeaders()).filter(([k]) => !/^(host|content-length|connection|origin|referer)$/i.test(k) && !k.startsWith(':'))),
        body: req.method() === 'GET' || req.method() === 'HEAD' ? undefined : req.postDataBuffer() ?? undefined,
      })
      const headers = Object.fromEntries([...res.headers].filter(([k]) => !k.startsWith('access-control-') && !/^(content-encoding|content-length|transfer-encoding)$/i.test(k)))
      return route.fulfill({ status: res.status, headers: { ...headers, ...cors() }, body: Buffer.from(await res.arrayBuffer()) })
    } catch (e) { return route.abort() }
  })
  await page.goto(`${ORIGIN}/`)
  await page.waitForFunction(() => typeof (window as any).__start === 'function')

  const note = (type: string, data: unknown) => page.evaluate(([t, d]) => (window as any).__events.push({ t: -1, type: t, data: d }), [type, data] as const)
  await page.evaluate((k) => (window as any).__start(k), flow)
  const greeted = await waitReply(page, 30000)
  await note('runner', { greeted })

  for (const st of s.steps) {
    if ('say' in st) { await note('runner', { say: st.say }); await page.evaluate((b) => (window as any).__say(b), audio.get(st.say)!) }
    else if ('pause' in st) await page.waitForTimeout(st.pause)
    else if ('waitReply' in st) await note('runner', { replied: await waitReply(page) })
    else if ('whileSpeaking' in st) await note('runner', { speakingSeen: await whileSpeaking(page, st.whileSpeaking) })
    else if ('afterSpeaking' in st) await note('runner', { stoppedSeen: await afterSpeaking(page, st.afterSpeaking) })
    else if ('noise' in st) await page.evaluate(([ms, lv]) => (window as any).__noise(ms, lv), [st.noise, st.level ?? 0.2] as const)
    else if ('wait' in st) await page.waitForTimeout(st.wait)
    else if ('room' in st) await page.evaluate((on) => (window as any).__room(on), st.room)
  }

  const ev = await events(page)
  const sessionId = ev.find((e) => e.type === 'started')?.data?.sessionId ?? null
  await page.evaluate(() => (window as any).__session?.stop?.()).catch(() => {})
  await page.waitForTimeout(1500)
  const webm = await page.evaluate(() => (window as any).__stop()).catch(() => '')
  await browser.close()

  writeFileSync(join(out, `${s.id}.jsonl`), ev.map((e) => JSON.stringify(e)).join('\n') + '\n')
  if (webm) writeFileSync(join(out, `${s.id}.webm`), Buffer.from(webm, 'base64'))
  return { id: s.id, what: s.what, watch: s.watch, sessionId, greeted, events: ev.length }
}

function cors() {
  return { 'access-control-allow-origin': ORIGIN, 'access-control-allow-credentials': 'true', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,POST,PUT,DELETE,OPTIONS' }
}

/** One readable line per event, for the console. */
function line(e: { t: number; type: string; data: any }) {
  const d = e.data
  const txt = typeof d === 'string' ? d : d?.text ?? d?.speak ?? d?.say ?? d?.transcript ?? d?.state ?? (d && Object.keys(d).length ? JSON.stringify(d).slice(0, 180) : '')
  return `${e.t < 0 ? '      ' : String(e.t).padStart(6)} ${e.type.padEnd(14)} ${txt}`
}

async function main() {
  const args = process.argv.slice(2).filter((a, i, all) => !a.startsWith('--') && all[i - 1] !== '--flow' && all[i - 1] !== '--case')
  const ci = process.argv.indexOf('--case')
  const which = ci > 0 ? process.argv[ci + 1] : 'koga'
  const flow = await flowKey(which)
  const key = deepgramKey()
  const out = join(HERE, 'runs', new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19))
  mkdirSync(out, { recursive: true })
  const list = args.length ? SCENARIOS.filter((s) => args.includes(s.id)) : SCENARIOS
  const results = []
  for (const s of list) {
    console.log(`\n▶ ${s.id}: ${s.what}`)
    try {
      const r = await run(s, flow, key, out)
      results.push(r)
      console.log(`  session ${r.sessionId ?? '(not reported)'} · started ${new Date().toISOString()}`)
      for (const e of readFileSync(join(out, `${s.id}.jsonl`), 'utf8').trim().split('\n').map((l) => JSON.parse(l))) {
        if (e.type === 'level' || e.type === 'usage') continue
        console.log(line(e))
      }
    } catch (e) {
      results.push({ id: s.id, error: String(e) })
      console.log(`  ERROR ${String(e).slice(0, 300)}`)
    }
  }
  writeFileSync(join(out, 'results.json'), JSON.stringify(results, null, 2))
  console.log(`\nSaved ${out}`)
}

main().catch((e) => { console.error(e); process.exit(1) })
