// VAvo, the site's face: a dark head with two eyes. The pupils are one shape. Pointing down
// it reads V, pointing up it reads A, and the A is also the cursor: it leaves the head, does
// the work in a demo and comes back. Everything is drawn here, so nothing can fail to load.

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'

export const DART = 'M0 -7.5L6.6 6.5L0 1.6L-6.6 6.5z'
export const calm = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export type Mood = 'hi' | 'happy' | 'sleep' | 'wide' | 'doubt' | 'sorry'
type Pose = { lx: number; ly: number; blink: number; wide: number; squint: number; arot: number; hx: number; hy: number; hr: number; sx: number; sy: number }
const REST: Pose = { lx: 0, ly: 0, blink: 0, wide: 1, squint: 0, arot: 0, hx: 0, hy: 0, hr: 0, sx: 1, sy: 1 }
const MOODS: Record<Mood, Partial<Pose>> = {
  hi: {}, happy: {}, sleep: {}, wide: { wide: 1.15 }, doubt: { lx: 0.5, squint: 0.5 }, sorry: { ly: 0.5, lx: -0.6, blink: 0.3 },
}

type Ease = 'io' | 'out' | 'back'
type Film = Partial<Record<keyof Pose, [number, number, Ease?][]>>
const EASE: Record<Ease, (t: number) => number> = {
  io: (t) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2),
  out: (t) => 1 - (1 - t) ** 3,
  back: (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2,
}
function at(keys: [number, number, Ease?][], t: number): number {
  if (t <= keys[0]![0]) return keys[0]![1]
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1]!
    const b = keys[i]!
    if (t < b[0]) return a[1] + (b[1] - a[1]) * EASE[b[2] ?? 'io']((t - a[0]) / (b[0] - a[0]))
  }
  return keys[keys.length - 1]![1]
}

/** The eye twists, the head squeezes, and at 720 ms the eye is out and the head rocks back. */
export const LEAVE_MS = 720
const LEAVE: Film = {
  arot: [[0, 0], [120, -24], [240, 26], [350, -30], [470, 20], [600, 0]],
  hr: [[0, 0], [120, 4], [240, -4], [350, 4], [470, 0], [720, -7, 'out'], [1150, 0]],
  hy: [[0, 0], [400, 0], [610, 1.6], [720, -1.8, 'out'], [1050, 0]],
  sx: [[0, 1], [400, 1], [610, 1.07], [720, 0.95, 'out'], [1000, 1]],
  sy: [[0, 1], [400, 1], [610, 0.9], [720, 1.08, 'out'], [1000, 1]],
}
const LAND: Film = {
  hx: [[0, 0], [90, 3.2, 'out'], [480, 0, 'back']],
  hr: [[0, 0], [90, 9, 'out'], [480, 0, 'back']],
  sy: [[0, 1], [90, 0.93], [360, 1, 'back']],
  blink: [[0, 0], [520, 0], [590, 1], [670, 0], [760, 0], [830, 1], [910, 0]],
}
const BLINK: Film = { blink: [[0, 0], [70, 1], [160, 0]] }

