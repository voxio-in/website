// What log in and sign up share: one photo, the logo, and the words and form in the middle.
// Styles: styles/site/auth.css.

import type { ReactNode } from 'react'

import Brand from '#/components/site/Brand'
import Scene from '#/components/site/Scene'
import type { SceneName } from '#/lib/photos'

export default function AuthPage({ place, title, lead, children, foot }: {
  place: SceneName
  title: string
  lead: string
  children: ReactNode
  /** The quiet links under the form. */
  foot?: ReactNode
}) {
  return (
    <div className="vx-site vx-auth">
      <header data-tone="dark"><Brand /></header>
      <main>
        <Scene top form place={place} title={title} lead={lead}>
          {children}
          {foot ? <div className="vx-auth-foot">{foot}</div> : null}
        </Scene>
      </main>
    </div>
  )
}
