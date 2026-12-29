// Walking into a picture on the page: through an open door (Doors) or into a room of the house (House).
// What stands around the opening grows past you while the room behind settles into the whole screen, and on
// the way back it goes the other way. What the opening looks like, and what happens inside, is up to the caller.

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'

import { calm } from '#/lib/motion'

const WALK = { duration: 1500, easing: 'cubic-bezier(0.62, 0, 0.2, 1)', fill: 'both' } as const
const STEPS = 120

/** Outside; the way in; inside; the way back. */
export type Whereabouts = 'out' | 'in' | 'there' | 'leaving'

export function useWalkIn(onLeave?: () => void) {
  const [place, setPlace] = useState<Whereabouts>('out')
  const opening = useRef<HTMLButtonElement>(null)
  /** Set while you are walking in: turns you round where you are. */
  const turn = useRef<(() => void) | null>(null)
  const enter = useCallback(() => setPlace((p) => (p === 'out' ? 'in' : p)), [])
  const back = useCallback(() => {
    onLeave?.()
    turn.current?.()
    setPlace((p) => (p === 'there' ? 'leaving' : p))
  }, [onLeave])
  return { place, setPlace, opening, turn, enter, back }
}

export default function WalkIn({ walk, around, seen, inside = seen, at = inside, name, still, box, copy, front, children, panel, ...data }: {
  walk: ReturnType<typeof useWalkIn>
  /** What the opening is part of: a selector for its parent, which `copy` draws again. */
  around: string
  /** The point across the picture that stands in the middle of the opening, of the screen as you arrive, and
   *  of the screen once you are settled. 0 is the left edge, 1 the right. */
  seen: number
  inside?: number
  at?: number
  name: string
  still: string
  /** The opening shows more of the room than `still`, from its ceiling to its floor: that picture, its width
   *  over its height, and how far down it `still` begins (0 is the top). */
  box?: { src: string; ratio: number; from: number }
  /** Everything around the opening, drawn again so it can grow past you. */
  copy: ReactNode
  /** What stands in front of the room and also grows past you, such as an open door. */
  front?: ReactNode
  /** Lies over the picture. */
  children?: ReactNode
  /** Shown once you are inside. */
  panel: ReactNode
  'data-met'?: boolean
}) {
  const { place, setPlace, opening, turn, back } = walk
  const whole = useMemo(() => box, [box?.src, box?.ratio, box?.from]) // eslint-disable-line react-hooks/exhaustive-deps
  const dialog = useRef<HTMLDialogElement>(null)
  const wall = useRef<HTMLDivElement>(null)
  const near = useRef<HTMLDivElement>(null)
  const view = useRef<HTMLDivElement>(null)
  const room = useRef<HTMLDivElement>(null)

  /* The wall, the opening and the room move on one clock and through the same steps, so the edge of the
     opening and the edge of the view stay together. All of it is `transform`, which the browser moves in one
     go: a clip-path is worked out separately and trails the wall by a frame. The wall is nearer than the room,
     so it grows more. */
  useLayoutEffect(() => {
    if (place !== 'in' && place !== 'leaving') return
    const win = dialog.current!
    if (!win.open) win.showModal()
    let turned = false
    const finish = () => {
      if (place === 'in' && !turned) return setPlace('there')
      win.close()
      setPlace('out')
    }
    if (calm()) return finish()

    const o = opening.current!.getBoundingClientRect()
    const w = opening.current!.closest(around)!.getBoundingClientRect()
    const full = { w: win.clientWidth, h: win.clientHeight }
    const end = room.current!.getBoundingClientRect()
    for (const el of [wall.current!, near.current!]) Object.assign(el.style, { left: `${w.left}px`, top: `${w.top}px`, width: `${w.width}px`, height: `${w.height}px` })
    const grow = Math.max(full.w / o.width, full.h / o.height) * 1.08
    const mid = { x: o.left + o.width / 2, y: o.top + o.height / 2 }
    // How much of the opening's height the picture inside takes up, and where the opening's middle is on it.
    const share = whole ? (whole.ratio * end.height) / end.width : 1
    const small = whole ? Math.max((o.height * whole.ratio) / end.width, o.width / end.width) : o.height / end.height
    const middle = whole ? (0.5 - whole.from) / share : 0.5
    // Where the picture's own centre line is, in the opening and at the end.
    const ends = { x: (full.w / 2 - end.left) / end.width, y: (full.h / 2 - end.top) / end.height }
    const walls: string[] = []
    const views: string[] = []
    const rooms: string[] = []
    for (let k = 0; k <= STEPS; k++) {
      const t = k / STEPS
      const s = grow ** t
      const go = (s - 1) / (grow - 1)
      const x = mid.x + (full.w / 2 - mid.x) * go
      const y = mid.y + (full.h / 2 - mid.y) * go
      const [l, u] = [x - (o.width * s) / 2, y - (o.height * s) / 2]
      walls.push(`translate(${x - (mid.x - w.left) * s - w.left}px, ${y - (mid.y - w.top) * s - w.top}px) scale(${s})`)
      // The view is the whole screen squeezed into the opening; the room inside is stretched back by as much.
      const [sx, sy] = [(o.width * s) / full.w, (o.height * s) / full.h]
      views.push(`translate(${l}px, ${u}px) scale(${sx}, ${sy})`)
      const eased = small ** ((1 - t) ** 2.2)
      const r = whole ? Math.max(eased, Math.min(1 + 0.05 * (1 - t), small * s * 1.02)) : eased
      const [ax, ay] = [seen + (ends.x - seen) * go, middle + (ends.y - middle) * go]
      let [px, py] = [x - ax * end.width * r, y - ay * end.height * r]
      if (whole) {
        // No edge of the picture ever shows inside the opening: it reaches a little past it until the end.
        const tall = (end.height * r) / share
        const above = whole.from * tall
        const within = (at: number, size: number, from: number, to: number) => {
          const spare = Math.max(0, Math.min(5, (size - (to - from)) / 2))
          return Math.max(Math.min(at, from - spare), to + spare - size)
        }
        px = within(px, end.width * r, Math.max(l, 0), Math.min(l + o.width * s, full.w))
        py = within(py - above, tall, Math.max(u, 0), Math.min(u + o.height * s, full.h)) + above
      }
      rooms.push(`translate(${(px - l) / sx - end.left}px, ${(py - u) / sy - end.top}px) scale(${r / sx}, ${r / sy})`)
    }
    const out = place === 'leaving'
    const move = (el: Element, path: string[]) => el.animate({ transform: out ? [...path].reverse() : path }, WALK)
    const moves = [move(wall.current!, walls), move(near.current!, walls), move(view.current!, views), move(room.current!, rooms)]
    const all = [
      ...moves,
      // The copy comes in over the names on the page, so they fade instead of vanishing.
      wall.current!.animate({ opacity: [0, 1] }, { duration: 180, delay: out ? WALK.duration - 180 : 0, direction: out ? 'reverse' : 'normal', fill: 'both' }),
    ]
    if (!out) turn.current = () => {
      turn.current = null
      turned = true
      moves.forEach((a) => a.reverse())
    }
    let gone = false
    void Promise.all(all.map((a) => a.finished)).then(() => { if (!gone) finish() }, () => {})
    return () => {
      gone = true
      turn.current = null
      all.forEach((a) => a.cancel())
    }
  }, [place, setPlace, opening, turn, around, seen, whole])

  // Inside, the focus is on the panel. Back out, it is on the opening you came through, once it is drawn again.
  const settled = place === 'there' && !!panel
  const been = useRef(false)
  useEffect(() => {
    if (settled) dialog.current?.querySelector<HTMLElement>('.sd-panel')?.focus({ preventScroll: true })
    if (place === 'out' && been.current) opening.current?.focus({ preventScroll: true })
    been.current = place !== 'out'
  }, [place, opening, settled])

  // The page behind stays where it was, so the way back leads to the same place.
  useEffect(() => {
    const box = dialog.current
    if (place === 'out' || !box) return
    const hold = (e: Event) => { if (!(e.target as Element).closest('.sd-panel')) e.preventDefault() }
    box.addEventListener('wheel', hold, { passive: false })
    box.addEventListener('touchmove', hold, { passive: false })
    return () => {
      box.removeEventListener('wheel', hold)
      box.removeEventListener('touchmove', hold)
    }
  }, [place])

  // A second Escape in a row closes the dialog whatever we say, so the page has to follow.
  const closed = () => {
    if (dialog.current?.open || place === 'out') return
    if (place !== 'leaving') back()
    setPlace('out')
  }

  const walking = place === 'in' || place === 'leaving'
  return (
    <dialog ref={dialog} className="wk" data-place={place} aria-label={name} onCancel={(e) => { e.preventDefault(); back() }} onClose={closed} {...data}>
      {/* Kept while inside, out of sight, so the way back starts at once. */}
      <div className="wk-copy" ref={wall}>{place === 'out' ? null : copy}</div>
      <div className="wk-view" ref={view}>
        <div className="wk-room" ref={room} style={{ '--at': place === 'there' ? at : inside } as CSSProperties}>
          {/* Seen past the picture's own edges for a moment on the way: its ceiling and floor, mirrored. */}
          {walking && !box ? <><img className="wk-over" src={still} alt="" /><img className="wk-under" src={still} alt="" /></> : null}
          {box && place !== 'out' ? <img className="wk-box" src={box.src} style={{ top: `${(-box.from / (box.ratio * 9 / 16)) * 100}%`, height: `${100 / (box.ratio * 9 / 16)}%` }} alt="" decoding="sync" /> : null}
          {place === 'out' ? null : <>{box ? null : <img src={still} width={1920} height={1080} alt="" decoding="sync" />}{children}</>}
        </div>
      </div>
      <div className="wk-copy" ref={near} hidden={place === 'there'}>{place === 'out' ? null : front}</div>
      {place === 'there' ? panel : null}
    </dialog>
  )
}

