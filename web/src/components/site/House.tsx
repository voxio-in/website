// Everything we make, in one house with its front taken off: a photograph of a model, with a button over each
// room. In each room someone sits on the gold chair across from an empty teal one. They sit still until you go
// in. Going in sits you down on the teal chair in one filmed move that ends on their own first live frame; the
// way out runs the film back while the camera leaves. The phone and the website helper have rooms of their own,
// and the last gold chair is free. Only the person and the name on the wall can be clicked: the rooms fill the
// picture, so with whole rooms a stray click started a talk. Files: public/assets/house; how they were made: docs/home-concept/clips/house-rooms.

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

import { LiveFace } from '#/components/LiveRoom'
import { Button, ButtonLink } from '#/components/site/Button'
import Call, { useRinging } from '#/components/site/Call'
import Greeting from '#/components/site/Greeting'
import TalkPanel from '#/components/site/TalkPanel'
import WalkIn, { useWalkIn } from '#/components/site/WalkIn'
import { ACTION } from '#/components/site/places'
import { asset } from '#/lib/asset'
import { characterById, type HouseId } from '#/lib/characters'
import type { Guest } from '#/lib/meet'
import { calm } from '#/lib/motion'
import { useRoom } from '#/lib/useRoom'

/** The photograph, and where its rooms are on it: left, top, width, height. */
const PHOTO = { w: 5288, h: 2914 }
type RoomFile = {
  file: string
  name: string
  line: string
  at: readonly [number, number, number, number]
  /** How far down the room the film's own picture begins. */
  from: number
  /** Across that picture: where the person sits as you come in, and where they are once you sit opposite. */
  chair: number
  face: number
  /** Seconds into the way in when all movement has ended: the way out is that much of it, backwards (7-to-web-files.sh). */
  seated?: number
  dark?: boolean
}

/** Four above, three below, in the order they stand in the house. */
const PEOPLE: (RoomFile & { who: HouseId })[] = [
  { who: 'kg', file: 'koga', name: 'Mrs Koga', line: 'Plays a patient hiding pain', at: [57, 61, 1248, 1353], from: 0.36, chair: 0.68, face: 0.57 },
  { who: 'sr', file: 'sarah', name: 'Sarah', line: 'Plays an upset applicant', at: [1363, 61, 1247, 1353], from: 0.36, chair: 0.76, face: 0.63 },
  { who: 'mm', file: 'muthu', name: 'Mr Muthu', line: 'Plays an angry applicant', at: [2672, 61, 1248, 1353], from: 0.36, chair: 0.75, face: 0.7 },
  { who: 'sv', file: 'rahim', name: 'Mr Rahim', line: 'Plays a boss in a hurry', at: [3977, 61, 1251, 1353], from: 0.36, chair: 0.76, face: 0.65 },
]
const PHONE: RoomFile = { file: 'phone', seated: 3.54, name: 'Phone agent', line: 'Answers your calls', at: [57, 1482, 1248, 1359], from: 0.36, chair: 0.38, face: 0.36, dark: true }
const WEB: RoomFile = { file: 'web', seated: 3.54, name: 'Website helper', line: 'Fills in forms with people', at: [1363, 1482, 1247, 1359], from: 0.36, chair: 0.8, face: 0.68 }
const YOURS: RoomFile = { file: 'yours', name: 'Yours', line: 'Tell us who should sit here', at: [2672, 1482, 2556, 1359], from: 0, chair: 0.62, face: 0.36 }
const ROOMS: RoomFile[] = [...PEOPLE, PHONE, WEB, YOURS]

const file = (r: RoomFile, part: string) => asset(`/assets/house/${r.file}${part}`)
const pct = (n: number) => `${(n * 100).toFixed(3)}%`
const placed = ({ at: [x, y, w, h] }: RoomFile) => ({ left: pct(x / PHOTO.w), top: pct(y / PHOTO.h), width: pct(w / PHOTO.w), height: pct(h / PHOTO.h), '--ratio': w / h }) as CSSProperties
const filled = ({ at: [, , w, h] }: RoomFile) => ({ inset: 0, '--ratio': w / h }) as CSSProperties
/** The film's picture is 16:9. A room wider than that is seen a little from above and below. */
const boxOf = (r: RoomFile) => ({ src: file(r, '.webp'), ratio: Math.min(r.at[2] / r.at[3], 16 / 9), from: r.from })

