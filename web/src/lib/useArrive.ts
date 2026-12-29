// Walking into a picture: it waits, a clip plays the movement, and you are there. SitDown (a chair) and
// PickUp (a telephone) both run on this; what each draws is in the component.

import { useCallback, useEffect, useRef, useState } from 'react'

import { calm } from '#/lib/motion'

export type Place = 'waiting' | 'moving' | 'there'

const play = (v: HTMLVideoElement | null) => void v?.play().catch(() => {})

/** `leave` ends whatever was running there. `wait` and `rest` are optional loops; a still picture needs neither. */
export function useArrive(leave: () => void) {
  const [place, setPlace] = useState<Place>('waiting')
  const wait = useRef<HTMLVideoElement>(null)
  const clip = useRef<HTMLVideoElement>(null)
  const rest = useRef<HTMLVideoElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  // Nothing moves for people who have asked their device for less motion.
  useEffect(() => { if (!calm()) play(wait.current) }, [])

  const arrive = useCallback(() => {
    if (!calm()) play(rest.current)
    setPlace('there')
  }, [])

  const go = () => {
    window.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' })
    const v = clip.current
    if (calm() || !v) return arrive()
    v.currentTime = 0
    setPlace('moving')
    // A clip that will not play must not leave anyone halfway.
    v.play().catch(arrive)
  }

  const back = useCallback(() => {
    leave()
    clip.current?.pause()
    rest.current?.pause()
    if (!calm()) play(wait.current)
    setPlace('waiting')
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }))
  }, [leave])

  useEffect(() => { if (place === 'there') panel.current?.focus({ preventScroll: true }) }, [place])
  useEffect(() => {
    if (place === 'waiting') return
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') back() }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [place, back])

  return { place, wait, clip, rest, opener, panel, arrive, go, back }
}
