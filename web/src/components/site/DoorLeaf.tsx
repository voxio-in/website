// A door on its hinges. It was modelled as a solid thing, with a thickness, a frame and a knob, and drawn at
// every angle from shut to open (docs/home-concept/door), so it turns and catches the light like a door. This
// shows those pictures in order and stops where it is asked to. What stands behind it shows through.

import { useEffect, useRef } from 'react'

import { asset } from '#/lib/asset'
import { calm } from '#/lib/motion'

const ANGLES = 40
/** From shut to open, in ms. */
const SWING = 1150
const src = (door: string, n: number | 'open') => asset(`/assets/doors/${door}/${typeof n === 'number' ? String(n).padStart(2, '0') : n}.webp`)

/** The door as a still: shut, or open and large enough to walk past. */
export const StillLeaf = ({ door, open = false }: { door: string; open?: boolean }) =>
  <img className="dr-leaf" src={src(door, open ? 'open' : 0)} width={520} height={1138} alt="" />

export default function DoorLeaf({ door, to, near, wait = 0, onOpen }: {
  door: string
  /** How far open, 0 to 1. */
  to: number
  /** The wall is close enough to fetch the pictures. */
  near: boolean
  /** Ms before it first moves, so doors in a row follow each other. */
  wait?: number
  /** It stands fully open. */
  onOpen: () => void
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const now = useRef(0)
  const angles = useRef<Promise<HTMLImageElement[]> | null>(null)
  const told = useRef(onOpen)
  told.current = onOpen
  const delay = useRef(wait)

  useEffect(() => {
    if (!near) return
    angles.current ??= Promise.all(Array.from({ length: ANGLES }, async (_, n) => {
      const i = new Image()
      i.src = src(door, n)
      await i.decode()
      return i
    }))
    let frame = 0
    let gone = false
    const from = now.current
    const time = Math.max(260, SWING * Math.abs(to - from))
    const begin = async () => {
      const all = await angles.current!
      if (gone) return
      const cv = canvas.current!
      const c = cv.getContext('2d')!
      const draw = () => {
        c.clearRect(0, 0, cv.width, cv.height)
        c.drawImage(all[Math.round(now.current * (ANGLES - 1))]!, 0, 0, cv.width, cv.height)
        cv.dataset.on = ''
      }
      const start = performance.now() + (to === from ? 0 : delay.current)
      if (to !== from) delay.current = 0
      const step = (t: number) => {
        const p = calm() || to === from ? 1 : Math.min(1, Math.max(0, (t - start) / time))
        // Leaves the frame gently and comes to rest gently, as a pushed door does.
        now.current = from + (to - from) * (p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2)
        draw()
        if (p < 1) frame = requestAnimationFrame(step)
        else if (to === 1) told.current()
      }
      frame = requestAnimationFrame(step)
    }
    // Without its pictures the door cannot turn, but it must still let you in.
    void begin().catch(() => { if (!gone && to === 1) told.current() })
    return () => {
      gone = true
      cancelAnimationFrame(frame)
    }
  }, [door, to, near])

  return (
    <>
      <StillLeaf door={door} />
      <canvas ref={canvas} className="dr-leaf" width={520} height={1138} />
    </>
  )
}
