// A silent film that runs only while it is wanted, so a page never plays pictures nobody is looking at.
// For someone who asked their device for less movement it stays on its first picture.

import { useEffect, useRef } from 'react'

import { calm } from '#/lib/motion'

/** `once`: plays through each time it comes on and then steps aside for what lies under it. */
export default function Film({ on, src, poster, once, alt = '' }: { on: boolean; src: string; poster?: string; once?: boolean; alt?: string }) {
  const film = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = film.current!
    v.toggleAttribute('data-done', Boolean(once && !on))
    if (!on || calm()) return v.pause()
    if (once) v.currentTime = 0
    // Scrolled past, it rests, and goes on when it is back on the screen.
    const seen = new IntersectionObserver(([e]) => {
      if (!e!.isIntersecting) v.pause()
      else if (!v.ended) void v.play().catch(() => {})
    })
    seen.observe(v)
    return () => seen.disconnect()
  }, [on, once])
  return (
    <video
      ref={film} src={src} poster={poster} muted playsInline loop={!once} preload={on ? 'auto' : 'metadata'}
      {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}
      onEnded={(e) => e.currentTarget.toggleAttribute('data-done', true)}
    />
  )
}
