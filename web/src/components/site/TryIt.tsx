// The one live-demo block every product page uses: a heading, what will happen, a plain line that
// they can stop at any time, then the demo itself (rulebook 9, 23, 24, 26).

import type { ReactNode } from 'react'

import BigScreen from '#/components/site/BigScreen'
import Section from '#/components/site/Section'

export default function TryIt({ id = 'try', title, lead, children }: { id?: string; title: string; lead: string; children: ReactNode }) {
  return (
    <Section id={id} title={title} lead={<>{lead} <span className="vx-free">You can stop at any time.</span></>}>
      <BigScreen><div className="vx-live">{children}</div></BigScreen>
    </Section>
  )
}
