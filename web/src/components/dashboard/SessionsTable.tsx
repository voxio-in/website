// Paginated sessions. Each opens a replay dialog by type:
//   phone  → the call recording, with a real waveform
//   avatar → the agent's video beside the caller's camera, played in sync
//   web    → the steps the agent took on the page

import { useEffect, useMemo, useRef, useState } from 'react'

import { channelOf, isEstimated, sessionMinutes, fmtDate, fmtMin, unwire } from '#/lib/dashboard/client'
import { getSessionRecording } from '#/server/dashboard/api'
import { isTestSession, testSessionIds } from '#/lib/dashboard/testSessions'
import type { Session, WebActionEvent } from '#/lib/dashboard/types'
import Icon, { type IconName } from './Icon'
import { Pager, TableCard, TableFilter, usePaged } from './TableCard'
import { Dialog, Loading, rowLink } from './ui'
import WirePanel from './test/WirePanel'
import { VideoPlayer } from './kit/VideoPlayer'
import { AudioPlayer } from './kit/AudioPlayer'
import { DownloadIcon } from 'lucide-react'

const PAGE = 10

const CHANNELS = [
  { value: 'all', label: 'All channels' },
  { value: 'phone', label: 'Phone' },
  { value: 'browser', label: 'Web' },
  { value: 'avatar', label: 'Video' },
  { value: 'chat', label: 'Chat' },
]
// Most sessions record no status, so "unknown" is its own answer, never counted as completed.
const STATES = [
  { value: 'all', label: 'All statuses' },
  { value: 'completed', label: 'Completed' },
  { value: 'other', label: 'Didn’t finish' },
  { value: 'unknown', label: 'Not recorded' },
]
// Real sessions first: tests are the owner's own tries, one click away.
const WHO = [
  { value: 'real', label: 'Real sessions' },
  { value: 'all', label: 'With tests' },
  { value: 'tests', label: 'Only tests' },
]

const CHANNEL = {
  phone: { label: 'Phone', icon: 'phone', replay: 'Play recording', title: 'Call recording' },
  avatar: { label: 'Video', icon: 'avatar', replay: 'Watch', title: 'Video session' },
  browser: { label: 'Web', icon: 'cursor', replay: 'View steps', title: 'Web session' },
  chat: { label: 'Chat', icon: 'list', replay: 'Open', title: 'Chat' },
} satisfies Record<string, { label: string; icon: IconName; replay: string; title: string }>
const channel = (t: string) => CHANNEL[channelOf(t)]
const stateOf = (s: Session) => (!s.status ? 'unknown' : s.status === 'completed' ? 'completed' : 'other')