const Photo = () => <img className="hs-photo" src={asset('/assets/house/house.webp')} width={2752} height={1517} alt="" loading="lazy" decoding="async" />
/** What you see of a room from outside: its name on the wall. On a phone the rooms are stacked, each with its own picture. */
const Front = ({ r }: { r: RoomFile }) => <><img src={file(r, '.webp')} alt="" loading="lazy" decoding="async" /><span className="hs-sign" data-dark={r.dark}><b>{r.name}</b><span>{r.line}</span></span></>

/** The house once more, for the walk: it grows past you while you go in. */
const Copy = () => (
  <div className="hs-rooms">
    <Photo />
    <div className="hs-list">{ROOMS.map((r) => <div key={r.file} className="hs-room" style={placed(r)}><div className="hs-box"><Front r={r} /></div></div>)}</div>
  </div>
)

const CopyOf = ({ r }: { r: RoomFile }) => <div className="hs-rooms hs-one"><div className="hs-room" style={filled(r)}><div className="hs-box"><Front r={r} /></div></div></div>

/** Goes into a room from somewhere else on the page: the house comes into view first, then its door is pressed. */
export function goIntoRoom(name: 'koga' | 'sarah' | 'muthu' | 'rahim' | 'yours') {
  const door = document.getElementById(`room-${name}`)
  if (!door) return
  door.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' })
  // The walk starts from where the room is on the screen, so the page has to stand still.
  let [last, still, left] = [NaN, 0, 240]
  const look = () => {
    const y = door.getBoundingClientRect().top
    still = Math.abs(y - last) < 0.5 ? still + 1 : 0
    last = y
    if (still > 5 || !left--) door.click()
    else requestAnimationFrame(look)
  }
  requestAnimationFrame(look)
}

const SEATED = 2.87
/** The house starts to move this far into the way back, so getting up and leaving are one motion. */
const LEAVE = 0.66

function RoomIn({ r, rest, alone = false, early = false, onEnter, onLeave, face, panel }: {
  r: RoomFile
  /** What stays once you have sat down: a loop of them waiting, or a picture. */
  rest: 'loop' | 'still'
  /** This room by itself, without the house. */
  alone?: boolean
  /** The panel is there while you sit down, so the brief can be read; otherwise it waits until you sit. */
  early?: boolean
  onEnter?: () => void
  onLeave?: () => void
  /** The live face, once you sit opposite them. */
  face?: (met: boolean) => ReactNode
  panel: (back: () => void) => ReactNode
}) {
  const walk = useWalkIn(onLeave)
  const { place, opening } = walk
  const [met, setMet] = useState(false)
  const [up, setUp] = useState(false)
  if (place === 'out' && (met || up)) {
    setMet(false)
    setUp(false)
  }
  const loop = useRef<HTMLVideoElement>(null)
  const inward = useRef<HTMLVideoElement>(null)
  const outward = useRef<HTMLVideoElement>(null)
  useEffect(() => { if (met && place === 'there' && !calm()) void loop.current?.play().catch(() => {}) }, [met, place])

  const go = () => { if (place === 'out') { onEnter?.(); walk.enter() } }
  // Getting up: the way in, backwards, from wherever it had got to. Asking twice skips the rest of it.
  const back = () => {
    const [i, o] = [inward.current, outward.current]
    if (place !== 'there' || up || calm() || !i || !o || !(o.readyState > 1)) return walk.back()
    onLeave?.()
    i.pause()
    // Shown only once it stands on the same picture, or you would see them twice.
    o.addEventListener('seeked', () => {
      setUp(true)
      o.play().catch(() => walk.back())
    }, { once: true })
    o.currentTime = met ? 0 : o.duration * Math.max(0, 1 - i.currentTime / (r.seated ?? SEATED))
  }
  return (
    <li className="hs-room" style={alone ? filled(r) : placed(r)}>
      <button ref={opening} type="button" id={`room-${r.file}`} className="hs-box" onClick={go} aria-label={`${r.name}. ${r.line}. Go in`}><Front r={r} /><span className="hs-hit" style={{ left: pct(r.chair), width: r.file === 'yours' ? '24%' : '42%' }} /></button>
      <WalkIn
        walk={{ ...walk, back }} around=".hs-rooms" seen={0.5} inside={r.chair} at={up ? r.chair : r.face} name={r.name} still={file(r, '.webp')} box={boxOf(r)} data-met={(met && !up) || undefined}
        copy={alone ? <CopyOf r={r} /> : <Copy />}
        panel={(met || early) && !up ? panel(back) : null}
      >
        {rest === 'loop'
          ? <video ref={loop} className="wk-rest" src={file(r, '-live.mp4')} poster={file(r, '-live.webp')} muted loop playsInline preload="auto" aria-hidden="true" />
          : <img className="wk-rest" src={file(r, '-live.webp')} alt="" />}
        <Greeting src={file(r, '-in.mp4')} clip={inward} on={place === 'there' && !met && !up} onMet={() => setMet(true)} />
        {face?.(met && !up)}
        <video
          ref={outward} className="wk-up" data-on={up || undefined} src={file(r, '-out.mp4')} muted playsInline preload="auto" aria-hidden="true"
          onTimeUpdate={(e) => { if (up && place === 'there' && e.currentTarget.currentTime > e.currentTarget.duration * LEAVE) walk.back() }} onEnded={() => { if (up) walk.back() }}
        />
      </WalkIn>
    </li>
  )
}

