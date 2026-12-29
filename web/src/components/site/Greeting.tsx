// Everyone greets you as themselves first: they smile and wave. Then they step into the part they play,
// in one short filmed move that ends exactly on the first live frame, so the talk begins without a cut.
// The picture is the clip's own first frame. How they were made: docs/home-concept/clips/greet.mjs.

import { useEffect, useRef, type RefObject } from 'react'

import { asset } from '#/lib/asset'
import { calm } from '#/lib/motion'

/** Longer than any clip: on a slow line the talk does not wait for it. */
const LATE_MS = 6000

export const greetClip = (file: string) => asset(`/assets/greet/${file}.mp4`)
export const greeting = (file: string) => asset(`/assets/greet/${file}.webp`)

/** Lies over the greeting picture and holds its last frame. `on`: you are face to face. `onMet`: they are in their part. */
export default function Greeting({ src, on, onMet, clip }: { src: string; on: boolean; onMet: () => void; clip?: RefObject<HTMLVideoElement | null> }) {
  const own = useRef<HTMLVideoElement>(null)
  const video = clip ?? own
  const met = useRef(onMet)
  useEffect(() => { met.current = onMet })
  useEffect(() => {
    const v = video.current
    if (!v || !on) return
    if (calm()) return met.current()
    v.currentTime = 0
    void v.play().catch(() => met.current())
    const late = window.setTimeout(() => met.current(), LATE_MS)
    return () => { clearTimeout(late); v.pause() }
  }, [on, video])
  return <video ref={video} className="vx-greet" data-on={on || undefined} src={src} muted playsInline preload={on ? 'auto' : 'metadata'} aria-hidden="true" onEnded={() => met.current()} onError={() => met.current()} />
}
