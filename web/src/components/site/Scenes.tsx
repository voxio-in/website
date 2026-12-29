// A full-screen stage that stays while the words pass over it. `back` draws the stage and is told which words
// have reached the middle of the screen, so one picture can turn into the next. Used on /about.

import { useEffect, useRef, useState, type ReactNode } from 'react'

export type Scene = {
  id: string
  /** Light words on a dark picture. */
  tone?: 'dark'
  words: ReactNode
}

export default function Scenes({ scenes, back, className = '' }: { scenes: readonly Scene[]; back: (at: number) => ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  useEffect(() => {
    const parts = [...box.current!.querySelectorAll('.sc-step')]
    const seen = new IntersectionObserver((all) => {
      for (const e of all) if (e.isIntersecting) setAt(parts.indexOf(e.target))
    }, { rootMargin: '-50% 0px -50% 0px' })
    for (const p of parts) seen.observe(p)
    return () => seen.disconnect()
  }, [])

  return (
    <div className={`sc ${className}`} ref={box}>
      <div className="sc-back">{back(at)}</div>
      {scenes.map((s) => <section key={s.id} className="sc-step" data-tone={s.tone}><div>{s.words}</div></section>)}
    </div>
  )
}
