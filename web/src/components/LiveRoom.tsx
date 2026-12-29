// A live talk with a practice character, in parts: the live face over the picture, the line under
// it (who you are and what to find out, then whose turn it is, then the character's words), the
// controls, and what is left after the talk. The first screen of Home lays them over the
// picture (components/site/SitDown); the default export is the try-it block on /avatar. The talk runs in lib/useRoom.ts.

import { useEffect, useRef, useState, type FormEvent } from 'react'

import ScenePanel from '#/components/ScenePanel'
import { Button } from '#/components/site/Button'
import Greeting, { greetClip, greeting } from '#/components/site/Greeting'
import Stage from '#/components/site/Stage'
import { named, type Character } from '#/lib/characters'
import { draft } from '#/lib/draft'
import { readReview } from '#/lib/review'
import { useRoom, type Room } from '#/lib/useRoom'

/** Two caption lines of about 42 characters (ui_ux research: captions on a solid band). */
const CAPTION = 84

/** The end of what is being said, cut at a word, so the caption keeps up with the voice. */
function tail(text: string) {
  const t = text.replace(/\s+/g, ' ').trim()
  if (t.length <= CAPTION) return t
  const cut = t.slice(-CAPTION)
  return `…${cut.slice(cut.indexOf(' ') + 1)}`
}

/** The live face, laid over the picture inside a Stage. It stays clear until it plays smoothly,
 *  so the picture never gives way to a half-loaded frame. */
export function LiveFace({ room, met }: { room: Room; /** They have finished greeting you. */ met: boolean }) {
  // Muted: the SDK already plays the voice, and this stream carries it too.
  return room.video ? <video ref={room.faceRef} className="vx-stage-live" data-ready={(met && room.faceReady) || undefined} playsInline autoPlay muted aria-hidden="true" /> : null
}

/** The line under the face: who you are and what to find out, then whose turn it is, then the
 *  character's words as they are said, and after the talk the one thing to take away. */
export function Words({ room, c }: { room: Room; c: Character }) {
  const review = room.review ? readReview(room.review) : null
  let lead: string | null = null
  let text: string = c.brief
  // While it connects the brief stays, so the wait is spent reading who you are.
  if (room.phase === 'live') {
    if (room.cue) {
      lead = 'Your turn.'
      text = `${room.typed ? 'Type' : 'Say'} something, for example ${room.demo.opener ?? '“Hello.”'}`
    } else if (room.caption) text = tail(room.caption)
  } else if (room.phase === 'ended') {
    if (review?.takeaway) {
      lead = 'Key takeaway:'
      text = review.takeaway
    } else if (room.review) text = 'The talk has ended. The review is below.'
    else text = c.review && !room.waiting ? `The talk has ended. Finish the conversation with ${c.them} next time to get a written review.` : 'The talk has ended.'
  } else if (room.phase === 'failed') text = room.error ?? 'That did not work. Try again.'
  return (
    <p className="vx-words">
      {lead ? <b>{lead} </b> : null}
      {text}
    </p>
  )
}

/** During the talk: whose turn it is, mute, typing and the way out, with the time left. */
export function TalkBar({ room, c }: { room: Room; c: Pick<Character, 'name'> }) {
  const [typing, setTyping] = useState(room.typed)
  const [words, setWords] = useState('')
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (typing && room.live) input.current?.focus()
  }, [typing, room.live])
  const send = (e: FormEvent) => {
    e.preventDefault()
    if (room.say(words)) setWords('')
  }
  // Under a second needs no word (see SLOW_MS in lib/useRoom.ts).
  const turn = room.phase === 'connecting' ? (room.slow ? 'Connecting…' : '') : room.speaking ? `${c.name} is talking` : 'Your turn'
  const clock = room.left === null ? null : `${Math.floor(room.left / 60)}:${String(room.left % 60).padStart(2, '0')} left`
  return (
    <div className="vx-talkbar">
      {/* The turn is announced; the clock, which changes every second, is not. */}
      <p className="vx-talkbar-turn" hidden={!turn && !clock}>
        <span role="status" data-speaking={room.speaking || undefined}>{turn}</span>
        {clock ? <span className="vx-talkbar-clock">{clock}</span> : null}
      </p>
      <div className="vx-talkbar-row">
        {/* Until the talk is live there is nothing to mute or type to: only the way out. */}
        {room.live && !room.typed ? <button type="button" aria-pressed={room.muted} onClick={room.toggleMute}>{room.muted ? 'Unmute' : 'Mute'}</button> : null}
        {room.live && !room.typed ? <button type="button" aria-expanded={typing} onClick={() => setTyping((t) => !t)}>{typing ? 'Close typing' : 'Type instead'}</button> : null}
        <button type="button" className="vx-talkbar-end" onClick={room.end}>End</button>
      </div>
      {typing ? (
        <form className="vx-say" onSubmit={send}>
          <input ref={input} value={words} onChange={(e) => setWords(e.target.value)} placeholder="Type what you would say" aria-label={`What you would say to ${named(c)}`} enterKeyHint="send" disabled={!room.live} />
          <button type="submit" disabled={!room.live || !words.trim()}>Send</button>
        </form>
      ) : null}
    </div>
  )
}

