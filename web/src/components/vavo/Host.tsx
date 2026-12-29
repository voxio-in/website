// VAvo's corner in the dashboard. It never opens by itself: only a secret the person sets off
// opens it, and a click closes it.

import { useEffect, useRef, useState } from 'react'

import { Scene } from './Scene'
import { arrived } from '#/lib/vavo/facts'
import { VAVO_EVENT, vavoSays } from '#/lib/vavo/say'

/** Pages where a person watches something live: nothing plays over them. */
const BUSY = /\/(test|workflow)(\/|$)/

type Show = { id: string; key: number }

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
      setShow({ id, key: ++n.current })
    }
    window.addEventListener(VAVO_EVENT, on)
    return () => window.removeEventListener(VAVO_EVENT, on)
  }, [])

  useSecrets()
  useEffect(arrived, [])

  if (!show) return null
  return (
    <button type="button" className="vv-corner" onClick={() => setShow(null)} aria-label="Close">
      <Scene key={show.key} id={show.id} delay={0} label="VAvo" onDone={() => setShow(null)} />
    </button>
  )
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
        if (typed === 'vavo' && e.target instanceof HTMLInputElement && /^search/i.test(e.target.placeholder)) vavoSays('say-his-name')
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
    // A window about as narrow as Chrome allows on a computer (500 px).
    let narrow = window.innerWidth < 520
    const onSize = () => { const now = window.innerWidth < 520; if (now && !narrow) vavoSays('hide-and-seek'); narrow = now }
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onSize)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('resize', onSize); mo.disconnect() }
  }, [])
}
