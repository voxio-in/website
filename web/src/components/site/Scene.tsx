// A nature photograph that fills its part of the page, with words in its calm area.
// The photos are the site's art; they are never placed behind or over an avatar or a demo.

import type { CSSProperties, ReactNode } from 'react'
import { clsx } from 'clsx'

import { photo, SCENES, type SceneName } from '#/lib/photos'

export default function Scene({ place, top = false, tall = false, form = false, id, title, lead, children, foot }: {
  place: SceneName
  /** Opens the page: holds the h1 and moves once as it loads. */
  top?: boolean
  tall?: boolean
  /** Holds a form, so it is as tall as the form needs. */
  form?: boolean
  id?: string
  title: ReactNode
  lead?: ReactNode
  children?: ReactNode
  /** Sits at the bottom edge, such as the footer. */
  foot?: ReactNode
}) {
  const Title = top ? 'h1' : 'h2'
  return (
    <section
      id={id}
      className={clsx('vx-scene', top ? 'vx-scene--top' : 'vx-scene--mid', tall && 'vx-scene--tall', form && 'vx-scene--form')}
      data-tone="dark"
      style={{ '--at': SCENES[place] } as CSSProperties}
    >
      <div className="vx-scene-art" aria-hidden="true">
        <img {...photo(place)} sizes="100vw" alt="" decoding="async" fetchPriority={top ? 'high' : 'auto'} loading={top ? 'eager' : 'lazy'} />
      </div>
      <div className="vx-scene-words">
        <Title>{title}</Title>
        {lead ? <p className="vx-lead">{lead}</p> : null}
        {children ? <div className="vx-scene-go">{children}</div> : null}
      </div>
      {foot}
    </section>
  )
}
