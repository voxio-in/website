// The shape every public page shares: an opening, its sections, and a closing photo with the footer.

import type { ReactNode } from 'react'

import { ButtonLink } from '#/components/site/Button'
import Scene from '#/components/site/Scene'
import SiteFooter from '#/components/site/SiteFooter'
import type { SceneName } from '#/lib/photos'

export type Closing = { place: SceneName; title: string; lead?: string; button: string }

/** `top` is usually a Scene. Without `closing` the page ends on a plain footer. */
export function Page({ top, closing, children }: { top: ReactNode; closing?: Closing; children?: ReactNode }) {
  return (
    <div className="vx-site">
      <main>
        {top}
        {children}
      </main>
      {closing ? (
        <Scene place={closing.place} title={closing.title} lead={closing.lead} foot={<SiteFooter />}>
          <ButtonLink tone="gold" to="/contact">{closing.button}</ButtonLink>
        </Scene>
      ) : <SiteFooter />}
    </div>
  )
}

/** A page that opens with words only: the legal text and the sent message. */
export function PlainTop({ title, lead, children }: { title: ReactNode; lead?: ReactNode; children?: ReactNode }) {
  return (
    <header className="vx-plain-top">
      <h1>{title}</h1>
      {lead ? <p className="vx-lead">{lead}</p> : null}
      {children}
    </header>
  )
}
