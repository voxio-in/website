// What people ask, answered in the open: nothing to click, and described to search engines.

import type { ReactNode } from 'react'

export type Question = { q: string; a: string }

export default function Questions({ id, title, items, children }: { id?: string; title: string; items: readonly Question[]; children?: ReactNode }) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  }
  return (
    <section className="fr fr-qs" id={id}>
      <div><h2>{title}</h2>{children}</div>
      <dl>{items.map((x) => <div key={x.q}><dt>{x.q}</dt><dd>{x.a}</dd></div>)}</dl>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
    </section>
  )
}
