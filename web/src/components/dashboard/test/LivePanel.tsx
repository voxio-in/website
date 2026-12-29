// The call screen, shared by the browser, chat and phone tests and by the public page a link opens.
//
// It is laid out like a call: whoever you are talking to in the middle, what both of you say beside
// them, and the buttons in one row at the bottom, with End last. The same person stays on screen
// from "Connecting" to the end, so nothing jumps. "Words" hides or shows the written side.
// Presentational only: no SDK import.

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CaptionsIcon, MicIcon, MicOffIcon, PhoneOffIcon, SendHorizontal, Volume1Icon, Volume2Icon, VolumeXIcon } from 'lucide-react'

import { AgentPic } from '../AgentPic'
import Icon from '../Icon'
import { takeResult } from '#/lib/dashboard/result'
import type { AgentFace } from '#/lib/dashboard/types'
import { calm } from '#/lib/motion'
import { ResultCard } from '../kit/ResultCard'

export type LiveState = 'idle' | 'connecting' | 'listening' | 'thinking' | 'speaking' | 'ringing' | 'in-call' | 'ended' | 'error'
export type Line = {
  role: 'user' | 'agent'; text: string; final: boolean
  /** Agent turn number, to join one reply's sentences. */ turn?: number
  /** Extra keys a node sent besides the spoken line, shown as raw JSON. */ data?: boolean
}
export type PageAction = { id: string; label: string }
/** Who is on the other side: their name and picture. */
export type Who = { name: string; id?: string; tile?: string; face?: AgentFace }

const LABEL: Record<LiveState, string> = {
  idle: 'Ready',
  connecting: 'Connecting…',
  listening: 'Listening to you',
  thinking: 'Thinking…',
  speaking: 'Speaking',
  ringing: 'Ringing…',
  'in-call': 'On the call',
  ended: 'Call ended',
  error: 'The call stopped',
}

