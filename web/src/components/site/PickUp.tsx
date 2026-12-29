// The first screen of the Phone agent page: a telephone on a desk. Picking it up plays a clip that ends
// with the receiver at your ear, and the call connects meanwhile. An example call runs on the wall beside
// the phone; once you have picked up, what you and the agent say stands there. When the line is off or will not connect, the written example call plays there instead, so
// picking up always gets you a call. Pictures: public/assets/sit/phone-*; how they were made: docs/home-concept.

import Messages from '#/components/Messages'
import Call, { useRinging, useSample } from '#/components/site/Call'
import { asset } from '#/lib/asset'
import { noteTried } from '#/lib/tried'
import type { Guest } from '#/lib/meet'
import { useArrive } from '#/lib/useArrive'
import { useRoom } from '#/lib/useRoom'

const file = (part: string) => asset(`/assets/sit/phone-${part}`)

/** `live`: talks through the browser are switched on for this site (server/demos.ts). */
export default function PickUp({ live, title, lead, guest }: { live: boolean; title: string; lead: string; /** They came through a link a colleague sent. */ guest?: Guest }) {
  const room = useRoom('clinic', { guest })
  const { place, clip, opener, panel, arrive, go, back } = useArrive(room.end)
  const there = place === 'there'
  const sample = useSample(place === 'waiting', 2)
  useRinging(room.busy && place !== 'waiting')

  const pick = (typed = false) => {
    if (place !== 'waiting') return
    if (live) void room.start({ typed })
    else noteTried('I followed the sample clinic call.')
    go()
  }

  return (
    <header className="sd" data-place={place} data-who="phone">
      <div className="sd-words" inert={place !== 'waiting'}>
        <h1>{title}</h1>
        <p className="vx-lead">{lead}</p>
        <button ref={opener} type="button" className="vx-btn vx-btn--gold" onClick={() => pick()}>Pick up the phone</button>
        {live ? (
          <p className="vx-fine">Uses your microphone. We keep a transcript, not your voice. <button type="button" className="vx-link" onClick={() => pick(true)}>Type instead</button></p>
        ) : null}
      </div>

      {/* Only the telephone can be clicked, never the whole picture: a stray click must not start a talk.
          (On /meet that is all they came for, so there it is the whole picture: styles/site/talk.css.)
          The button above does the same for the keyboard and screen readers. */}
      <div className="sd-shot">
        <img data-on={place === 'waiting' || undefined} src={file('wait.webp')} width={1920} height={1080} alt="A reception desk at night with nobody at it: a lamp, a telephone and an empty teal chair." fetchPriority="high" />
        <video ref={clip} data-on={place === 'moving' || undefined} src={file('up.mp4')} muted playsInline preload="auto" onEnded={arrive} aria-hidden="true" />
        <img data-on={there || undefined} src={file('up.webp')} width={1920} height={1080} alt="" />
        {place === 'waiting' ? <span className="sd-spot" onClick={() => pick()} /> : null}
      </div>

      {place === 'waiting' ? (
        <div className="sd-example"><Messages lines={sample.lines} next={sample.next} label="An example call to a clinic" /><p className="vx-fine">An example call to a clinic</p></div>
      ) : null}

      {there ? <Call ref={panel} room={room} live={live} guest={guest} onLeave={back} /> : null}
    </header>
  )
}
