// The controls of a live talk: a line that runs out with the time, and one joined shape under it with the microphone,
// typing and the way out. The microphone is gold while it is your turn and glows when it hears you, so nobody has to
// read to know when to speak. Every talk on the site uses it.

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { ArrowUp, Keyboard, Mic, MicOff, X } from 'lucide-react'

import type { Room } from '#/lib/useRoom'

/** From here on the clock stands out. */
const SOON = 15

export default function TalkBar({ room, name }: { room: Room; /** Who they talk to, inside a sentence. */ name: string }) {
  const [typing, setTyping] = useState(room.typed)
  const [words, setWords] = useState('')
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => { if (typing && room.live) input.current?.focus() }, [typing, room.live])
  const send = (e: FormEvent) => {
    e.preventDefault()
    if (room.say(words)) setWords('')
  }

  // Under a second needs no word (see SLOW_MS in lib/useRoom.ts).
  const turn = !room.live ? (room.slow ? 'Connecting…' : '') : room.speaking ? `${name[0]!.toUpperCase()}${name.slice(1)} is talking` : room.muted ? 'You are muted' : 'Your turn'
  const { left, total } = room
  const time = left === null ? '' : `${Math.floor(Math.max(0, left) / 60)}:${String(Math.max(0, left) % 60).padStart(2, '0')}`
  return (
    <div className="tb" data-turn={!room.live ? 'wait' : room.speaking ? 'them' : 'me'} data-soon={(left !== null && left <= SOON) || undefined}>
      {/* The turn is announced; the clock, which changes every second, is not. */}
      <p className="tb-top"><span role="status">{turn}</span>{time ? <span className="tb-clock">{time} left</span> : null}</p>
      <div className="tb-time" aria-hidden="true"><i style={{ '--left': left === null || !total ? 1 : Math.max(0, left - 1) / total } as CSSProperties} /></div>
      {typing ? (
        <form className="tb-bar tb-say" onSubmit={send}>
          <input ref={input} value={words} onChange={(e) => setWords(e.target.value)} placeholder="Type what you would say" aria-label={`What you would say to ${name}`} enterKeyHint="send" disabled={!room.live} />
          <button type="submit" className="tb-send" aria-label="Send" disabled={!room.live || !words.trim()}><ArrowUp aria-hidden="true" /></button>
          {room.typed ? null : <button type="button" aria-label="Speak instead" onClick={() => setTyping(false)}><Mic aria-hidden="true" /></button>}
          <button type="button" onClick={room.end}><X aria-hidden="true" /> End</button>
        </form>
      ) : (
        <div className="tb-bar">
          {/* Until the talk is live there is nothing to mute or type to: only the way out. */}
          {room.live ? (
            <>
              <button type="button" className="tb-mic" aria-pressed={room.muted} data-hears={(room.hearing && !room.muted && !room.speaking) || undefined} onClick={room.toggleMute}>
                {room.muted ? <MicOff aria-hidden="true" /> : <Mic aria-hidden="true" />} {room.muted ? 'Unmute' : 'Mute'}
              </button>
              <button type="button" onClick={() => setTyping(true)}><Keyboard aria-hidden="true" /> Type</button>
            </>
          ) : null}
          <button type="button" onClick={room.end}><X aria-hidden="true" /> {room.live ? 'End' : 'Cancel'}</button>
        </div>
      )}
    </div>
  )
}
