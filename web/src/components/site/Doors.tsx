// Who uses VoxioAgents, each behind a door of their own. The doors swing open one after another as the page
// arrives and stay open. Pressing one walks you into their room, where their story is told. The doors are
// DoorLeaf, the walk is WalkIn, and the wall is one photograph (public/assets/doors); how it was made: docs/home-concept.

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

import DoorLeaf, { StillLeaf } from '#/components/site/DoorLeaf'
import WalkIn, { useWalkIn } from '#/components/site/WalkIn'
import { asset } from '#/lib/asset'
import { calm } from '#/lib/motion'

/** The photograph, and where the five openings are in it, in its own pixels. */
const WALL = { w: 6336, h: 2688, top: 941, bottom: 2552 }
const SPANS = [[270, 938], [1560, 2219], [2840, 3498], [4120, 4772], [5405, 6046]] as const
const LEAVES = ['teal', 'oak', 'green', 'sand', 'gold'] as const

export type Door = {
  id: string
  /** The picture of who stands there, in assets/doors, and where they stand across it. */
  file: string
  seen?: number
  name: string
  line: string
  /** Their story, shown inside. `back`: the way out. */
  story: (back: () => void) => ReactNode
}

const pct = (n: number) => `${n * 100}%`
/** The opening on the wall. */
function placed(i: number): CSSProperties {
  const [x, r] = SPANS[i]!
  return { left: pct(x / WALL.w), top: pct(WALL.top / WALL.h), width: pct((r - x) / WALL.w), height: pct((WALL.bottom - WALL.top) / WALL.h) }
}
const picture = (d: Door) => asset(`/assets/doors/${d.file}.webp`)

/** `now`: drawn in the same frame it is needed, for the copy that takes the wall's place. */
const WallPhoto = ({ now = false }: { now?: boolean }) =>
  <img className="dr-photo" src={asset('/assets/doors/wall.webp')} width={4400} height={1866} alt="" loading={now ? 'eager' : 'lazy'} decoding={now ? 'sync' : 'async'} />

/** Who stands in a doorway, seen past the open door. */
const Peek = ({ d, now = false }: { d: Door; now?: boolean }) => (
  <span className="dr-peek"><img src={picture(d)} width={1920} height={1080} alt="" loading={now ? 'eager' : 'lazy'} decoding={now ? 'sync' : 'async'} style={{ '--at': d.seen ?? 0.5 } as CSSProperties} /></span>
)

function Doorway({ doors, i, near, open }: { doors: Door[]; i: number; /** The wall is close to the screen. */ near: boolean; open: boolean }) {
  const d = doors[i]!
  const walk = useWalkIn()
  const { place, opening } = walk
  const [pointed, setPointed] = useState(false)
  const [asked, setAsked] = useState(false)
  const isOpen = useRef(false)
  const to = open || pointed || asked || place !== 'out' ? 1 : 0
  if (to !== 1) isOpen.current = false
  // Nobody walks through a shut door: it opens first.
  const enter = () => {
    if (isOpen.current) walk.enter()
    else setAsked(true)
  }
  const go = walk.enter
  const opened = () => {
    isOpen.current = true
    if (asked) { setAsked(false); go() }
  }
  // On a slow line the door may still be on its way: do not keep anyone standing outside. Escape calls it off.
  useEffect(() => {
    if (!asked) return
    const late = window.setTimeout(() => { setAsked(false); go() }, 2500)
    const off = (e: KeyboardEvent) => { if (e.key === 'Escape') setAsked(false) }
    window.addEventListener('keydown', off)
    return () => {
      clearTimeout(late)
      window.removeEventListener('keydown', off)
    }
  }, [asked, go])

  return (
    <li>
      <button ref={opening} type="button" className="dr-door" style={placed(i)} data-gone={place !== 'out' || undefined} onClick={enter} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setPointed(true) }} onPointerLeave={() => setPointed(false)} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) setPointed(true) }} onBlur={() => setPointed(false)} aria-label={`${d.name}. ${d.line}. Read their story`}>
        <Peek d={d} />
        <DoorLeaf door={LEAVES[i]!} to={to} near={near} wait={open ? i * 190 : 0} onOpen={opened} />
      </button>
      <p className="dr-sign" style={{ left: pct((SPANS[i]![0] + SPANS[i]![1]) / 2 / WALL.w) }} aria-hidden="true"><b>{d.name}</b><span>{d.line}</span></p>
      <WalkIn
        walk={walk} around=".dr-wall" seen={d.seen ?? 0.5} at={0.5} name={d.name} still={picture(d)}
        copy={<>
          <WallPhoto now />
          {/* The neighbours stay in their open doorways while you walk past. */}
          {doors.map((x, k) => k === i ? null : <span key={x.id} className="dr-door" style={placed(k)}><Peek d={x} now /><StillLeaf door={LEAVES[k]!} open /></span>)}
        </>}
        front={<span className="dr-door" style={placed(i)}><StillLeaf door={LEAVES[i]!} open /></span>}
        panel={<div className="sd-panel vx-dark" tabIndex={-1} role="group" aria-label={d.name}>{d.story(walk.back)}</div>}
      />
    </li>
  )
}

/** Five doors, no more and no fewer: the wall is a photograph. */
export default function Doors({ doors }: { doors: Door[] }) {
  const box = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const frame = box.current!.parentElement!
    // The frame the wall scrolls in: on a phone the wall itself is never more than a third in view.
    const soon = new IntersectionObserver(([e]) => { if (e!.isIntersecting) { setNear(true); soon.disconnect() } }, { rootMargin: '900px' })
    const here = new IntersectionObserver(([e]) => { if (e!.isIntersecting) { setOpen(true); here.disconnect() } }, { threshold: 0.35 })
    soon.observe(frame)
    if (calm()) setOpen(true)
    else here.observe(frame)
    return () => { soon.disconnect(); here.disconnect() }
  }, [])
  return (
    <div className="dr">
      <div className="dr-scroll">
        <div className="dr-wall" ref={box}>
          <WallPhoto />
          <ul>{doors.map((d, i) => <Doorway key={d.id} doors={doors} i={i} near={near} open={open} />)}</ul>
        </div>
      </div>
    </div>
  )
}
