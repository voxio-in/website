// Who does what, from the first message to the first talk. Theirs is dark cyan and ours gold, as in a talk.

import type { ReactNode } from 'react'

export type Step = { who: string; title: string; text: string }

export default function Steps({ title, items, children }: { title: string; items: readonly Step[]; children?: ReactNode }) {
  return (
    <section className="fr fr-steps">
      <h2>{title}</h2>
      <ol>
        {items.map((x) => <li key={x.title}><span data-who={x.who === 'We' ? 'us' : undefined}>{x.who}</span><h3>{x.title}</h3><p>{x.text}</p></li>)}
      </ol>
      {children}
    </section>
  )
}
