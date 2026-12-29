// Content that rises into place as it scrolls into view. The server sends it visible, so it is
// there without scripts and for search engines. Only what starts below the screen waits, and
// nothing waits when the device asks for less movement. Never wrap an avatar or a demo in it.

import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { clsx } from 'clsx'

import { calm } from '#/lib/motion'

let shared: IntersectionObserver | null = null
const observer = () =>
  (shared ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        ;(e.target as HTMLElement).dataset.reveal = 'in'
        shared?.unobserve(e.target)
      }
    },
    // Start a little before the block reaches the screen, so people never read half-faded text. Everything
    // above the screen counts as seen too: a jump down the page must not leave parts it skipped invisible.
    { rootMargin: '100000px 0px 15% 0px' },
  ))

type Tag = 'div' | 'ul' | 'ol' | 'dl'

/** `stagger` brings the children in one after another instead of together. */
export default function Reveal({ as: As = 'div', className, stagger = false, children }: { as?: Tag; className?: string; stagger?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || calm() || el.getBoundingClientRect().top < window.innerHeight * 0.92) return
    el.dataset.reveal = 'wait'
    observer().observe(el)
    return () => observer().unobserve(el)
  }, [])
  return <As ref={ref as never} className={clsx(stagger ? 'vx-reveal-each' : 'vx-reveal', className)}>{children}</As>
}
