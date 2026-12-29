// One live talk with a practice character: starting it, the face, her words, the clock, typing,
// and the review the character's flow writes when the talk reaches its end. The hero on Home and
// the try-it block on /avatar both run on this; what each draws is in components/LiveRoom.tsx.

import { useCallback, useEffect, useRef, useState } from 'react'
import { createSession, type ParticipantsGraph, type VoxioSession } from 'voxioagent/client'

import type { Line } from '#/components/Messages'
import { EMPTY_SCENE, type Scene } from '#/components/ScenePanel'
import { DEFAULT_ACCENT, type AccentId } from '#/lib/accents'
import { demoById, type DemoId } from '#/lib/demos'
import type { Guest } from '#/lib/meet'
import { onFirstPicture } from '#/lib/firstPicture'
import { claim, release, silentMic, typeTo } from '#/lib/live'
import { proxyFetch } from '#/lib/rtcProxy'
import { toneOf } from '#/lib/sceneProps'
import { endRoomSession, roomScene, startRoomSession, type RoomStart } from '#/server/room'

export type RoomPhase = 'idle' | 'connecting' | 'live' | 'ended' | 'failed'

const MAX_RECONNECTS = 5
/* People accept a wait of under a second without being told; after that the room says it is
   connecting (ui_ux research 2.14). Until then the brief stays where it was. */
const SLOW_MS = 1000
/* The roleplays wait for you to speak first, and a face sitting in silence reads as broken. A
   beat after the talk goes live the room says whose turn it is and offers a first line. The ones
   that greet you start talking within the beat, so they never show it. */
const CUE_MS = 1100
/* The scene and the review arrive over the voice server's webhook, not the peer connection, so
   the room polls for them. The review is written as the talk ends, so polling carries on a little
   after the end. */
const POLL_MS = 2000
const REVIEW_WAIT_MS = 12000
/* The longest a talk stays open for the character's last words once her flow has ended. */
const LAST_WORDS_MS = 10000

/** Adds words to the conversation: into the line that side is still saying, or as a new one. */
function spoken(lines: Line[], line: Line): Line[] {
  for (let i = lines.length - 1; i >= 0; i--) {
    if (lines[i]!.who === line.who && lines[i]!.open) return lines.map((l, k) => (k === i ? line : l))
  }
  // The voice server sends a finished answer once more, whole, after it has streamed it.
  const last = lines[lines.length - 1]
  if (last?.who === line.who && last.text.replace(/\s+/g, ' ').trim() === line.text) return lines
  return [...lines, line]
}

/** The agent streams its other fields after its words (`<|hangup|>false`). The SDK hides the marker;
 *  this takes the value off the end too. */
function wordsOnly(text: string, raw: string): string {
  const value = raw.match(/<\|(?:hangup|end)\|>\s*(\w*)\s*$/)?.[1]
  return value && text.endsWith(value) ? text.slice(0, -value.length).trimEnd() : text
}

