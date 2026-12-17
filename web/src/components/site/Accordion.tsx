// Questions and stories that open in place. Native <details>, so it works without scripts, with
// the keyboard and with the browser's own page search. The height is animated in CSS.

import type { ReactNode } from 'react'

import Reveal from '#/components/site/Reveal'

export type Item = { id?: string; title: ReactNode; note?: ReactNode; body: ReactNode }

export default function Accordion({ items }: { items: Item[] }) {
  return (
    <Reveal className="vx-acc">
      {items.map((x, i) => (
        <details key={x.id ?? i} id={x.id}>
          <summary><span><b>{x.title}</b>{x.note ? <small>{x.note}</small> : null}</span></summary>
          <div className="vx-acc-body">{x.body}</div>
        </details>
      ))}
    </Reveal>
  )
}

/** Questions and answers, also described to search engines. */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  }
  return (
    <>
      <Accordion items={items.map((f) => ({ title: f.q, body: <p>{f.a}</p> }))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
    </>
  )
}
