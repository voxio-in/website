// What lies over the bottom of the picture once you are face to face: who you are, the words, the
// controls, and the two ways on afterwards. The chair (SitDown) and the rooms (House) share it.

import type { Ref } from 'react'

import { Words } from '#/components/LiveRoom'
import AfterTalk from '#/components/site/AfterTalk'
import { Button, ButtonLink } from '#/components/site/Button'
import TalkBar from '#/components/site/TalkBar'
import { ACTION } from '#/components/site/places'
import { named, type Character } from '#/lib/characters'
import { meetId, type Guest } from '#/lib/meet'
import type { Room } from '#/lib/useRoom'

export default function TalkPanel({ room, c, live, house, guest, leave, onLeave, ref }: {
  room: Room
  c: Character
  /** Off: you still meet them, and are offered a talk with your own character instead. */
  live: boolean
  /** They sit in Home's house. */
  house?: boolean
  /** The visitor came through a link a colleague sent. */
  guest?: Guest
  /** The way out, in words: "Get up", "Go back out". */
  leave: string
  onLeave: () => void
  ref?: Ref<HTMLDivElement>
}) {
  const who = meetId(c.id)
  const over = live && !!who && (room.phase === 'ended' || room.spent)
  return (
    <div className="sd-panel vx-dark" data-over={over || undefined} ref={ref} tabIndex={-1} role="group" aria-label={`Your talk with ${c.name}`}>
      {over ? <AfterTalk room={room} who={who} house={house} guest={guest} leave={leave} onLeave={onLeave} /> : live ? (
        <>
          <Words room={room} c={c} />
          {room.busy || room.live ? <TalkBar room={room} name={named(c)} /> : (
            <div className="sd-row">
              <Button tone="gold" onClick={() => void room.start()}>Try again</Button>
              {room.phase === 'failed' && room.micDenied ? <Button tone="soft" onClick={() => void room.start({ typed: true })}>Type instead</Button> : null}
              <Button tone="soft" onClick={onLeave}>{leave}</Button>
            </div>
          )}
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