export function useRoom(demoId: DemoId, { accent = DEFAULT_ACCENT, house = false, guest }: { accent?: AccentId; /** They came through a link a colleague sent. */ guest?: Guest; /** They sit in Home's house (server/voice/avatarFlows). */ house?: boolean } = {}) {
  const demo = demoById(demoId)

  const [phase, setPhase] = useState<RoomPhase>('idle')
  const [error, setError] = useState<string | null>(null)
  /** The browser refused the microphone: voice alone won't help, typing will. */
  const [micDenied, setMicDenied] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [hearing, setHearing] = useState(false)
  const [opened, setOpened] = useState(false)
  const [cueReady, setCueReady] = useState(false)
  const [slow, setSlow] = useState(false)
  const [muted, setMuted] = useState(false)
  const [left, setLeft] = useState<number | null>(null)
  /** How long this talk may last, in seconds. */
  const [total, setTotal] = useState(0)
  /** It ended because the time was up. */
  const [timeUp, setTimeUp] = useState(false)
  /** They have had their talks, so there is nothing to try again. */
  const [spent, setSpent] = useState(false)
  /** When the last words after the time is up must be over. */
  const lastCall = useRef(0)
  const [voiceOnly, setVoiceOnly] = useState(false)
  /** The talk runs on typing: no microphone is asked for. */
  const [typed, setTyped] = useState(false)
  const [faceReady, setFaceReady] = useState(false)
  /** Her words as they stream in, for the caption under the face. */
  const [caption, setCaption] = useState('')
  /** Both sides so far, for a talk that is shown as messages. */
  const [lines, setLines] = useState<Line[]>([])
  const [scene, setScene] = useState<Scene>(EMPTY_SCENE)
  const [formDone, setFormDone] = useState(false)
  /** The review her flow wrote at the end, as markdown (see lib/review.ts). */
  const [review, setReview] = useState<string | null>(null)
  /** The last talk's id, kept after it ends so a review written as it closed still arrives. */
  const [lastId, setLastId] = useState<string | null>(null)
  /** The talk has ended and its review may still be on the way. */
  const [waiting, setWaiting] = useState(false)

  const video = demo.video && !voiceOnly
  const voxioRef = useRef<VoxioSession | null>(null)
  /* The live picture can arrive before its place on the page does (the visitor is still walking to
     the chair), so it is kept here and shown by whichever of the two comes second. */
  const face = useRef<{ el: HTMLVideoElement | null; stream: MediaStream | null }>({ el: null, stream: null })
  const showFace = useCallback((next: Partial<typeof face.current>) => {
    Object.assign(face.current, next)
    const { el, stream } = face.current
    if (!el || el.srcObject === stream) return
    el.srcObject = stream
    if (stream) void el.play().catch(() => {})
  }, [])
  const faceRef = useCallback((el: HTMLVideoElement | null) => showFace({ el }), [showFace])
  const sessionRef = useRef<{ id: string; startedAt: number } | null>(null)
  const beatRef = useRef(0)
  const stopLooking = useRef(() => {})

  const hangUp = useCallback((next: RoomPhase = 'ended') => {
    const voxio = voxioRef.current
    voxioRef.current = null
    voxio?.destroy()
    stopLooking.current()
    showFace({ stream: null })

    const session = sessionRef.current
    sessionRef.current = null
    if (session) {
      void endRoomSession({ data: { sessionId: session.id, seconds: (Date.now() - session.startedAt) / 1000 } }).catch(() => {})
    }
    setFaceReady(false)
    setSpeaking(false)
    setHearing(false)
    setScene(EMPTY_SCENE)
    setFormDone(false)
    setOpened(false)
    setCueReady(false)
    setSlow(false)
    setCaption('')
    setLeft(null)
    setMuted(false)
    // Back to the start (another character was chosen): the last talk's review goes too.
    if (next === 'idle') {
      setReview(null)
      setLastId(null)
      setLines([])
    }
    setPhase(next)
    release('avatar')
  }, [showFace])

  // Leaving the page, or choosing someone else, ends the talk.
  useEffect(() => () => hangUp('idle'), [hangUp, demoId])

  /* The SDK runs the connection: ICE, offer, retries, levels and the data channel (where a
     `hangup` from the agent ends the session). */
  const connect = useCallback(
    (config: Extract<RoomStart, { ok: true }>, asTyped: boolean, withFace: boolean) => {
      const env = {
        ...(config.proxy ? { fetch: proxyFetch(config.sessionId) } : {}),
        ...(asTyped ? { getUserMedia: silentMic } : {}),
      }
      const voxio = createSession({
        flowKey: config.apiKey,
        endpoints: { voice: `https://${config.server}` },
        sessionId: config.sessionId,
        customs: config.customs as Record<string, unknown>,
        participants: config.participants as unknown as ParticipantsGraph,
        media: { audio: true, video: withFace, camera: false },
        webActions: false,
        maxRetries: MAX_RECONNECTS,
        env: Object.keys(env).length ? env : undefined,
      })
      voxioRef.current = voxio

      voxio.on('state', (state) => {
        if (voxioRef.current !== voxio) return
        if (state === 'connecting') setPhase('connecting')
        // Back from a reconnect: the session and its clock carry on.
        else if (sessionRef.current && state !== 'ended' && state !== 'error') setPhase('live')
        if (state === 'listening' && !sessionRef.current) {
          sessionRef.current = { id: config.sessionId, startedAt: Date.now() }
          setLastId(config.sessionId)
          setPhase('live')
          setLeft(config.maxSeconds)
          setTotal(config.maxSeconds)
        }
        setSpeaking(state === 'speaking')
      })
      /* Your own level, on a higher gate than hers: this only has to catch you actually speaking,
         not the room you are sitting in. */
      voxio.on('level', ({ user }) => setHearing(user > 0.12))
      voxio.on('agentVideo', (stream) => showFace({ stream }))
      // The face is shown once it plays smoothly (or the SDK stopped waiting) and has a picture, never half-loaded.
      voxio.on('agentVideoReady', () => {
        stopLooking.current()
        stopLooking.current = onFirstPicture(() => face.current.el, () => setFaceReady(true))
      })
      let raw = ''
      voxio.on('agent', ({ streaming, chunk }) => {
        raw = streaming && typeof chunk === 'string' ? raw + chunk : ''
      })
      voxio.on('reply', ({ text: said, final, interrupted }) => {
        const text = wordsOnly(said, raw)
        if (final) raw = ''
        setCaption(text)
        if (text) setLines((all) => spoken(all, { who: 'them', text, open: !final, cut: interrupted }))
      })
      // Speech comes back with a tag for who spoke (`<speaker_1>`); on the page there is only the visitor.
      voxio.on('transcript', ({ text }) => {
        const said = text.replace(/<\/?speaker_\w+>/g, ' ').replace(/\s+/g, ' ').trim()
        if (said) setLines((all) => spoken(all, { who: 'me', text: said }))
      })
      // A character with a flow of her own sends her feedback here, then `end`. Her last words may
      // still be playing, so the talk closes when she stops.
      voxio.on('agent', ({ out }) => {
        const last = out as { feedback?: unknown; end?: unknown } | null | undefined
        if (typeof last?.feedback === 'string' && last.feedback.trim()) setReview(last.feedback)
        if (last?.end !== true) return
        const close = () => {
          if (voxioRef.current === voxio) hangUp('ended')
        }
        if (voxio.state !== 'speaking') return close()
        voxio.on('state', (state) => state !== 'speaking' && close())
        setTimeout(close, LAST_WORDS_MS)
      })
      voxio.on('ended', ({ reason }) => {
        if (voxioRef.current === voxio && reason === 'remote') hangUp('ended')
      })
      voxio.on('error', (err) => {
        if (voxioRef.current !== voxio) return
        setMicDenied(err.code === 'mic-denied' || err.code === 'no-device')
        setError(
          err.code === 'mic-denied' || err.code === 'no-device'
            ? 'Your browser did not let us use the microphone. Allow it and start again, or type instead.'
            : err.code === 'connection-lost'
              ? 'The connection dropped and would not come back.'
              : 'We could not start the talk. Try again in a moment.',
        )
        hangUp('failed')
      })
      void voxio.start()
    },
    [hangUp, showFace],
  )

  /** `typed`: no microphone, the visitor types. `voiceAlone`: no face, after the face failed to start. */
  const start = useCallback(
    async ({ typed: asTyped = false, voiceAlone = voiceOnly }: { typed?: boolean; voiceAlone?: boolean } = {}) => {
      const withFace = demo.video && !voiceAlone
      setError(null)
      setMicDenied(false)
      setReview(null)
      setLastId(null)
      setLines([])
      setTimeUp(false)
      setSpent(false)
      lastCall.current = 0
      beatRef.current = 0
      setTyped(asTyped)
      setVoiceOnly(voiceAlone)
      setPhase('connecting')
      claim('avatar', () => hangUp('ended'))
      try {
        const config = await startRoomSession({ data: { demo: demoId, accent, house, guest: guest?.code, ...(withFace ? {} : { avatar: false }) } })
        if (!config.ok) {
          setError(config.reason)
          setSpent(!!config.spent)
          hangUp('failed')
          return
        }
        connect(config, asTyped, withFace)
      } catch {
        setError('We could not start the talk. Try again in a moment.')
        hangUp('failed')
      }
    },
    [connect, hangUp, demoId, accent, house, guest?.code, demo.video, voiceOnly],
  )

  const toggleMute = useCallback(() => {
    const voxio = voxioRef.current
    if (!voxio) return
    voxio.mute(!voxio.muted)
    setMuted(voxio.muted)
  }, [])

  /** Sends a typed turn, after she finishes the sentence she is on. */
  const say = useCallback((text: string) => {
    const voxio = voxioRef.current
    if (!voxio || !text.trim()) return false
    typeTo(voxio, text.trim())
    setOpened(true)
    return true
  }, [])

  const end = useCallback(() => hangUp('ended'), [hangUp])
  /** Back to the start, as if nobody had talked yet. */
  const reset = useCallback(() => hangUp('idle'), [hangUp])

  const live = phase === 'live'

  useEffect(() => {
    if (phase !== 'connecting') return
    const t = setTimeout(() => setSlow(true), SLOW_MS)
    return () => clearTimeout(t)
  }, [phase])

  useEffect(() => {
    if (!live || left === null) return
    if (left <= 0) {
      // Nobody is cut off in the middle of a sentence: they finish it, within reason.
      lastCall.current ||= Date.now() + LAST_WORDS_MS
      const t = setTimeout(() => { setTimeUp(true); hangUp('ended') }, speaking ? Math.max(0, lastCall.current - Date.now()) : 400)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setLeft((s) => (s === null ? null : s - 1)), 1000)
    return () => clearTimeout(t)
  }, [live, left, speaking, hangUp])

  // Either side making a sound is the talk having started.
  useEffect(() => {
    if (speaking || hearing) setOpened(true)
  }, [speaking, hearing])

  useEffect(() => {
    if (!live) return
    const t = setTimeout(() => setCueReady(true), CUE_MS)
    return () => clearTimeout(t)
  }, [live])

  useEffect(() => {
    if (phase !== 'ended' || !lastId || !demo.faceKind || review) return setWaiting(false)
    setWaiting(true)
    const t = setTimeout(() => setWaiting(false), REVIEW_WAIT_MS)
    return () => clearTimeout(t)
  }, [phase, lastId, demo.faceKind, review])

  /* What he has put on the counter, how he is taking it, the running score, and at the end the
     review. Polled while the talk runs, and for a short while after it ends until a review lands. */
  const polling = !!demo.faceKind && !!lastId && (live || waiting)
  useEffect(() => {
    if (!polling || !lastId) return
    let stopped = false

    const pull = async () => {
      try {
        const { beats } = await roomScene({ data: { sessionId: lastId, after: beatRef.current } })
        if (stopped || !beats.length) return
        beatRef.current = beats[beats.length - 1]!.n
        const written = [...beats].reverse().find((b) => b.summary)?.summary
        if (written) setReview(written)
        if (!live) return
        setScene((prev) => {
          let next = prev
          for (const beat of beats) {
            const props = beat.actions?.length ? [...next.props, ...beat.actions.filter((a) => !next.props.includes(a))] : next.props
            /* Last-wins on the face: only the newest one is the one he is still wearing. A slow
               poll can return several turns at once, and announcing every change in that batch
               would flash two contradictory banners for a mood already moved past. */
            const changed = beat.frame && beat.frame !== next.frame && next.frame !== null
            next = {
              props,
              frame: beat.frame ?? next.frame,
              score: beat.score ?? next.score,
              shift: changed ? { id: beat.n, tone: toneOf(beat.frame!) } : next.shift,
            }
          }
          return next
        })
      } catch {
        // A dropped poll is not worth breaking the talk over. The next one asks for the same delta.
      }
    }

    void pull()
    const t = setInterval(() => void pull(), POLL_MS)
    return () => {
      stopped = true
      clearInterval(t)
    }
  }, [polling, live, lastId])

  return {
    demo,
    phase,
    live,
    busy: phase === 'connecting',
    error,
    micDenied,
    speaking,
    hearing,
    opened,
    /** Whose turn it is, shown until either side makes a sound. */
    cue: live && cueReady && !opened,
    slow,
    muted,
    left,
    total,
    timeUp,
    spent,
    typed,
    video,
    faceReady,
    caption,
    lines,
    scene,
    formDone,
    setFormDone,
    review,
    waiting,
    faceRef,
    start,
    end,
    reset,
    toggleMute,
    say,
  }
}

export type Room = ReturnType<typeof useRoom>