const SPRING = { type: 'spring', stiffness: 380, damping: 38, mass: 0.9 } as const
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export default function LivePanel({
  state: rawState, labels, startedAt, lines: given, showData = true, actions, userLevel, agentStream, selfStream, voice, who, muted, onMute, talk, onTalk, agentVolume, onAgentVolume, onEnd, endLabel = 'End', onSend, error, after,
}: {
  state: LiveState
  /** Replace the words for some states, e.g. "Your turn" in a chat. */
  labels?: Partial<Record<LiveState, string>>
  /** When the call connected, for the timer. */
  startedAt: number | null
  lines: Line[]
  /** False hides the agent's extra data bubbles (the flow's "Show extra data" setting). A score and feedback always show. */
  showData?: boolean
  actions?: PageAction[]
  /** Microphone level getter, 0–1: the ring round the picture grows with your voice. */
  userLevel?: () => number
  /** The agent's face, when the call has one. */
  agentStream?: MediaStream | null
  /** The tester's own camera, when they share it. */
  selfStream?: MediaStream | null
  /** A spoken call (browser or phone): shows who you are talking to. */
  voice?: boolean
  who?: Who
  muted?: boolean
  onMute?: () => void
  /** Push-to-talk call: the talk state, and press (true) / release (false). Shows a Hold to talk button. */
  talk?: 'idle' | 'open' | 'closing'
  onTalk?: (down: boolean) => void
  /** The agent's loudness on this screen, 0–100; shows the volume control when given. */
  agentVolume?: number
  onAgentVolume?: (v: number) => void
  onEnd?: () => void
  endLabel?: string
  /** Typed input; returns false if it could not be sent. */
  onSend?: (text: string) => boolean
  /** What went wrong, in plain words. */
  error?: string | null
  /** What to do once it is over, as joined buttons; the main one last. */
  after?: ReactNode
}) {
  // Starts from the flow's setting; the Data button flips it for this test only.
  const [dataOn, setDataOn] = useState(showData)
  useEffect(() => setDataOn(showData), [showData])
  const { turns: allLines, result } = takeResult(given)
  const hasData = allLines.some((l) => l.data)
  const lines = dataOn ? allLines : allLines.filter((l) => !l.data)
  // Speaking, listening and thinking flip on short pauses; show a change only once it has held 200 ms.
  const state = useSteady(rawState)
  const live = state !== 'idle' && state !== 'ended' && state !== 'error'
  // It was over before anyone was there: say so, with a way to try again, and nothing else.
  const never = !live && !startedAt && !given.length
  const connecting = state === 'connecting' || state === 'ringing'
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!live || !startedAt) return
    const t = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(t)
  }, [live, startedAt])
  const seconds = startedAt ? Math.max(0, Math.round((now - startedAt) / 1000)) : 0
  const label = labels?.[state] ?? LABEL[state]

  const [wordsOn, setWordsOn] = useState(true)
  // A phone call's words only arrive when it is over, so there is nothing to show beside it.
  const hasWords = !connecting && !never && (!live || !!onSend || lines.length > 0)
  const words = hasWords && (wordsOn || !voice || !live)

  // Follow the words unless the reader scrolled up.
  const list = useRef<HTMLDivElement>(null)
  const stuck = useRef(true)
  useEffect(() => {
    const el = list.current
    if (el && stuck.current) el.scrollTop = el.scrollHeight
  }, [lines, words])

  const [text, setText] = useState('')
  // The words fly from the box to their place in the list.
  const input = useRef<HTMLInputElement>(null)
  const flight = useRef<Flight | null>(null)
  const send = () => {
    const t = text.trim()
    if (!t) return
    const r = input.current?.getBoundingClientRect()
    if (onSend?.(t)) {
      if (r) flight.current = { text: t, from: { x: r.left + 20, y: r.top + r.height / 2 }, after: lines.length }
      setText('')
    }
  }

  return (
    <section className="db-live" data-state={state} data-never={never || undefined}>
      {!live && (
        <header className="db-live-over">
          {never && who && <AgentPic id={who.id} tile={who.tile} face={who.face} size={132} />}
          <h3>{never ? (error ? 'It didn’t start' : 'Cancelled') : label}{startedAt ? <> after <span className="db-live-clock">{clock(seconds)}</span></> : null}</h3>
          {error && (never || state === 'error') && <p className="db-live-error" role="alert">{error}</p>}
          {result && <ResultCard result={result} />}
        </header>
      )}

      {!never && <div className="db-live-main" data-words={words || undefined}>
        {voice && live && (
          <motion.div layout={calm() ? false : 'position'} transition={SPRING} className="db-live-who">
            <Presence who={who} state={state} level={muted ? undefined : userLevel} them={agentStream} me={selfStream} />
            <p className="db-live-state" role="status">
              <b>{muted && state === 'listening' ? 'Your microphone is off' : label}</b>
              {startedAt && !connecting && <span className="db-live-clock">{clock(seconds)}</span>}
            </p>
            {connecting && state !== 'ringing' && <MicHint />}
          </motion.div>
        )}
        <AnimatePresence initial={false} mode="popLayout">
          {words && (
            <motion.div key="words" className="db-live-words" initial={{ opacity: 0, x: calm() ? 0 : 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={SPRING}>
              <div className="db-live-lines db-turns" ref={list}
                onScroll={(e) => { const el = e.currentTarget; stuck.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40 }}>
                {lines.length === 0 && <p className="db-live-none">{live ? 'What you both say is written here.' : 'Nothing was said.'}</p>}
                {lines.map((l, i) => <Turn key={i} line={l} index={i} flight={flight} />)}
              </div>
              {error && live && <p className="db-err-text" role="alert">{error}</p>}
              {onSend && live && (
                <div className="db-live-type db-btngroup" role="group">
                  <input ref={input} className="db-in db-gin" aria-label="Your message" placeholder={voice ? 'Or type to it' : 'Type a message'} value={text}
                    onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} />
                  <button type="button" className="db-gbtn" disabled={!text.trim()} onClick={send} aria-label="Send"><SendHorizontal size={20} /></button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>}

      {actions && actions.length > 0 && (
        <div className="db-live-actions">
          <span className="db-flabel">What it would do on your website</span>
          <ul>{actions.map((a) => <li key={a.id}><Icon name="cursor" size={18} />{a.label}<Icon name="check" size={16} className="db-live-ok" /></li>)}</ul>
        </div>
      )}

      <footer className="db-live-dock">
        {!live ? after : connecting ? onEnd && <button type="button" className="db-btn" onClick={onEnd}>Cancel</button> : (
          <>
            {!voice && <p className="db-live-state" role="status"><b>{label}</b></p>}
            {onAgentVolume && agentVolume !== undefined && <Loudness value={agentVolume} onChange={onAgentVolume} />}
            <span className="db-btngroup" role="group" aria-label="Call controls">
              {hasData && (
                <button type="button" className={`db-gbtn${dataOn ? ' is-on' : ''}`} aria-pressed={dataOn} onClick={() => setDataOn(!dataOn)}
                  title="Show or hide the agent's extra data in this test. To change it for the agent, use Behaviour."><Icon name="code" size={20} /><span>Data</span></button>
              )}
              {voice && hasWords && (
                <button type="button" className={`db-gbtn${wordsOn ? ' is-on' : ''}`} aria-pressed={wordsOn} onClick={() => setWordsOn(!wordsOn)}><CaptionsIcon size={20} /><span>Words</span></button>
              )}
              {onMute && (
                <button type="button" className={`db-gbtn${muted ? ' is-on' : ''}`} aria-pressed={!!muted} onClick={onMute}>
                  {muted ? <MicOffIcon size={20} /> : <MicIcon size={20} />}<span>{muted ? 'Unmute' : 'Mute'}</span>
                </button>
              )}
              {talk && onTalk && <HoldToTalk talk={talk} onTalk={onTalk} />}
              {onEnd && <button type="button" className="db-gbtn db-live-end" onClick={onEnd}>{voice && <PhoneOffIcon size={20} />}<span>{endLabel}</span></button>}
            </span>
          </>
        )}
      </footer>
    </section>
  )
}

/** The one you are talking to: their live face, or their picture. The ring shows who has the floor:
 *  it grows with your own voice while it listens, and beats while it speaks. */
function Presence({ who, state, level, them, me }: { who?: Who; state: LiveState; level?: () => number; them?: MediaStream | null; me?: MediaStream | null }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = box.current
    if (!el || !level || state !== 'listening' || calm()) return
    let raf = 0, shown = 0
    const tick = () => {
      // Quick to rise, slow to fall, so it moves like a voice and not like a meter.
      const l = Math.min(1, level() * 2.4)
      shown += (l - shown) * (l > shown ? 0.4 : 0.1)
      el.style.setProperty('--level', shown.toFixed(3))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); el.style.removeProperty('--level') }
  }, [level, state])
  return (
    <div ref={box} className={`db-live-presence${them ? ' has-face' : ''}`} data-state={state}>
      <span className="db-live-ring" aria-hidden />
      <AgentPic id={who?.id} tile={who?.tile} face={who?.face} size={200} />
      {them && <Feed stream={them} className="db-live-them" />}
      {me && <Feed stream={me} className="db-live-me" muted />}
    </div>
  )
}

/** A live picture. It fades in over the still one when its first frame is there, never as an empty box. */
function Feed({ stream, className, muted }: { stream: MediaStream; className: string; muted?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => { if (ref.current) ref.current.srcObject = stream }, [stream])
  return <video ref={ref} className={`${className}${ready ? ' is-ready' : ''}`} autoPlay playsInline muted={muted} onLoadedData={() => setReady(true)} />
}

/** Only for someone the browser is about to ask. */
function MicHint() {
  const [asks, setAsks] = useState(false)
  useEffect(() => {
    let on = true
    navigator.permissions?.query({ name: 'microphone' as PermissionName }).then((p) => { if (on) setAsks(p.state === 'prompt') }, () => {})
    return () => { on = false }
  }, [])
  return asks ? <p className="db-live-hint"><MicIcon size={18} />Your browser asks for the microphone. Press Allow.</p> : null
}

function HoldToTalk({ talk, onTalk }: { talk: 'idle' | 'open' | 'closing'; onTalk: (down: boolean) => void }) {
  return (
    <button type="button" className={`db-gbtn db-talk${talk === 'open' ? ' is-on' : ''}`} aria-pressed={talk === 'open'} aria-keyshortcuts="Space"
      title="Hold to talk (or hold Space). Let go to send."
      onPointerDown={(e) => { if (e.button !== 0) return; e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); onTalk(true) }}
      onPointerUp={() => onTalk(false)} onPointerCancel={() => onTalk(false)} onLostPointerCapture={() => onTalk(false)}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) onTalk(true) } }}
      onKeyUp={(e) => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); onTalk(false) } }}
      onBlur={() => onTalk(false)}>
      <MicIcon size={20} /><span>{talk === 'open' ? 'Let go to send' : talk === 'closing' ? 'Sending…' : 'Hold to talk'}</span>
    </button>
  )
}