/** After the talk: the review the character's flow wrote, and a way to pass the character on. */
export function After({ room, c }: { room: Room; c: Character }) {
  if (!room.review && room.phase !== 'ended') return null
  const review = room.review ? readReview(room.review) : null
  return (
    <div className="vx-after">
      {review ? (
        <details>
          <summary>Read the whole review</summary>
          {review.well.length ? <><h3>What went well</h3><ul>{review.well.map((l) => <li key={l}>{l}</li>)}</ul></> : null}
          {review.better.length ? <><h3>What to try next time</h3><ul>{review.better.map((l) => <li key={l}>{l}</li>)}</ul></> : null}
        </details>
      ) : room.review ? (
        <details><summary>Read the review</summary><p className="vx-after-text">{room.review}</p></details>
      ) : null}
      {room.phase === 'ended' ? <Share c={c} /> : null}
    </div>
  )
}

/** A link to this character for a colleague: the share sheet on a phone, the clipboard elsewhere. */
function Share({ c }: { c: Character }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 2500)
    return () => clearTimeout(t)
  }, [copied])
  const send = async () => {
    // Mrs Koga is met only on Home. The avatar page opens with Sarah; everyone else is further down that page.
    const url = `${window.location.origin}${c.id === 'pr' || c.id === 'kg' ? '/' : c.id === 'sr' ? '/avatar' : `/avatar?talk=${c.id}#try`}`
    try {
      if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ title: `${c.start}, an AI character on VoxioAgents`, url })
        return
      }
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      // The share sheet was closed, or the clipboard refused: nothing to undo.
    }
  }
  return <button type="button" className="vx-link vx-after-share" onClick={() => void send()}>{copied ? 'Link copied' : `Send ${c.them} to a colleague`}</button>
}

/** The try-it block on /avatar: the picture that becomes the live face, the line under it, what
 *  he puts on the counter, the controls and the review. */
export default function LiveRoom({ c }: { c: Character }) {
  const room = useRoom(c.id)
  const on = room.busy || room.live
  const [met, setMet] = useState(false)
  if (met && !on) setMet(false)
  return (
    <div className="room">
      <Stage still={greeting(c.greet)} alt={c.alt} soon={draft ? `Placeholder: ${c.name}, before the talk` : c.name} live={on}>
        <Greeting src={greetClip(c.greet)} on={on} onMet={() => setMet(true)} />
        <LiveFace room={room} met={met} />
      </Stage>
      <Words room={room} c={c} />
      {room.live && room.demo.faceKind ? (
        <ScenePanel scene={room.scene} name={c.name} showMood={room.demo.faceKind === 'mood'} moodRegister={room.demo.moodRegister} formDone={room.formDone} onFormDone={() => room.setFormDone(true)} />
      ) : null}
      {room.live ? (
        <div className="dasks">
          <span className="dasks-k">Try saying</span>
          <ul>{room.demo.asks.map((ask) => <li key={ask}>{ask}</li>)}</ul>
        </div>
      ) : null}
      {on ? <TalkBar room={room} c={c} /> : (
        <div className="room-actions">
          <Button tone="gold" onClick={() => void room.start()}>{room.phase === 'ended' ? 'Talk again' : room.phase === 'failed' ? 'Try again' : c.start}</Button>
          <button type="button" className="vx-link" onClick={() => void room.start({ typed: true })}>Type instead</button>
          {room.phase === 'failed' && room.video && !room.micDenied ? <button type="button" className="vx-link" onClick={() => void room.start({ voiceAlone: true })}>Use voice only</button> : null}
        </div>
      )}
      <After room={room} c={c} />
    </div>
  )
}
