import type { ReactNode } from 'react'
import { clsx } from 'clsx'

import Reveal from '#/components/site/Reveal'

/** A titled part of a page. The heading rises in; what sits under it decides for itself.
 *  `small` is for the quieter parts of a page (questions, limits, lists), so they don't shout as loud as the main points.
 *  `tone` gives the part its own ground from edge to edge (styles/site/tone.css), so a page has a rhythm. */
export default function Section({ id, title, lead, left = false, small = false, tone, className, children }: {
  id?: string
  title: ReactNode
  lead?: ReactNode
  left?: boolean
  small?: boolean
  tone?: 'mist' | 'dark'
  className?: string
  children?: ReactNode
}) {
  return (
    <section id={id} className={clsx('vx-sec', left && 'vx-sec--left', small && 'vx-sec--small', tone && ['vx-ground', `vx-sec--${tone}`], tone === 'dark' && 'vx-dark', className)}>
      <Reveal className="vx-sec-head">
        <h2>{title}</h2>
        {lead ? <p className="vx-lead">{lead}</p> : null}
      </Reveal>
      {children}
    </section>
  )
}