type Flight = { text: string; from: { x: number; y: number }; after: number }

/** One thing said, drawn as in a saved conversation. One just typed flies in from the box. */
function Turn({ line, index, flight }: { line: Line; index: number; flight: React.MutableRefObject<Flight | null> }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const f = flight.current, el = ref.current
    if (!f || !el || line.role !== 'user' || index < f.after || line.text.trim() !== f.text) return
    flight.current = null
    if (calm()) return
    // Land where it will rest: bring the list to the bottom before measuring.
    const list = el.closest('.db-live-lines')
    if (list) list.scrollTop = list.scrollHeight
    const r = el.getBoundingClientRect()
    el.animate([
      { transform: `translate(${f.from.x - r.left}px, ${f.from.y - (r.top + r.height / 2)}px) scale(0.92)`, opacity: 0.4, offset: 0 },
      { opacity: 1, offset: 0.35 },
      { transform: 'none', opacity: 1 },
    ], { duration: 420, easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)' })
  }, [line, index, flight])
  return (
    <div ref={ref} className={`db-turn is-${line.role === 'agent' ? 'ai' : 'user'}${line.data ? ' is-data' : ''}${line.final ? '' : ' is-partial'}`}>
      {line.data ? <pre>{line.text}</pre>
        : <p><span className="db-vh">{line.role === 'user' ? 'You' : 'Agent'}: </span>{line.text || <span className="db-live-dots" aria-label="Writing"><i /><i /><i /></span>}</p>}
    </div>
  )
}

