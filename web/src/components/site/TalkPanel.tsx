// What lies over the bottom of the picture once you are face to face: who you are, the words, the
// controls and what is left afterwards. The chair (SitDown) and the doors (Doors) share it.

import type { Ref } from 'react'

import { After, TalkBar, Words } from '#/components/LiveRoom'
import { Button, ButtonLink } from '#/components/site/Button'
import { ACTION } from '#/components/site/places'
import type { Character } from '#/lib/characters'
import type { Room } from '#/lib/useRoom'

export default function TalkPanel({ room, c, live, leave, onLeave, ref }: {
  room: Room
  c: Character
  /** Off: you still meet them, and are offered a talk with your own character instead. */
  live: boolean
  /** The way out, in words: "Get up", "Go back out". */
  leave: string
  onLeave: () => void
  ref?: Ref<HTMLDivElement>
}) {
  const on = room.busy || room.live
  return (
    <div className="sd-panel vx-dark" ref={ref} tabIndex={-1} role="group" aria-label={`Your talk with ${c.name}`}>
      {live ? (
        <>
          <Words room={room} c={c} />
          {on ? <TalkBar room={room} c={c} /> : (
            <div className="sd-row">
              <Button tone="gold" onClick={() => void room.start()}>{room.phase === 'ended' ? 'Talk again' : 'Try again'}</Button>
              {room.phase === 'failed' && room.micDenied ? <Button tone="soft" onClick={() => void room.start({ typed: true })}>Type instead</Button> : null}
              <Button tone="soft" onClick={onLeave}>{leave}</Button>
            </div>
          )}
          <After room={room} c={c} />
        </>
      ) : (
        <>
          <p className="vx-words">{c.brief}</p>
          <div className="sd-row"><ButtonLink tone="gold" to="/contact">{ACTION.describe}</ButtonLink><Button tone="soft" onClick={onLeave}>{leave}</Button></div>
        </>
      )}
    </div>
  )
}
