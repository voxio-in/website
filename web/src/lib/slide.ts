// One thing slides out and the next slides in, the way it lies: going right it comes from the right. The
// dashboard's pages (lib/dashboard/slide.ts) and the website's pickers (useSlide) share it; the movement is styles/slide.css.

import { useEffect, useRef } from 'react'
import { flushSync } from 'react-dom'

import { calm } from '#/lib/motion'

export type Way = 'next' | 'back'

const canSlide = () => !calm() && !document.hidden && 'startViewTransition' in document && CSS.supports('selector(:active-view-transition-type(a))')

/** Slides, or returns null where that is not possible. `change` draws the new one; it may take a moment. */
export function startSlide(way: Way, change: () => Promise<unknown>) {
  if (!canSlide()) return null
  const move = document.startViewTransition({ types: [`slide-${way}`], update: async () => { await change() } })
  // A newer click, or nothing to show, ends it early; what is on screen is fine.
  for (const p of [move.ready, move.updateCallbackDone, move.finished]) p.catch(() => {})
  return move
}

/** The longest a picture may hold up the slide. */
const PICTURE_MS = 400

/** For a row of choices (components/site/Tabs) with one box under it: put `box` on the box with the class
 *  `vx-slide`, and choose with `pick`. `pictures` are fetched as the box comes near, so none is awaited. */
export function useSlide<T extends string>(options: readonly { id: T }[], now: T, onChange: (id: T) => void, pictures: readonly string[]) {
  const box = useRef<HTMLDivElement>(null)
  const list = pictures.join(' ')
  useEffect(() => {
    const near = new IntersectionObserver(([e]) => {
      if (!e!.isIntersecting) return
      near.disconnect()
      for (const src of list.split(' ')) new Image().src = src
    }, { rootMargin: '600px' })
    near.observe(box.current!)
    return () => near.disconnect()
  }, [list])
  const pick = (id: T) => {
    if (id === now) return
    const place = (x: T) => options.findIndex((o) => o.id === x)
    const el = box.current
    if (el) el.dataset.sliding = ''
    const move = el && startSlide(place(id) > place(now) ? 'next' : 'back', () => {
      flushSync(() => onChange(id))
      const drawn = [...el.querySelectorAll('img')].map((i) => i.decode().catch(() => {}))
      return Promise.race([Promise.all(drawn), new Promise((r) => setTimeout(r, PICTURE_MS))])
    })
    if (!move) {
      if (el) delete el.dataset.sliding
      return onChange(id)
    }
    // Only the newest slide may take the mark off.
    const mine = String(performance.now())
    el.dataset.sliding = mine
    void move.finished.catch(() => {}).then(() => { if (el.dataset.sliding === mine) delete el.dataset.sliding })
  }
  return { box, pick }
}