/** The agent's loudness on this screen: a speaker that mutes, and a slider. */
function Loudness({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const last = useRef(value || 100)
  const Glyph = value === 0 ? VolumeXIcon : value < 50 ? Volume1Icon : Volume2Icon
  return (
    <span className="db-live-vol db-slider" title="How loud the agent is here">
      <button type="button" className="db-iconbtn" aria-label={value ? 'Silence the agent' : 'Hear the agent'}
        onClick={() => { if (value) { last.current = value; onChange(0) } else onChange(last.current) }}>
        <Glyph size={20} />
      </button>
      <input type="range" min={0} max={100} step={1} value={value} aria-label="Agent volume"
        style={{ '--pct': `${value}%` } as React.CSSProperties} onChange={(e) => onChange(Number(e.target.value))} />
    </span>
  )
}

const FLICKER = new Set<string>(['speaking', 'listening', 'thinking'])
/** The state to show: moves between speaking, listening and thinking only after the new one
 *  has held for `ms`; any other change (connecting, ended, error) shows at once. */
function useSteady<T extends string>(state: T, ms = 200): T {
  const [shown, setShown] = useState(state)
  useEffect(() => {
    if (state === shown) return
    if (!(FLICKER.has(state) && FLICKER.has(shown))) { setShown(state); return }
    const t = setTimeout(() => setShown(state), ms)
    return () => clearTimeout(t)
  }, [state, shown, ms])
  return shown
}
