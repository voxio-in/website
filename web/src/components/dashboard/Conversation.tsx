// One conversation, read back: the recording across the top, what was said under it (following
// the audio, and a click on a time jumps there), and what came of it. The Conversations page
// shows it beside the list; Home and an agent's Overview open it in a dialog.
//   phone  → the call recording, with a real waveform
//   avatar → the agent's video beside the caller's camera, played in sync
//   web    → the steps the agent took on the page

import { When } from '#/components/dashboard/When'
import { fmtDate } from '#/lib/dashboard/format'
import { getRouteApi } from '@tanstack/react-router'
import { DownloadIcon, Share2Icon } from 'lucide-react'
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'

import { channelOf, unwire } from '#/lib/dashboard/client'
import type { AgentFace, Session, WebActionEvent } from '#/lib/dashboard/types'
import { transcript } from '#/lib/dashboard/transcript'
import { getSessionDetail, getSessionRecording } from '#/server/dashboard/api'
import type { Parts } from '#/server/share/api'
import Icon from './Icon'
import { useFollow } from '#/lib/dashboard/follow'
import { AudioPlayer } from './kit/AudioPlayer'
import { VideoPlayer } from './kit/VideoPlayer'
import { MenuButton, MoreMenu } from './MoreMenu'
import { CopyButton, ExpandButton } from './kit/ExpandButton'
import { ShareSession } from './ShareSession'
import WirePanel from './test/WirePanel'
import { openedCall } from '#/lib/vavo/facts'
import { takeResult } from '#/lib/dashboard/result'
import { ResultCard } from './kit/ResultCard'
import { Dialog, Loading, Notice } from './ui'

/** What each kind of conversation is called on screen. */
export const CHANNEL = {
  phone: { short: 'Phone', title: 'Phone call' },
  avatar: { short: 'Video', title: 'Video call' },
  browser: { short: 'Website', title: 'Website call' },
  chat: { short: 'Chat', title: 'Chat' },
} as const

/** How a talk ended, for the ones that didn't simply finish. */
const ENDED: Record<string, string> = { 'no-answer': 'Nobody answered.', busy: 'The line was busy.', failed: 'The call didn’t go through.', canceled: 'It was cancelled.' }

/** The words the person searched for, marked in gold wherever they were said. */
export function Marked({ text, find }: { text: string; find?: string }) {
  const q = find?.trim()
  if (!q) return <>{text}</>
  const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig'))
  return <>{parts.map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : <Fragment key={i}>{p}</Fragment>))}</>
}

const dashboard = getRouteApi('/dashboard')

/** Opens a conversation from a list row: rows are slim, so the whole of it is fetched first. */
export function ConversationById({ flowKey, id, ...rest }: { flowKey: string; id: string } & Pick<ViewProps, 'find' | 'title' | 'foot'>) {
  const [got, setGot] = useState<{ session: Session; showData: boolean } | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [again, setAgain] = useState(0)
  const { labs } = dashboard.useRouteContext()
  const [sharing, setSharing] = useState(false)
  useEffect(() => {
    let gone = false
    setGot(null); setErr(null)
    getSessionDetail({ data: { key: flowKey, id } }).then((raw) => {
      if (gone) return
      const r = unwire<{ session: Session; showData: boolean }>(raw)
      if (r.ok) setGot(r.data)
      else setErr(r.reason)
    }).catch(() => { if (!gone) setErr('The connection dropped.') })
    return () => { gone = true }
  }, [flowKey, id, again])
  if (err) return <Notice kind="err">Couldn’t open this conversation. {err} <button type="button" className="db-textlink" onClick={() => setAgain((n) => n + 1)}>Try again</button></Notice>
  if (!got) return <Loading label="Opening the conversation" />
  return (
    <>
      <ConversationView key={got.session.sessionId} s={got.session} flowKey={flowKey} showData={got.showData} onShare={labs ? () => setSharing(true) : undefined} {...rest} />
      {sharing && <ShareSession flowKey={flowKey} s={got.session} onClose={() => setSharing(false)} />}
    </>
  )
}

