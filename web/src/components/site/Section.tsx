import type { ReactNode } from 'react'
import { clsx } from 'clsx'

import Reveal from '#/components/site/Reveal'

/** A titled part of a page. The heading rises in; what sits under it decides for itself. */
export default function Section({ id, title, lead, left = false, className, children }: {
  id?: string
  title: ReactNode
  lead?: ReactNode
  left?: boolean
  className?: string
  children?: ReactNode
}) {
  return (
    <section id={id} className={clsx('vx-sec', left && 'vx-sec--left', className)}>
      <Reveal className="vx-sec-head">
        <h2>{title}</h2>
        {lead ? <p className="vx-lead">{lead}</p> : null}
      </Reveal>
      {children}
    </section>
  )
}
