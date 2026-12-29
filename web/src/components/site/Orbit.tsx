// A scene you can walk around. It is a real camera move along an arc, with everything in the scene standing
// still, so what you see turns like a solid thing: nothing is bent or stretched. The pointer (on a phone, the
// page's own scrolling) says where on the arc you stand. Every picture in the clip can be shown on its own, so
// it goes either way without a wait. With reduced motion, or until the clip is here, it is the photograph
// from the middle of the arc. The arc is short, about six degrees: more than that pulls the eye off the words. How the clips were made: docs/home-concept/clips/orbit.mjs.

import { useEffect, useRef } from 'react'

import { fetchAsset } from '#/lib/asset'
import { follow } from '#/lib/look'
import { calm } from '#/lib/motion'

/** Every clip has this many pictures, at this speed. */
const PICTURES = 96
const RATE = 24

export default function Orbit({ photo, clip, alt, at = [0.5, 0.5], className }: {
  photo: string
  /** Which clip to show, for a small screen or a large one. */
  clip: (small: boolean) => string
  alt: string
  /** The part to keep in view when the frame is narrower or shorter than the picture: x, y from the top left. */
  at?: [number, number]
  className?: string
}) {
  const box = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const place = { objectPosition: `${at[0] * 100}% ${at[1] * 100}%` }
  const source = useRef(clip)
  source.current = clip

  useEffect(() => {
    const el = box.current
    const v = video.current
    if (!el || !v || calm()) return
    let gone = false
    let stop = () => {}
    let url = ''

    const begin = async () => {
      // Held in memory, so going back and forth never asks the network.
      const r = await fetchAsset(source.current(window.matchMedia('(max-width: 700px)').matches))
      if (!r.ok) return
      const data = await r.blob()
      if (gone) return
      url = URL.createObjectURL(data)
      v.src = url
      // Safari draws a clip only once it has been started.
      await v.play()
      v.pause()
      if (gone) return
      let want = -1
      let shown = -1
      const show = () => {
        if (v.seeking || want === shown) return
        shown = want
        v.currentTime = (want + 0.5) / RATE
      }
      const seen = () => {
        v.dataset.on = ''
        show()
      }
      v.addEventListener('seeked', seen)
      const go = (x: number) => {
        want = Math.round((x * 0.5 + 0.5) * (PICTURES - 1))
        show()
      }
      go(0)
      const still = follow(el, go)
      stop = () => {
        still()
        v.removeEventListener('seeked', seen)
      }
    }
    // The clip is fetched as the scene comes near, not with the first screen.
    const near = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return
      near.disconnect()
      void begin().catch(() => {})
    }, { rootMargin: '900px' })
    near.observe(el)
    return () => {
      gone = true
      near.disconnect()
      stop()
      delete v.dataset.on
      v.removeAttribute('src')
      if (url) URL.revokeObjectURL(url)
    }
  }, [photo])

  return (
    <div ref={box} className={className ? `orbit ${className}` : 'orbit'}>
      <img src={photo} alt={alt} loading="lazy" decoding="async" style={place} />
      <video ref={video} style={place} muted playsInline preload="none" disablePictureInPicture tabIndex={-1} aria-hidden="true" />
    </div>
  )
}