function Person({ p, live, guest }: { p: (typeof PEOPLE)[number]; live: boolean; /** They came through a link a colleague sent, which opens this room alone. */ guest?: Guest }) {
  const c = characterById(p.who)
  const room = useRoom(p.who, { house: true, guest })
  return (
    <RoomIn
      r={p} rest="loop" early alone={!!guest}
      onEnter={() => { if (live) void room.start() }} onLeave={room.end}
      face={(met) => live ? <LiveFace room={room} met={met} /> : null}
      panel={(back) => <TalkPanel room={room} c={c} live={live} house guest={guest} leave="Get up" onLeave={back} />}
    />
  )
}

/** One person's room, for somebody they were sent to. */
export function OneRoom({ guest, live }: { guest: Guest; live: boolean }) {
  const p = PEOPLE.find((x) => x.who === guest.who)
  return p ? <ul className="hs-rooms hs-one"><Person p={p} live={live} guest={guest} /></ul> : null
}

function Phone({ live }: { live: boolean }) {
  const room = useRoom('clinic')
  useRinging(room.busy)
  return (
    <RoomIn
      r={PHONE} rest="still"
      onEnter={() => { if (live) void room.start() }} onLeave={room.end}
      panel={(back) => <Call room={room} live={live} onLeave={back} />}
    />
  )
}

const Words = ({ label, text, children }: { label: string; text: string; children: ReactNode }) => (
  <div className="sd-panel vx-dark" tabIndex={-1} role="group" aria-label={label}>
    <p className="vx-words">{text}</p>
    <div className="sd-row">{children}</div>
  </div>
)

/** `live`: the talks are switched on for this site (server/demos.ts). */
export default function House({ live, title, children }: { live: boolean; title: string; children?: ReactNode }) {
  return (
    <section className="hs">
      <div className="hs-words"><h2>{title}</h2>{children}</div>
      <div className="hs-rooms">
        <Photo />
        <ul className="hs-list">
        {PEOPLE.map((p) => <Person key={p.who} p={p} live={live} />)}
        <Phone live={live} />
        <RoomIn r={WEB} rest="still" panel={(back) => (
          <Words label={WEB.name} text="People say what they need and it fills in the form while they watch. They press the last button themselves.">
            <ButtonLink tone="gold" to="/webnav">See it fill in a form</ButtonLink><Button tone="soft" onClick={back}>Get up</Button>
          </Words>
        )} />
        <RoomIn r={YOURS} rest="still" panel={(back) => (
          <Words label="Someone of your own" text="This chair is for someone you need. Tell us who they are, and we make them.">
            <ButtonLink tone="gold" to="/contact">{ACTION.describe}</ButtonLink><Button tone="soft" onClick={back}>Get up</Button>
          </Words>
        )} />
        </ul>
      </div>
      {live ? <p className="vx-fine">Go in and the talk starts. It uses your microphone, never your camera. We keep a transcript, not your voice.</p> : null}
    </section>
  )
}
