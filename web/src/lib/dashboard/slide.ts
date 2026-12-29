// Going from one dashboard page to another: one slide for each click, starting at the click.
//
//  1. The click: the browser takes a picture of the page that is open (beforeLoad waits for it).
//  2. The new page gets a moment to be ready. If its data takes longer, the loading page takes its place.
//  3. Whichever it is slides in, the way its place in the menu lies (menu.ts; lib/slide.ts has the movement).
//  4. Data that comes after that fades in where it belongs. It never slides, or covers the page before.

import { useRouter, useRouterState } from '@tanstack/react-router'
import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'

import { slide, trim } from './menu'
import { startSlide } from '#/lib/slide'

/** How long a page may take before the loading page slides in instead. Too short to notice as a wait. */
const READY_MS = 120
/** Where nothing slides (inside one agent, a filter), the old page stays for longer rather than flash. */
const STAY_MS = 800
/** Nothing came, such as a page that sent the person elsewhere: no slide. */
const GIVE_UP_MS = 1500

let pictured: Promise<unknown> | null = null
/** For the dashboard's beforeLoad: the page must not change before its picture is taken. */
export const oldPagePictured = () => pictured

/** Returns the address of the page on screen, which during a load is not yet the one clicked. */
export function usePageSlide(main: RefObject<HTMLElement | null>) {
  const router = useRouter()
  const shown = useRouterState({ select: (s) => trim(s.matches.at(-1)?.pathname ?? s.location.pathname) })
  const loading = useRouterState({ select: (s) => s.matches.some((m) => m.status === 'pending') })
  const here = useRef(shown)
  const landed = useRef<(() => void) | null>(null)
  const waited = useRef(false)

  // Before the new page is drawn: it starts at its top, and the slide may go.
  useLayoutEffect(() => {
    here.current = shown
    main.current?.scrollTo(0, 0)
    landed.current?.()
  }, [shown, main])
  useLayoutEffect(() => {
    const box = main.current
    if (!box) return
    if (loading) waited.current = !!box.querySelector(':scope > .db-loading')
    box.toggleAttribute('data-filled', !loading && waited.current)
    if (!loading) waited.current = false
  }, [shown, loading, main])

  useEffect(() => {
    const before = router.options.defaultPendingMs
    const off = router.subscribe('onBeforeNavigate', ({ toLocation }) => {
      landed.current?.()
      const way = slide(here.current, toLocation.pathname)
      router.options.defaultPendingMs = way ? READY_MS : STAY_MS
      if (!way) return
      let taken = () => {}
      const picture = new Promise<void>((r) => { taken = r })
      pictured = picture
      const arrived = new Promise<void>((yes, no) => {
        const t = setTimeout(no, GIVE_UP_MS)
        landed.current = () => { clearTimeout(t); landed.current = null; yes() }
      })
      const done = () => { taken(); if (pictured === picture) pictured = null }
      if (startSlide(way, () => { done(); return arrived })) return
      done()
      landed.current?.()
    })
    router.options.defaultPendingMs = STAY_MS
    return () => { off(); router.options.defaultPendingMs = before }
  }, [router])

  return shown
}
