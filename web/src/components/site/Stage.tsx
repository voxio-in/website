// Where an avatar or a product video is shown: a plain frame in natural colour. Nothing is drawn
// on it or behind it, and switching to another avatar is an instant cut. What it is goes in a line
// under the frame, never on the avatar. The one thing that may sit over the picture is the same
// avatar's live face (`children`, see LiveFace), which takes its place once it plays smoothly.

import { useEffect, useRef, type ReactNode } from 'react'

import { draft } from '#/lib/draft'

export default function Stage({ video, still, alt = '', soon, loop = false, caption, live = false, children }: {
  video?: string | null
  /** Plays muted on a loop, for the first screen; people unmute with the controls. Not with reduced motion. */
  loop?: boolean
  still?: string | null
  alt?: string
  /** What will go here, shown while neither exists. */
  soon: string
  /** One plain line under the frame, shown only over a real video (a still has nothing to hear). */
  caption?: string
  /** A live talk is starting or running: the frame moves a little closer. */
  live?: boolean
  children?: ReactNode
}) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current
    if (!v || !loop) return
    // The loop only starts for people who have not asked their device for less motion.
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) void v.play().catch(() => {})
  }, [loop, video])
  return (
    <figure className="vx-stage" data-live={live || undefined}>
      {video ? <video ref={ref} key={video} src={video} poster={still ?? undefined} controls={!live} playsInline preload={loop ? 'auto' : 'metadata'} muted={loop} loop={loop} aria-label={alt || soon} />
        : still ? <img src={still} alt={alt} width={1376} height={768} />
        : <p>{soon}</p>}
      {children}
      {caption && video ? <figcaption className="vx-stage-note">{caption}</figcaption>
        : loop && draft ? <figcaption className="vx-stage-note vx-soon">Placeholder: a talking clip with sound replaces this still</figcaption> : null}
    </figure>
  )
}