/** The agent a conversation was with, as lists and dialogs show it. */
export type ConvoAgent = { key: string; name: string; face?: AgentFace; deleted?: boolean }

/** The same thing in a dialog. */
export function ConversationDialog({ c, onClose }: { c: { agent: ConvoAgent; id: string }; onClose: () => void }) {
  return (
    <Dialog title={c.agent.name} onClose={onClose} wide>
      {c.agent.deleted ? <DeletedNote name={c.agent.name} /> : <ConversationById flowKey={c.agent.key} id={c.id} />}
    </Dialog>
  )
}

export const DeletedNote = ({ name }: { name: string }) => <Notice>{name} was deleted, so its conversations can’t be opened any more.</Notice>

type ViewProps = {
  s: Session
  flowKey?: string
  /** False hides the agent's extra data (the agent's "Show extra data" setting). */
  showData: boolean
  /** Opens the share dialog, for people who may share. */
  onShare?: () => void
  /** A shared conversation: the parts it was shared with. */
  only?: Parts
  /** Words to mark in what was said. */
  find?: string
  /** A heading; a dialog has its own. */
  title?: ReactNode
  /** Buttons under it all. */
  foot?: ReactNode
}

export function ConversationView({ s: given, flowKey, showData, onShare, only, find, title, foot }: ViewProps) {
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
      const r = unwire<{ recordingUrl?: string; cameraUrl?: string; transcript: { role: string; content: string; at?: number }[] }>(raw)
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
  const kind = channelOf(s.type)
  // Starts from the flow's setting; the Data button flips it while this replay is open.
  const [dataOn, setDataOn] = useState(showData)
  const { turns: allTurns, result } = takeResult(transcript(s))
  const hasData = allTurns.some((t) => t.data)
  const turns = dataOn ? allTurns : allTurns.filter((t) => !t.data)
  const steps = s.webActions ?? []
  // VAvo may react to the last conversation opened, so he is told only what really happened in it.
  useEffect(() => {
    if (!flowKey) return
    openedCall({
      flow: flowKey, at: Date.parse(s.startTime), score: result?.score?.part, seconds: s.totalConnectedTime,
      said: allTurns.filter((t) => !t.ai && !t.data).map((t) => t.text).join('\n'),
      acted: steps.some((x) => x.status === 'ok'), failed: steps.some((x) => x.status === 'error'),
    })
    // Once for each conversation, and again when its recording's transcript arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s, flowKey])
  // Who the agent talked to, named for the channel.
  const them = kind === 'phone' ? 'Caller' : 'User'
  // Read back like the live test: copy the transcript, see what it did on the page, open the raw log.
  const actions = s.actions ?? []
  const wireLog = s.wire ?? []
  const [raw, setRaw] = useState(false)
  // Playback position, so the transcript can follow the audio and jump it.
  const [now, setNow] = useState<number | null>(null)
  const seekRef = useRef<((sec: number) => void) | null>(null)
  const current = now == null ? -1 : turns.reduce((at, t, i) => (t.at != null && t.at <= now + 0.25 ? i : at), -1)
  const listRef = useRef<HTMLDivElement>(null)
  // Opened from a search: start at the first place it was said.
  useEffect(() => { listRef.current?.querySelector('mark')?.scrollIntoView({ block: 'center' }) }, [find])
  const mediaRef = useRef<HTMLElement>(null)
  useFollow(listRef, '.db-turn.is-now', mediaRef, current)
  const transcriptText = () => [
      ...turns.map((t) => `${t.ai ? 'Agent' : them}: ${t.text}`),
      ...(result?.score ? [`Score: ${result.score.text}`] : []), ...(result?.feedback ? [`Feedback: ${result.feedback}`] : []),
    ].join('\n')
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
  // Beside the reading: copy and the audio file are always useful; data and the raw log are for developers.
  const tools = (
    <span className="db-btngroup" role="group" aria-label="This conversation">
      {onShare && <ExpandButton icon={<Share2Icon size={20} />} label="Share" onClick={onShare} />}
      {turns.length > 0 && <CopyButton text={transcriptText} />}
      {audioToo && <button type="button" className="db-gbtn" onClick={() => void downloadAudio()} disabled={savingAudio}><DownloadIcon size={20} />{savingAudio ? 'Saving…' : 'Audio'}</button>}
      {(hasData || wireLog.length > 0) && (
        <MoreMenu label="For developers">
          {hasData && <MenuButton onClick={() => setDataOn(!dataOn)}>{dataOn ? 'Hide the agent’s extra data' : 'Show the agent’s extra data'}</MenuButton>}
          {wireLog.length > 0 && <MenuButton onClick={() => setRaw(!raw)}>{raw ? 'Hide the raw log' : 'Show the raw log'}</MenuButton>}
        </MoreMenu>
      )}
    </span>
  )
  const media = (s.avatarVideoUrl ?? s.recordingUrl)
    ? <Recording src={(s.avatarVideoUrl ?? s.recordingUrl)!} camera={s.clientVideoUrl} name={fileName} onTime={setNow} seekRef={seekRef} />
    : asking ? <Loading label="Looking for the recording" />
    : kind !== 'chat' && only?.recording !== false ? <p className="db-muted">No recording yet. It can take a minute after the call ends.</p>
    : null

  const side = (kind === 'browser' && steps.length > 0) || actions.length > 0

  const who = kind === 'phone' && (s.from || s.to) ? ` ${s.from ? `from ${s.from}` : `to ${s.to}`}` : ''
  const ended = s.status === 'in-progress' ? ' Still open: saved up to the last message.' : s.status && s.status !== 'completed' ? ` ${ENDED[s.status] ?? 'It was cut short.'}` : ''

  return (
    <article className="db-convo">
      <header className="db-convo-head">
        <div>
          {title && <h2 className="db-h2">{title}</h2>}
          <p className="db-muted">{CHANNEL[kind].title}{who}, <When at={s.startTime} />.{ended}</p>
        </div>
        {tools}
      </header>
      {result && <ResultCard result={result} />}
      {media && <section className="db-convo-media" ref={mediaRef}>{media}</section>}
      {s.variables && Object.keys(s.variables).length > 0 && <Recorded vars={s.variables} start={s.startTime} seekRef={media ? seekRef : undefined} />}
      <div className={`db-convo-body${side ? '' : ' is-one'}`}>
        {turns.length > 0 ? (
          <div className="db-turns" ref={listRef}>
            {turns.map((t, i) => (
              <div key={i} className={`db-turn is-${t.ai ? 'ai' : 'user'}${t.data ? ' is-data' : ''}${i === current ? ' is-now' : ''}`}>
                {t.data ? <pre>{t.text}</pre> : <p><span className="db-vh">{t.ai ? 'Agent' : them}: </span><Marked text={t.text} find={find} /></p>}
                {t.at != null && <PlayFrom sec={t.at} seekRef={media ? seekRef : undefined} />}
              </div>
            ))}
          </div>
        ) : only?.chat !== false && <p className="db-muted">Nothing was written down for this one.</p>}
        {side && (
          <aside className="db-convo-side">
            {kind === 'browser' && steps.length > 0 && <Story events={steps} turns={allTurns} seekRef={media ? seekRef : undefined} now={now} them={them} />}
            {actions.length > 0 && (
              <section className="db-live-actions db-replay-actions">
                <span className="db-flabel">What it did on your website</span>
                <ul>{actions.map((a) => <li key={a.id}><Icon name="cursor" size={18} />{a.label}<Icon name="check" size={16} className="db-live-ok" /></li>)}</ul>
              </section>
            )}
          </aside>
        )}
      </div>
      {raw && wireLog.length > 0 && <div className="db-replay-wire"><WirePanel entries={wireLog} /></div>}
      {foot}
    </article>
  )
}

// ------------------------------------------------------------------ audio

const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`

/** Audio files play as audio. Anything else is checked for a picture first, with the orb up meanwhile. */
function Recording({ src, camera, name, onTime, seekRef }: {
  src: string
  camera?: string
  name: string
  onTime: (sec: number) => void
  seekRef: Seek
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
  if (!kind) return <div className="db-recwait"><Loading label="Loading recording" /></div>
  return kind === 'audio' ? <AudioPlayer src={src} name={name} onTime={onTime} seekRef={seekRef} /> : <DualVideo agent={src} client={camera} onTime={onTime} seekRef={seekRef} />
}

// ------------------------------------------------------------------ video

/** Agent video beside the caller's camera; the caller's follows the agent's play, pause and seek. */
function DualVideo({ agent, client, onTime, seekRef }: { agent: string; client?: string; onTime: (sec: number) => void; seekRef: Seek }) {
  const a = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    seekRef.current = (sec) => {
      const v = a.current
      if (!v) return
      v.currentTime = Math.min(sec, Number.isFinite(v.duration) ? v.duration : sec)
      void v.play().catch(() => {})
    }
    return () => { seekRef.current = null }
  }, [seekRef])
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
        <VideoPlayer src={agent} name="session" autoPlay videoRef={a} videoProps={{ onTimeUpdate: (e) => onTime(e.currentTarget.currentTime), onPlay: sync, onPause: sync, onSeeked: sync }} />
        {client && <figcaption><span className="db-livedot" />Agent</figcaption>}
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

type Seek = React.MutableRefObject<((sec: number) => void) | null>

/** A moment of the call: plays from there when there is a recording. */
function PlayFrom({ sec, seekRef, className = 'db-turn-time' }: { sec: number; seekRef?: Seek; className?: string }) {
  return seekRef
    ? <button type="button" className={className} onClick={() => seekRef.current?.(sec)} title="Play from here">{clock(sec)}</button>
    : <time className={className}>{clock(sec)}</time>
}

/** What the agent wrote down on this call: each thing's final value, when it was heard, and what it was before if it changed. */
function Recorded({ vars, start, seekRef }: { vars: NonNullable<Session['variables']>; start: string; seekRef?: Seek }) {
  const show = (v: unknown) => (v === true ? 'Yes' : v === false ? 'No' : v === null || v === undefined || v === '' ? 'Empty' : typeof v === 'object' ? JSON.stringify(v) : String(v))
  const name = (k: string) => k.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase())
  const into = (at?: string) => (at ? Math.round((Date.parse(at) - Date.parse(start)) / 1000) : NaN)
  // In the order it was heard; what it never got comes last.
  const heard = Object.entries(vars).map(([k, v]) => [k, v, into(v.history?.at(-1)?.at)] as const)
    .sort((a, b) => (Number.isNaN(a[2]) ? Infinity : a[2]) - (Number.isNaN(b[2]) ? Infinity : b[2]) || 0)
  return (
    <section className="db-recorded">
      <h3>What it wrote down</h3>
      <dl>
        {heard.map(([k, v, sec]) => {
          const past = v.history ?? []
          const was = past.slice(0, -1).map((h) => show(h.value)).filter((x, i, all) => x !== show(v.value) && x !== all[i - 1])
          return (
            <div key={k}>
              <dt>{name(k)}</dt>
              <dd><b>{show(v.value)}</b>{was.length > 0 && <small>Before: {was.join(', then ')}</small>}</dd>
              {sec >= 0 && <PlayFrom sec={sec} seekRef={seekRef} />}
            </div>
          )
        })}
      </dl>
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
  seekRef?: Seek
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
  const time = (sec: number) => <PlayFrom sec={sec} seekRef={seekRef} className="db-tl-time" />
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