function draw(p: Pose, mood: Mood, out: boolean): string {
  const line = (d: string) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>`
  const eye = (x: number, rot: number, fill: string, gone: boolean) => {
    const open = Math.max(0.06, (1 - p.blink) * (x > 0 ? 1 : 1 - p.squint))
    return (
      `<ellipse cx="${x}" cy="-2" rx="${9.4 * p.wide}" ry="${10.4 * p.wide * open}" fill="${gone ? '#0b1d21' : '#fff'}"${gone ? ' stroke="#7fa3a6"' : ''}/>` +
      (gone ? '' : `<g transform="translate(${x + p.lx * 2.6} ${-2 + p.ly * 2.8}) scale(.7 ${0.7 * open}) rotate(${rot})"><path d="${DART}" fill="${fill}" stroke="#03191d" stroke-width="1.9" stroke-linejoin="round"/></g>`)
    )
  }
  const face =
    mood === 'happy' && !out ? line('M-18 2L-11.5 -6L-5 2') + line('M5 2L11.5 -6L18 2')
    : mood === 'sleep' && !out ? line('M-17 0h11') + line('M6 0h11')
    : eye(-11.5, 180, '#062a30', false) + eye(11.5, p.arot, '#ffc814', out)
  return `<g transform="translate(${p.hx} ${p.hy}) rotate(${p.hr}) scale(${p.sx} ${p.sy})"><rect x="-27" y="-22" width="54" height="44" rx="17" fill="var(--vavo-head, #062a30)"/>${face}</g>`
}

export type VavoHandle = {
  /** Plays the eye leaving. Resolves when it is out. */
  leave: () => Promise<void>
  /** The eye is back in. */
  land: () => void
  /** Straight back to a whole face, with no animation. */
  reset: () => void
  /** Looks towards a point on the screen; null goes back to resting. */
  look: (x: number, y: number) => void
  rest: () => void
  /** Where the cursor eye sits on the screen, and how big it is drawn there. */
  eye: () => { x: number; y: number; scale: number }
}

/** `rest` is where it looks when nothing moves: -1 to 1 each way. `follow` watches the pointer. */
export default function Vavo({ size = 96, mood = 'hi', follow = false, restX = 0, restY = 0, ref }: {
  size?: number; mood?: Mood; follow?: boolean; restX?: number; restY?: number; ref?: Ref<VavoHandle>
}) {
  const svg = useRef<SVGSVGElement>(null)
  const g = useRef<SVGGElement>(null)
  const [first] = useState(() => draw({ ...REST, ...MOODS[mood], lx: restX, ly: restY }, mood, false))
  const s = useRef({ pose: { ...REST, lx: restX, ly: restY }, gaze: { x: restX, y: restY }, out: false, mood, film: null as Film | null, t0: 0, ms: 0, raf: 0 })

  const kick = useRef(() => {
    const c = s.current
    if (c.raf) return
    const still = calm()
    const tick = (now: number) => {
      const m = MOODS[c.mood]
      const want: Pose = { ...REST, ...m, lx: m.lx ?? c.gaze.x, ly: m.ly ?? c.gaze.y }
      let moving = false
      for (const k of Object.keys(REST) as (keyof Pose)[]) {
        const gap = want[k] - c.pose[k]
        if (still || Math.abs(gap) < 0.008) c.pose[k] = want[k]
        else { c.pose[k] += gap * 0.2; moving = true }
      }
      const shown = { ...c.pose }
      if (c.film) {
        const t = now - c.t0
        for (const k of Object.keys(c.film) as (keyof Pose)[]) shown[k] = at(c.film[k]!, t)
        if (t < c.ms) moving = true
        else c.film = null
      }
      if (g.current) g.current.innerHTML = draw(shown, c.mood, c.out)
      c.raf = moving ? requestAnimationFrame(tick) : 0
    }
    c.raf = requestAnimationFrame(tick)
  }).current

  const play = (film: Film, ms: number) => {
    if (calm()) return
    Object.assign(s.current, { film, ms, t0: performance.now() })
    kick()
  }

  const gazeAt = (x: number, y: number) => {
    const b = svg.current?.getBoundingClientRect()
    if (!b) return
    const dx = x - (b.left + b.width / 2)
    const dy = y - (b.top + b.height / 2)
    const far = Math.max(140, Math.hypot(dx, dy))
    s.current.gaze = { x: dx / far, y: dy / far }
    kick()
  }
  const goRest = () => {
    s.current.gaze = { x: restX, y: restY }
    kick()
  }

  useImperativeHandle(ref, () => ({
    leave: () => {
      if (calm()) { s.current.out = true; kick(); return Promise.resolve() }
      play(LEAVE, 1200)
      return new Promise((done) => setTimeout(() => { s.current.out = true; kick(); done() }, LEAVE_MS))
    },
    land: () => { s.current.out = false; play(LAND, 920); goRest() },
    reset: () => { s.current.out = false; s.current.film = null; goRest() },
    look: gazeAt,
    rest: goRest,
    eye: () => {
      const b = svg.current!.getBoundingClientRect()
      const u = b.width / 68
      return { x: b.left + b.width / 2 + 11.5 * u, y: b.top + b.height / 2 - 2 * u, scale: 0.7 * u }
    },
  }))

  useEffect(() => {
    s.current.mood = mood
    kick()
  }, [mood, kick])

  // Blinks now and then, follows the pointer, and falls asleep after a minute of nothing.
  useEffect(() => {
    const c = s.current
    let blink = 0
    let nap = 0
    let settle = 0
    const again = () => {
      blink = window.setTimeout(() => {
        if (!c.film && !document.hidden) play(BLINK, 160)
        again()
      }, 2600 + Math.random() * 3600)
    }
    if (!calm()) again()
    const awake = (e: Event) => {
      if (c.mood === 'sleep' && mood !== 'sleep') { c.mood = mood; play(BLINK, 160) }
      window.clearTimeout(nap)
      nap = window.setTimeout(() => {
        if (c.out || c.mood !== 'hi') return
        c.mood = 'sleep'
        kick()
      }, 60000)
      if (follow && !c.out && e instanceof PointerEvent && e.pointerType === 'mouse') {
        gazeAt(e.clientX, e.clientY)
        window.clearTimeout(settle)
        settle = window.setTimeout(() => { if (!c.out) goRest() }, 1600)
      }
    }
    const on = ['pointermove', 'pointerdown', 'keydown', 'scroll'] as const
    on.forEach((n) => window.addEventListener(n, awake, { passive: true }))
    return () => {
      on.forEach((n) => window.removeEventListener(n, awake))
      window.clearTimeout(blink)
      window.clearTimeout(nap)
      window.clearTimeout(settle)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mood, follow])

  useEffect(() => () => { cancelAnimationFrame(s.current.raf); s.current.raf = 0 }, [])

  return (
    <svg ref={svg} className="vavo" viewBox="-34 -30 68 60" width={size} height={(size * 60) / 68} aria-hidden="true">
      <g ref={g} dangerouslySetInnerHTML={{ __html: first }} />
    </svg>
  )
}
