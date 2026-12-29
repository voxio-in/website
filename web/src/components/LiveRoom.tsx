// A live talk with a practice character, in parts: the live face over the picture, the line under
// it (who you are and what to find out, then whose turn it is, then what you both say). The controls and
// what comes after the talk are in components/site (TalkBar, AfterTalk). The first screen of Home lays them over the
// picture (components/site/SitDown); the default export is the try-it block on /avatar. The talk runs in lib/useRoom.ts.

import { useState } from 'react'

import Messages from '#/components/Messages'
import ScenePanel from '#/components/ScenePanel'
import AfterTalk from '#/components/site/AfterTalk'
import { Button } from '#/components/site/Button'
import Greeting, { greetClip, greeting } from '#/components/site/Greeting'
import Stage from '#/components/site/Stage'
import TalkBar from '#/components/site/TalkBar'
import { named, type Character } from '#/lib/characters'
import { draft } from '#/lib/draft'
import { meetId } from '#/lib/meet'
import { useRoom, type Room } from '#/lib/useRoom'

/** Two caption lines of about 42 characters (ui_ux research). */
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

/** Under the face: who you are and what to find out, then whose turn it is, then the last thing each of you said. */
export function Words({ room, c }: { room: Room; c: Character }) {
  const { lines } = room
  if (room.live && lines.length) {
    const from = Math.max(0, lines.length - 2)
    const mine = lines[lines.length - 1]!.who === 'me'
    return <div className="tk-lines"><Messages lines={lines.slice(from).map((l) => ({ ...l, text: tail(l.text) }))} first={from} next={mine && !room.speaking ? 'them' : null} label={`Your talk with ${c.name}`} live /></div>
  }
  return (
    <p className="vx-words">
      {room.phase === 'failed' ? room.error ?? 'That did not work. Try again.'
        : room.cue ? <><b>Your turn. </b>{room.typed ? 'Type' : 'Say'} something, for example {room.demo.opener ?? '“Hello.”'}</>
          // While it connects the brief stays, so the wait is spent reading who you are.
          : c.brief}
    </p>
  )
}

/** The try-it block on /avatar: the picture that becomes the live face, the line under it, what
 *  he puts on the counter, the controls and the review. */
export default function LiveRoom({ c }: { c: Character }) {
  const room = useRoom(c.id)
  const on = room.busy || room.live
  const who = meetId(c.id)
  const over = !!who && (room.phase === 'ended' || room.spent)
  const [met, setMet] = useState(false)
  if (met && !on) setMet(false)
  return (
    <div className="room">
      <Stage still={greeting(c.greet)} alt={c.alt} soon={draft ? `Placeholder: ${c.name}, before the talk` : c.name} live={on}>
        <Greeting src={greetClip(c.greet)} on={on} onMet={() => setMet(true)} />
        <LiveFace room={room} met={met} />
      </Stage>
      {over ? null : <Words room={room} c={c} />}
      {room.live && room.demo.faceKind ? (
        <ScenePanel scene={room.scene} name={c.name} showMood={room.demo.faceKind === 'mood'} moodRegister={room.demo.moodRegister} formDone={room.formDone} onFormDone={() => room.setFormDone(true)} />
      ) : null}
      {room.live ? (
        <div className="dasks">
          <span className="dasks-k">Try saying</span>
          <ul>{room.demo.asks.map((ask) => <li key={ask}>{ask}</li>)}</ul>
        </div>
      ) : null}
      {over ? <AfterTalk room={room} who={who} house={who !== 'pr' && who !== 'sr'} leave="Close" onLeave={room.reset} /> : on ? <TalkBar room={room} name={named(c)} /> : (
        <div className="room-actions">
          <Button tone="gold" onClick={() => void room.start()}>{room.phase === 'failed' ? 'Try again' : c.start}</Button>
          <button type="button" className="vx-link" onClick={() => void room.start({ typed: true })}>Type instead</button>
          {room.phase === 'failed' && room.video && !room.micDenied ? <button type="button" className="vx-link" onClick={() => void room.start({ voiceAlone: true })}>Use voice only</button> : null}
        </div>
      )}
    </div>
  )
}
