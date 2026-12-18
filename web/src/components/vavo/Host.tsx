// VAvo's corner in the dashboard. It plays one scene when asked (a save, a moment, a secret),
// and a long scene after some minutes with no input. Any key, click or scroll ends that one.

import { useEffect, useRef, useState } from 'react'

import { Scene } from './Scene'
import { VAVO_EVENT, vavoSays } from '#/lib/vavo/say'
import { loadSeen } from '#/lib/vavo/seen'
import type { Place } from '#/lib/vavo/place'

const IDLE_MS = 5 * 60_000
/** Pages where a person watches something live: nothing plays over them. */
const BUSY = /\/(test|workflow)(\/|$)/

type Show = { id?: string; place?: Place; idle?: boolean; key: number }

export function VavoHost({ path }: { path: string }) {
  const [show, setShow] = useState<Show | null>(null)
  const n = useRef(0)
  const pathRef = useRef(path)
  pathRef.current = path

  // One scene on request.
  useEffect(() => {
    const on = (e: Event) => {
      const id = (e as CustomEvent<string>).detail
      if (typeof id !== 'string' || BUSY.test(pathRef.current)) return
      setShow((s) => (s?.idle ? s : id.startsWith('place:') ? { place: id.slice(6) as Place, key: ++n.current } : { id, key: ++n.current }))
    }
    window.addEventListener(VAVO_EVENT, on)
    return () => window.removeEventListener(VAVO_EVENT, on)
  }, [])

  // The long scenes, after minutes with no input; input ends them.
  useEffect(() => {
    let t = 0
    const arm = () => {
      clearTimeout(t)
      t = window.setTimeout(() => {
        if (!document.hidden && !BUSY.test(pathRef.current) && !document.querySelector('[role="dialog"]')) setShow({ idle: true, key: ++n.current })
      }, IDLE_MS)
    }
    const input = () => { setShow((s) => (s?.idle ? null : s)); arm() }
    const evs = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const
    evs.forEach((e) => window.addEventListener(e, input, { passive: true }))
    window.addEventListener('pointermove', arm, { passive: true })
    arm()
    return () => { clearTimeout(t); evs.forEach((e) => window.removeEventListener(e, input)); window.removeEventListener('pointermove', arm) }
  }, [])

  useMoments()
  useSecrets()

  if (!show) return null
  return (
    <button type="button" className={show.idle ? 'vv-corner is-idle' : 'vv-corner'} onClick={() => setShow(null)} aria-label="Close">
      <Scene key={show.key} id={show.id} place={show.place ?? 'idle'} loop={false} once={!!show.place} delay={0} label="VAvo" onDone={() => setShow(null)} />
    </button>
  )
}

/** Moments that the date and time alone can tell: each once, when it is true. */
function useMoments() {
  useEffect(() => {
    const now = new Date()
    const h = now.getHours(), d = now.getDay(), md = `${now.getMonth() + 1}-${now.getDate()}`
    const today = now.toISOString().slice(0, 10)
    const once = (id: string, per: string) => {
      const key = `vavo-moment:${id}:${per}`
      try { if (localStorage.getItem(key)) return false; localStorage.setItem(key, '1') } catch { return false }
      return true
    }
    const t = window.setTimeout(() => {
      void loadSeen().then((seen) => {
        const pick =
          !seen.has('hello') && once('hello', 'ever') ? 'hello'
          : md === '1-1' && once('new-year', String(now.getFullYear())) ? 'new-year'
          : md === '12-25' && once('christmas', String(now.getFullYear())) ? 'christmas'
          : md === '8-15' && once('independence-day', String(now.getFullYear())) ? 'independence-day'
          : md === '12-21' && once('shortest-day', String(now.getFullYear())) ? 'shortest-day'
          : md === '2-29' && once('leap-day', String(now.getFullYear())) ? 'leap-day'
          : (h >= 23 || h < 4) && once('late-night', today) ? 'late-night'
          : h >= 5 && h < 7 && once('very-early', today) ? 'very-early'
          : d === 1 && h < 11 && once('monday-morning', today) ? 'monday-morning'
          : d === 5 && h >= 17 && once('friday-evening', today) ? 'friday-evening'
          : (d === 0 || d === 6) && once('weekend', today) ? 'weekend'
          : null
        if (pick) vavoSays(pick)
      })
    }, 2500)
    return () => clearTimeout(t)
  }, [])
}

/** Secrets: nothing on screen says they exist. */
function useSecrets() {
  useEffect(() => {
    const CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight']
    let code = 0
    let typed = ''
    const themes: number[] = []
    const inField = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))
    const onKey = (e: KeyboardEvent) => {
      code = e.key === CODE[code] ? code + 1 : e.key === CODE[0] ? 1 : 0
      if (code === CODE.length) { code = 0; vavoSays('old-code') }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !inField(e.target)) vavoSays('rewind')
      if (e.key.length === 1) {
        typed = (typed + e.key.toLowerCase()).slice(-4)
        if (typed === 'vavo' && (e.target as HTMLInputElement | null)?.type === 'search') vavoSays('say-his-name')
      }
    }
    // Five theme changes in a few seconds.
    const root = document.querySelector('.db')
    const mo = new MutationObserver(() => {
      const now = Date.now()
      themes.push(now)
      while (themes.length && now - themes[0]! > 4000) themes.shift()
      if (themes.length >= 5) { themes.length = 0; vavoSays('lights-out') }
    })
    if (root) mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
    // A very narrow window.
    let narrow = window.innerWidth < 380
    const onSize = () => { const now = window.innerWidth < 380; if (now && !narrow) vavoSays('hide-and-seek'); narrow = now }
    // Midnight, while the page is open.
    const tick = window.setInterval(() => { const d = new Date(); if (d.getHours() === 0 && d.getMinutes() === 0 && d.getSeconds() < 30) vavoSays('midnight') }, 30_000)
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onSize)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('resize', onSize); mo.disconnect(); clearInterval(tick) }
  }, [])
}
