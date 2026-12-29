// The first screen of Home and of the avatar page: someone waits across an empty chair. Sitting down
// plays a clip that ends on their avatar's own first live frame; their resting loop then holds until the
// live face plays, so the picture, the clip and the talk read as one shot. The talk starts connecting as
// the camera moves, so most of the wait is spent sitting down. Clips: public/assets/sit; how they were
// made: docs/home-concept.

import type { ReactNode } from 'react'

import { LiveFace } from '#/components/LiveRoom'
import TalkPanel from '#/components/site/TalkPanel'
import { asset } from '#/lib/asset'
import { characterById } from '#/lib/characters'
import type { Guest } from '#/lib/meet'
import { useArrive } from '#/lib/useArrive'
import { useRoom } from '#/lib/useRoom'

/** Who can wait there: waiting (a loop and its picture), sitting down, and face to face (a loop). */
const ROOMS = {
  pr: { wait: 'sit/shop-wait', sit: 'sit/shop-sit', live: 'sit/shop-live', still: 'sit/shop-wait', alt: 'A clothes shop. A customer waits at the counter, across from an empty chair.' },
  sr: { wait: 'sit/sarah-wait', sit: 'sit/sarah-sit', live: 'sit/sarah-live', still: 'sit/sarah-wait', alt: 'An office. A young woman sits with her arms crossed, across from an empty chair.' },
} as const

/** `live`: the talk is switched on for this site (server/demos.ts). Without it you still sit down,
 *  and are offered a talk with your own character instead. */
export default function SitDown({ who, live, title, lead, note, guest }: {
  who: keyof typeof ROOMS
  live: boolean
  title: string
  lead?: string
  /** One quiet line under the heading, such as who already uses it. */
  note?: ReactNode
  /** They came through a link a colleague sent. */
  guest?: Guest
}) {
  const c = characterById(who)
  const room = useRoom(who, { guest })
  const shot = ROOMS[who]
  const clipOf = (name: string) => asset(`/assets/${name}.mp4`)
  const { place, wait, clip, rest, opener, panel, arrive, go, back } = useArrive(room.end)
  const seated = place === 'there'

  const down = (typed = false) => {
    if (place !== 'waiting') return
    if (live) void room.start({ typed })
    go()
  }

  return (
    <header className="sd" data-place={place} data-who={who}>
      <div className="sd-words" inert={place !== 'waiting'}>
        <h1>{title}</h1>
        {lead ? <p className="vx-lead">{lead}</p> : null}
        {note ? <p className="sd-note">{note}</p> : null}
        <button ref={opener} type="button" className="vx-btn vx-btn--gold" onClick={() => down()}>Sit down and talk</button>
        {live ? (
          <p className="vx-fine">Uses your microphone, never your camera. We keep a transcript, not your voice. <button type="button" className="vx-link" onClick={() => down(true)}>Type instead</button></p>
        ) : null}
      </div>

      {/* Only the person can be clicked, never the whole picture: a stray click must not start a talk.
          (On /meet that is all they came for, so there it is the whole picture: styles/site/talk.css.)
          The button above does the same for the keyboard and screen readers. */}
      <div className="sd-shot">
        <video ref={wait} data-on={place === 'waiting' || undefined} src={clipOf(shot.wait)} poster={asset(`/assets/${shot.still}.webp`)} muted loop playsInline preload="auto" aria-label={shot.alt} />
        <video ref={clip} data-on={place === 'moving' || undefined} src={clipOf(shot.sit)} muted playsInline preload="auto" onEnded={arrive} aria-hidden="true" />
        <video ref={rest} data-on={seated || undefined} src={clipOf(shot.live)} muted loop playsInline preload="auto" aria-hidden="true" />
        {place === 'waiting' ? <span className="sd-spot" onClick={() => down()} /> : null}
        {live && seated ? <LiveFace room={room} met /> : null}
      </div>

      {seated ? <TalkPanel ref={panel} room={room} c={c} live={live} guest={guest} leave="Get up" onLeave={back} /> : null}
    </header>
  )
}
