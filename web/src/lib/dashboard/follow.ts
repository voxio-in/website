// Keeps the line being played in view, in whatever scrolls around it (a pane, a dialog or the page).
// Someone who scrolls by hand is reading: it leaves them alone for a while.

import { useEffect, useRef, type RefObject } from 'react'

import { calm } from '#/lib/motion'

const READING_MS = 5000

function scrollerOf(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY)) return p
  return null
}

/** `over` is what stays put at the top (the player), so a line is never brought in behind it. */
export function useFollow(list: RefObject<HTMLElement | null>, line: string, over: RefObject<HTMLElement | null>, at: number) {
  const touched = useRef(0)
  // Heard on the whole page, because the words may arrive after this does.
  useEffect(() => {
    const mark = (e: Event) => {
      const box = list.current && scrollerOf(list.current)
      if (box?.contains(e.target as Node)) touched.current = Date.now()
    }
    document.addEventListener('wheel', mark, { passive: true })
    document.addEventListener('touchmove', mark, { passive: true })
    return () => { document.removeEventListener('wheel', mark); document.removeEventListener('touchmove', mark) }
  }, [list])
  useEffect(() => {
    const el = list.current?.querySelector<HTMLElement>(line)
    const box = el && scrollerOf(el)
    if (!el || !box || Date.now() - touched.current < READING_MS) return
    const r = el.getBoundingClientRect(), b = box.getBoundingClientRect()
    const top = b.top + (over.current?.offsetHeight ?? 0) + 16, bottom = b.bottom - 24
    if (r.top >= top && r.bottom <= bottom) return
    box.scrollBy({ top: r.top < top ? r.top - top : Math.min(r.bottom - bottom, r.top - top), behavior: calm() ? 'auto' : 'smooth' })
  }, [at]) // eslint-disable-line react-hooks/exhaustive-deps
}
