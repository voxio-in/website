import 'D:/vx/voice-bot-sdk/packages/voxioagent/dist/widget.esm.js'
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
