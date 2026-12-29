// VAvo playing scenes in the dashboard: the stand-in for every spinner and loading orb.
// A place gives the pool (a page load, a button, a call...); an id plays one scene.
// Nothing shows for the first `delay` ms, so a fast page never flashes him.

import { useEffect, useRef, useState } from 'react'

import { ahead, play, type Script } from './engine'
import { RESTING } from './head'
import { loadGroup } from './load'
import { BY_ID, type Group } from '#/lib/vavo/catalog'
import { loadFacts } from '#/lib/vavo/facts'
import { drawsHidden, pickHidden, pickScene, type Place } from '#/lib/vavo/pick'
import { isTrue } from '#/lib/vavo/when'
import { markSeen } from '#/lib/vavo/seen'
import { calm } from '#/lib/motion'

type Props = {
  /** The pool to draw from. Ignored when `id` is given. */
  place?: Place
  /** One scene, played once (or again and again with `loop`). */
  id?: string
  loop?: boolean
  /** ms before he appears. */
  delay?: number
  /** Only his head, for buttons and the logo. */
  face?: boolean
  /** Counts towards the person's collection. Off on share links and in the library. */
  count?: boolean
  level?: () => number
  onDone?: () => void
  className?: string
  label?: string
  /** Stands still between scenes, a random lo–hi seconds each time (the logo's habits). */
  every?: [number, number]
  /** Shows his resting face while nothing plays, instead of nothing. */
  still?: boolean
  /** One scene from the pool, then done. */
  once?: boolean
}

/** Stands for one of the hidden scenes until the person's facts are in. */
const HIDDEN = '?'

// The whole stage, or just the head standing at home.
const STAGE = '0 0 240 150'
const HEAD = '91 82 58 48'

/** The script for a scene id, loading its group first. */
const scriptOf = (id: string): Script => async (k) => {
  const s = BY_ID.get(id)
  if (!s) return
  const book = await loadGroup(s.group as Group)
  await book[id]?.(k)
}

export function VavoScene({ place = 'page', id, loop, delay = 400, face, count = true, level, onDone, className, label = 'Loading', every, still, once }: Props) {
  const g = useRef<SVGGElement>(null)
  const [shown, setShown] = useState(delay <= 0)
  const done = useRef(onDone)
  done.current = onDone

  useEffect(() => {
    if (delay <= 0) return
    const t = setTimeout(() => setShown(true), delay)
    return () => clearTimeout(t)
  }, [delay])

  useEffect(() => {
    const el = g.current
    if (!shown || !el) return
    const start = performance.now()
    let markT: ReturnType<typeof setTimeout> | undefined
    let last: string | undefined
    const choose = (): string | null => {
      if (id) return id
      if (!face && drawsHidden()) return HIDDEN
      return pickScene(place, (performance.now() - start) / 1000, last)?.id ?? null
    }
    const begin = (sid: string): Script => {
      last = sid
      return async (k) => {
        if (every) await k.wait(1000 * (every[0] + Math.random() * (every[1] - every[0])))
        clearTimeout(markT)
        let now: string | undefined = sid
        if (sid === HIDDEN) {
          const facts = await loadFacts()
          now = (facts && pickHidden(place, (x) => isTrue(x, facts, new Date()))?.id) ?? pickScene(place, 0)?.id
        }
        if (!now) return
        last = now
        const it = now
        if (count) markT = setTimeout(() => markSeen(it), 900)
        await scriptOf(it)(k)
      }
    }

    if (calm()) {
      if (still) return
      // A still picture, part way into the scene.
      const sid = choose()
      let live = true
      if (sid) void ahead(scriptOf(sid), 1.2).then((k) => { if (live && g.current) g.current.innerHTML = k.svg() })
      return () => { live = false }
    }

    const first = choose()
    if (!first) return
    const halt = play(el, begin(first), {
      next: () => {
        if ((id && !loop) || once) return null
        const n = choose()
        return n ? begin(n) : null
      },
      level,
      done: () => done.current?.(),
    })
    return () => { halt(); clearTimeout(markT) }
    // A new id or place starts over; the rest are read when needed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, id, place, loop, count, every?.[0], every?.[1], still, once])

  return (
    <svg className={className} viewBox={face ? HEAD : STAGE} role="img" aria-label={label} style={shown ? undefined : { visibility: 'hidden' }}>
      <g ref={g} dangerouslySetInnerHTML={still ? { __html: RESTING } : undefined} />
    </svg>
  )
}