export default function SessionsTable({ sessions, empty = 'No sessions yet.', highlight, flowKey, showData = true }: {
  /** False hides the agent's extra data in replays (the flow's "Show extra data" setting). */
  showData?: boolean
  sessions: Session[]
  /** The flow these belong to; lets the replay fetch a recording from the voice server. */
  flowKey?: string
  empty?: string
  /** A session to show and mark, e.g. the one a test just made. */
  highlight?: string
}) {
  const [open, setOpen] = useState<Session | null>(null)
  const [q, setQ] = useState('')
  const [chan, setChan] = useState('all')
  const [state, setState] = useState('all')
  // Read after mount: the list lives in this browser only.
  const [tests, setTests] = useState<Set<string>>(() => new Set())
  useEffect(() => setTests(testSessionIds()), [sessions])
  // A test that was just run (?session=) must be visible, so it opens with tests shown.
  const [picked, setWho] = useState(() => (highlight && sessions.find((s) => s.sessionId === highlight)?.test ? 'all' : 'real'))
  // Until there is a real session, the tests are the history: show them, and no Show filter.
  const anyReal = useMemo(() => sessions.some((s) => !isTestSession(s, tests)), [sessions, tests])
  const who = anyReal ? picked : 'all'
  const rowsAll = useMemo(() => {
    // "/filter refund" (or just "refund") matches numbers, date, type, status and the transcript.
    const needle = q.trim().replace(/^\/filter\s*/i, '').toLowerCase()
    const said = (t: unknown) => (typeof t === 'string' ? t : Array.isArray(t) ? t.map((x) => (x as { content?: string })?.content ?? '').join(' ') : '')
    return sessions
      .filter((s) => who === 'all' || (who === 'tests') === isTestSession(s, tests))
      .filter((s) => chan === 'all' || channelOf(s.type) === chan)
      .filter((s) => state === 'all' || state === stateOf(s))
      .filter((s) => !needle || `${s.from ?? ''} ${s.to ?? ''} ${s.status ?? ''} ${s.type} ${fmtDate(s.startTime)} ${said(s.transcription)}`.toLowerCase().includes(needle))
  }, [sessions, q, chan, state, who, tests])
  const paged = usePaged(rowsAll, PAGE)
  const { setPage } = paged
  const hasTests = useMemo(() => sessions.some((s) => isTestSession(s, tests)), [sessions, tests])
  const marked = useRef<HTMLTableRowElement>(null)
  useEffect(() => {
    const i = highlight ? rowsAll.findIndex((s) => s.sessionId === highlight) : -1
    if (i >= 0) setPage(Math.floor(i / PAGE) + 1)
  }, [highlight, rowsAll, setPage])
  useEffect(() => { marked.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }) }, [highlight, paged.page])


  return (
    <TableCard
      title="Sessions"
      search={sessions.length ? { value: q, onChange: setQ, placeholder: 'Search, or /filter <keyword>', count: `${rowsAll.length.toLocaleString()} of ${sessions.length.toLocaleString()}` } : undefined}
      filters={sessions.length ? <>
        {hasTests && anyReal && <TableFilter label="Show" value={who} options={WHO} onChange={setWho} />}
        <TableFilter label="Filter by channel" value={chan} options={CHANNELS} onChange={setChan} />
        <TableFilter label="Filter by status" value={state} options={STATES} onChange={setState} />
      </> : undefined}
      footer={<Pager {...paged} />}
    >
      {!sessions.length ? <p className="db-tcard-empty">{empty}</p> : !rowsAll.length ? <p className="db-tcard-empty">No sessions match. Try another search or filter.</p> : (
      <table className="db-flows db-sesstable">
        <thead>
          <tr><th>When</th><th>What was said</th><th>Channel</th><th>Caller</th><th className="db-num">Minutes</th><th>Status</th><th aria-label="Replay" /></tr>
        </thead>
        <tbody>
          {paged.shown.map((s) => {
            const c = channel(s.type)
            const replayable = !!(s.recordingUrl || s.avatarVideoUrl || s.webActions?.length)
            // A web call with a recording but no steps (imported ones) plays like a call.
            const steps = channelOf(s.type) === 'browser' && !!s.webActions?.length
            return (
              <tr key={s.sessionId} {...rowLink(() => setOpen(s))} ref={s.sessionId === highlight ? marked : undefined}
                className={s.sessionId === highlight ? 'is-marked' : undefined}>
                <td className="db-whencell">{fmtDate(s.startTime)}{isTestSession(s, tests) && <span className="db-testchip">Test</span>}</td>
                <td className="db-saidcell">{firstWords(s) || <span className="db-muted">—</span>}</td>
                <td><span className="db-channel"><Icon name={c.icon} size={16} />{c.label}</span></td>
                <td className="db-mono">{s.from ?? s.to ?? '—'}</td>
                <td className="db-num">{fmtMin(sessionMinutes(s))}{isEstimated(s) && <span className="db-est" title="Estimated minutes"> est.</span>}</td>
                <td><StatusText s={s} /></td>
                <td className="db-actcell">
                  {replayable && (
                    <button className="db-replaybtn" onClick={() => setOpen(s)}>
                      <Icon name={steps ? 'list' : 'play'} size={14} />{steps ? c.replay : channelOf(s.type) === 'browser' ? 'Play recording' : c.replay}
                    </button>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      )}
      {open && <ReplayDialog s={open} flowKey={flowKey} showData={showData} onClose={() => setOpen(null)} />}
    </TableCard>
  )
}

/** An unrecorded status reads as unknown, not as completed. */
function StatusText({ s }: { s: Session }) {
  const st = stateOf(s)
  if (st === 'unknown') return <span className="db-status" title="This session didn’t record how it ended">—</span>
  if (st === 'completed') return <span className="db-status is-ok">Completed</span>
  return <span className={`db-status ${s.status?.startsWith('scheduled') ? '' : 'is-err'}`}>{s.status}</span>
}

/** The caller's first words, or the agent's when the caller said nothing: what the session was about. */
function firstWords(s: Session): string {
  const turns = transcript(s).filter((t) => !t.data)
  // Speaker tags ("<speaker_1>") are the recogniser's, not words anyone said.
  return (turns.find((t) => !t.ai) ?? turns[0])?.text.replace(/<speaker_\d+>\s*/g, '').slice(0, 140) ?? ''
}

// ------------------------------------------------------------------ dialog

export function ReplayDialog({ s: given, flowKey, showData, onClose }: { s: Session; flowKey?: string; showData: boolean; onClose: () => void }) {
  // Web and video sessions are recorded by the voice server; fetch it (and its
  // two-sided transcript) only when the stored session has no recording: the
  // list already carries a signed link, and swapping it would restart the load.
  const [s, setS] = useState(given)
  const [asking, setAsking] = useState(false)
  useEffect(() => {
    setS(given)
    if (given.recordingUrl || !flowKey || channelOf(given.type) === 'chat') return
    let gone = false
    setAsking(true)
    getSessionRecording({ data: { key: flowKey, id: given.sessionId } }).then((raw) => {
      if (gone) return
      const r = unwire<{ recordingUrl?: string; cameraUrl?: string; transcript: { role: string; content: string }[] }>(raw)
      if (r.ok) setS((x) => ({
        ...x,
        recordingUrl: r.data.recordingUrl ?? x.recordingUrl,
        clientVideoUrl: r.data.cameraUrl ?? x.clientVideoUrl,
        // Keep the saved transcript when it carries the agent's extra data (frame, score…): the server's has only words.
        transcription: Array.isArray(x.transcription) && x.transcription.some((t: { data?: boolean }) => t?.data) ? x.transcription
          : r.data.transcript.length >= (Array.isArray(x.transcription) ? x.transcription.length : 0) && r.data.transcript.length ? r.data.transcript : x.transcription,
      }))
    }).catch(() => {}).finally(() => { if (!gone) setAsking(false) })
    return () => { gone = true }
  }, [given, flowKey])
  const c = channel(s.type)
  const kind = channelOf(s.type)
  // Starts from the flow's setting; the Data button flips it while this replay is open.
  const [dataOn, setDataOn] = useState(showData)
  const allTurns = transcript(s)
  const hasData = allTurns.some((t) => t.data)
  const turns = dataOn ? allTurns : allTurns.filter((t) => !t.data)
  const steps = s.webActions ?? []
  // Who the agent talked to, named for the channel.
  const them = kind === 'phone' ? 'Caller' : 'User'
  // Read back like the live test: copy the transcript, see what it did on the page, open the raw log.
  const actions = s.actions ?? []
  const wireLog = s.wire ?? []
  const [raw, setRaw] = useState(false)
  const [copied, setCopied] = useState(false)
  // Playback position, so the transcript can follow the audio and jump it.
  const [now, setNow] = useState<number | null>(null)
  const seekRef = useRef<((sec: number) => void) | null>(null)
  const current = now == null ? -1 : turns.reduce((at, t, i) => (t.at != null && t.at <= now + 0.25 ? i : at), -1)
  const listRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const box = listRef.current
    const el = box?.querySelector<HTMLElement>('.db-turn.is-now')
    if (!box || !el) return
    const top = el.offsetTop - box.offsetTop
    if (top < box.scrollTop || top + el.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTo({ top: top - 24, behavior: 'smooth' })
  }, [current])
  const copyTranscript = () => {
    const text = turns.map((t) => `${t.ai ? 'Agent' : them}: ${t.text}`).join('\n')
    void navigator.clipboard?.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1200)
  }
  // Avatar sessions show the video; their audio recording is a separate file, offered here.
  const fileName = `session-${fmtDate(s.startTime).replace(/[^\w]+/g, '-')}`
  const audioToo = !!(s.avatarVideoUrl && s.recordingUrl && s.recordingUrl !== s.avatarVideoUrl)
  const [savingAudio, setSavingAudio] = useState(false)
  const downloadAudio = async () => {
    if (!s.recordingUrl) return
    setSavingAudio(true)
    try {
      // Signed links are on another origin, where <a download> is ignored: fetch the file, then save it.
      const blob = await (await fetch(s.recordingUrl)).blob()
      const url = URL.createObjectURL(blob)
      const ext = blob.type.split('/')[1]?.split(';')[0]?.replace('mpeg', 'mp3') || 'mp3'
      Object.assign(document.createElement('a'), { href: url, download: `${fileName}-audio.${ext}` }).click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch {
      window.open(s.recordingUrl, '_blank', 'noopener')
    }
    setSavingAudio(false)
  }
  const tools = (hasData || wireLog.length > 0 || audioToo) && (
    <>
      {audioToo && (
        <button type="button" className="db-btn db-btn-icon" onClick={() => void downloadAudio()} disabled={savingAudio} title="Download the audio recording of this session">
          <DownloadIcon size={18} />{savingAudio ? 'Saving…' : 'Download audio'}
        </button>
      )}
      {hasData && (
        <button type="button" className={`db-btn db-btn-icon${dataOn ? ' is-on' : ''}`} aria-pressed={dataOn} onClick={() => setDataOn(!dataOn)}
          title="Show or hide the agent's extra data in this replay. To change it for the flow, use Behaviour.">
          <Icon name="list" size={18} />{dataOn ? 'Hide data' : 'Show data'}
        </button>
      )}
      {wireLog.length > 0 && <button type="button" className={`db-btn db-btn-icon${raw ? ' is-on' : ''}`} aria-pressed={raw} onClick={() => setRaw(!raw)}><Icon name="code" size={18} />Raw</button>}
    </>
  )
  const media = (s.avatarVideoUrl ?? s.recordingUrl)
    ? <Recording src={(s.avatarVideoUrl ?? s.recordingUrl)!} camera={s.clientVideoUrl} name={fileName} onTime={setNow} seekRef={seekRef} />
    : asking ? <Loading label="Looking for the recording" />
    : kind !== 'chat' ? <p className="db-muted">No recording for this session yet. It can take a minute after the call ends.</p>
    : null

  const side = (s.variables && Object.keys(s.variables).length > 0) || (kind === 'browser' && steps.length > 0) || actions.length > 0

  return (
    <Dialog title={c.title} sub={fmtDate(s.startTime)} onClose={onClose} wide actions={tools || undefined}>
      {/* The recording across the top; the transcript on the left, what came of the call on the right. */}
      {media && <section className="db-replay-media">{media}</section>}
      <div className={`db-replay${side ? '' : ' is-one'}`}>
        <section className="db-replay-text">
          <div className="db-replay-texthead">
            <h3 className="db-replay-title">Transcript</h3>
            {turns.length > 0 && (
              <button type="button" className="db-iconbtn" onClick={copyTranscript} title={copied ? 'Copied' : 'Copy transcript'} aria-label="Copy transcript">
                <Icon name={copied ? 'check' : 'copy'} size={20} />
              </button>
            )}
          </div>
          {turns.length > 0 ? (
            <div className="db-transcript" ref={listRef}>
              {turns.map((t, i) => (
                <div key={i} className={`db-turn is-${t.ai ? 'ai' : 'user'}${i === current ? ' is-now' : ''}`}>
                  <span className="db-turn-who">{t.ai ? (t.data ? 'Agent · data' : 'Agent') : them}</span>
                  {t.data ? <pre className="db-turn-data">{t.text}</pre> : <p>{t.text}</p>}
                  {t.at != null && (seekRef.current
                    ? <button type="button" className="db-turn-time is-seek" onClick={() => seekRef.current?.(t.at!)} title="Play from here">{clock(t.at)}</button>
                    : <time className="db-turn-time">{clock(t.at)}</time>)}
                </div>
              ))}
            </div>
          ) : <p className="db-muted">No transcript for this session.</p>}
          {raw && wireLog.length > 0 && <div className="db-replay-wire"><WirePanel entries={wireLog} /></div>}
        </section>
        {side && (
          <aside className="db-replay-side">
            {s.variables && Object.keys(s.variables).length > 0 && <Recorded vars={s.variables!} start={s.startTime} />}
            {kind === 'browser' && steps.length > 0 && <Story events={steps} turns={allTurns} seekRef={seekRef} now={now} them={them} />}
            {actions.length > 0 && (
              <section className="db-live-actions db-replay-actions">
                <span className="db-flabel">What it did on your website</span>
                <ul>{actions.map((a) => <li key={a.id}><Icon name="cursor" size={15} />{a.label}<Icon name="check" size={14} className="db-live-ok" /></li>)}</ul>
              </section>
            )}
          </aside>
        )}
      </div>
    </Dialog>
  )
}

// ------------------------------------------------------------------ audio

const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`

/** Big play button, a waveform drawn from the actual audio, click-to-seek. */
/** Audio files play as audio. Anything else is checked for a picture first, with the orb up meanwhile. */
function Recording({ src, camera, name, onTime, seekRef }: {
  src: string
  camera?: string
  name: string
  onTime: (sec: number) => void
  seekRef: React.MutableRefObject<((sec: number) => void) | null>
}) {
  const known = /\.(mp3|wav|m4a|ogg|opus|aac)(\?|$)/i.test(src) || src.startsWith('/api/sample-recording')
  const [kind, setKind] = useState<'audio' | 'video' | null>(known ? 'audio' : null)
  useEffect(() => {
    if (known) { setKind('audio'); return }
    setKind(null)
    const v = document.createElement('video')
    v.preload = 'metadata'
    v.onloadedmetadata = () => setKind(v.videoWidth ? 'video' : 'audio')
    v.onerror = () => setKind('audio')
    v.src = src
    return () => { v.onloadedmetadata = v.onerror = null; v.removeAttribute('src'); v.load() }
  }, [src, known])
  if (!kind) return <Loading label="Loading recording" />
  return kind === 'audio' ? <AudioPlayer src={src} name={name} onTime={onTime} seekRef={seekRef} /> : <DualVideo agent={src} client={camera} />
}

// ------------------------------------------------------------------ video

/** Agent video beside the caller's camera; the caller's follows the agent's play, pause and seek. */
function DualVideo({ agent, client }: { agent: string; client?: string }) {
  const a = useRef<HTMLVideoElement>(null)
  const b = useRef<HTMLVideoElement>(null)
  const sync = () => {
    if (!a.current || !b.current) return
    b.current.currentTime = a.current.currentTime
    if (a.current.paused) b.current.pause()
    else b.current.play().catch(() => {})
  }
  return (
    <div className={`db-dualvideo${client ? '' : ' is-single'}`}>
      <figure>
        <VideoPlayer src={agent} name="session" autoPlay videoRef={a} videoProps={{ onPlay: sync, onPause: sync, onSeeked: sync }} />
        <figcaption><span className="db-livedot" />Agent</figcaption>
      </figure>
      {client ? (
        <figure>
          <video ref={b} src={client} muted playsInline />
          <figcaption><span className="db-livedot is-user" />Caller’s camera</figcaption>
        </figure>
      ) : null}
    </div>
  )
}

// ------------------------------------------------------------------ steps

const STATUS: Record<WebActionEvent['status'], { label: string; cls: string }> = {
  ok: { label: 'Done', cls: 'is-ok' },
  error: { label: 'Failed on the page', cls: 'is-err' },
  timeout: { label: 'Page didn’t respond', cls: 'is-err' },
  interrupted: { label: 'Caller interrupted', cls: 'is-warn' },
  no_channel: { label: 'Page not connected', cls: 'is-err' },
}

/** What the agent recorded on this call: each field's final value, and when it was found or changed (turn, time into the call). */
function Recorded({ vars, start }: { vars: NonNullable<Session['variables']>; start: string }) {
  const show = (v: unknown) => (v === true ? 'yes' : v === false ? 'no' : v === null || v === '' ? 'cleared' : typeof v === 'object' ? JSON.stringify(v) : String(v))
  const into = (at?: string) => {
    const s = at ? Math.round((new Date(at).getTime() - new Date(start).getTime()) / 1000) : NaN
    return Number.isFinite(s) && s >= 0 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : ''
  }
  return (
    <section className="db-recorded">
      <span className="db-flabel">What it recorded</span>
      <ul>
        {Object.entries(vars).map(([name, v]) => (
          <li key={name}>
            <span className="db-recorded-name">{name.replace(/_/g, ' ')}</span>
            <strong>{show(v.value)}</strong>
            {(v.history?.length ?? 0) > 0 && (
              <span className="db-recorded-hist">
                {v.history!.map((h, k) => <span key={k}>{v.history!.length > 1 ? `${show(h.value)} ` : ''}{h.turn != null ? `turn ${h.turn}` : ''}{into(h.at) ? ` · ${into(h.at)}` : ''}</span>)}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

const VERB: Record<string, string> = {
  navigate: 'Opened', open: 'Opened', click: 'Clicked', highlight: 'Highlighted', fill: 'Filled in', type: 'Typed in',
  select: 'Picked', scroll: 'Scrolled to', scroll_to: 'Scrolled to', hover: 'Pointed at', read: 'Read', back: 'Went back',
}
const verb = (t: string) => VERB[t] ?? t.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase())

/**
 * What the agent did, grouped under the visitor's question that led to it: the question, then each step in the
 * page's own words (what it touched and on which page), with the selector only when nothing better was recorded.
 * Times jump the recording when there is one.
 */
function Story({ events, turns, seekRef, now, them }: {
  events: WebActionEvent[]
  turns: { ai: boolean; text: string; at?: number; data?: boolean }[]
  seekRef: React.MutableRefObject<((sec: number) => void) | null>
  now: number | null
  them: string
}) {
  const asked = turns.filter((t) => !t.ai && !t.data && t.at != null)
  // Each step belongs to the last thing the visitor said before it.
  const groups: { q?: { text: string; at: number }; steps: WebActionEvent[] }[] = []
  for (const e of events) {
    const q = asked.filter((t) => t.at! <= e.at + 0.5).pop()
    const last = groups[groups.length - 1]
    if (last && last.q?.at === q?.at) last.steps.push(e)
    else groups.push({ q: q ? { text: q.text, at: q.at! } : undefined, steps: [e] })
  }
  const current = now == null ? -1 : events.reduce((at, e, i) => (e.at <= now + 0.25 ? i : at), -1)
  const time = (sec: number) => seekRef.current
    ? <button type="button" className="db-tl-time is-seek" onClick={() => seekRef.current?.(sec)} title="Play from here">{clock(sec)}</button>
    : <span className="db-tl-time">{clock(sec)}</span>
  const done = events.filter((e) => e.status === 'ok').length
  let n = -1
  return (
    <section className="db-story">
      <span className="db-flabel">What it did on the website</span>
      <p className="db-story-sum">{events.length} step{events.length === 1 ? '' : 's'} · {done} worked{events.length - done ? ` · ${events.length - done} didn’t` : ''}</p>
      {groups.map((g, gi) => (
        <div key={gi} className="db-story-q">
          <div className="db-story-ask">
            <span className="db-turn-who">{g.q ? them : 'On its own'}</span>
            {g.q ? <p>“{g.q.text}”</p> : <p className="db-muted">Before the visitor asked anything</p>}
            {g.q && time(g.q.at)}
          </div>
          <ol className="db-timeline">
            {g.steps.map((e) => {
              n += 1
              const i = n
              const st = STATUS[e.status]
              const what = e.label ?? (e.action.type === 'navigate' || e.action.type === 'open' ? (e.title ?? e.action.target) : undefined)
              return (
                <li key={i} className={`${st.cls}${i === current ? ' is-now' : ''}`}>
                  <span className="db-tl-dot">{e.status === 'ok' ? <Icon name="check" size={12} /> : i + 1}</span>
                  <div className="db-tl-body">
                    <div className="db-tl-top">
                      <span className="db-tl-action"><b>{verb(e.action.type)}</b>{what ? <span className="db-tl-what">{what}</span> : e.action.target && <code>{e.action.target}</code>}</span>
                      {time(e.at)}
                    </div>
                    {e.items && e.items.length > 0 && (
                      <ul className="db-tl-items">{e.items.map((a, k) => <li key={k}><b>{verb(a.type)}</b>{a.target && <code>{a.target}</code>}{a.value && <> = {a.value}</>}</li>)}</ul>
                    )}
                    {!e.items && e.action.value && <p className="db-tl-said">= {e.action.value}</p>}
                    {e.said && <p className="db-tl-said">Said “{e.said}”</p>}
                    <span className={`db-tl-status ${st.cls}`}>{st.label}{(e.title || e.page) && <small> · on {e.title ?? e.page}</small>}{e.status === 'ok' && e.navigating && <small> · opened the page</small>}</span>
                    {e.detail && e.status !== 'ok' && <p className="db-tl-said">{e.detail}</p>}
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      ))}
    </section>
  )
}

/** The voice server stores user turns as `{"user_input": "…"}`; show just the words. */
function spoken(v: unknown): string {
  const text = String(v ?? '')
  if (!text.startsWith('{')) return text
  try {
    const o = JSON.parse(text)
    return typeof o?.user_input === 'string' ? o.user_input : text
  } catch { return text }
}

function transcript(s: Session): { ai: boolean; text: string; at?: number; data?: boolean }[] {
  const t = s.transcription
  const ai = (r: string) => /assist|ai|agent|bot/i.test(r)
  const at = (x: any) => (typeof x.at === 'number' ? x.at : typeof x.offset === 'number' ? x.offset : undefined)
  if (Array.isArray(t)) return t.map((x: any) => (x.data
    ? { ai: true, text: String(x.content ?? ''), at: at(x), data: true }
    : { ai: ai(String(x.role ?? x.speaker ?? '')), text: spoken(x.content ?? x.text), at: at(x) })).filter((x) => x.text)
  if (typeof t === 'string') return t.split('\n').filter(Boolean).map((line) => {
    const m = line.match(/^(\w+):\s*(.*)$/)
    return m ? { ai: ai(m[1]), text: m[2] } : { ai: false, text: line }
  })
  return []
}
