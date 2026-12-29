import type { ReactNode } from 'react'

import Reveal from '#/components/site/Reveal'

/** Names and values on thin lines: an example note, a review, or a short list of facts. */
export default function Rows({ note, rows }: { note?: string; rows: [string, ReactNode][] }) {
  return (
    <div className="vx-rows">
      {note ? <p className="vx-fine">{note}</p> : null}
      <Reveal as="dl" stagger>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</Reveal>
    </div>
  )
}

/** Short points side by side under a gold line. `numbered` when the order matters. Photos never go
    here: a point that needs a picture uses Shots, with a real screenshot (rulebook 7, 18). */
export function Columns({ items, numbered = false }: { items: readonly { id?: string; title: string; text?: string}[]; numbered?: boolean }) {
  return (
    <Reveal as={numbered ? 'ol' : 'ul'} stagger className="vx-cols">
      {items.map((x, i) => (
        <li key={x.title} id={x.id}>
          <h3>{numbered ? <i>{i + 1}</i> : null}{x.title}</h3>
          {x.text ? <p>{x.text}</p> : null}
        </li>
      ))}
    </Reveal>
  )
}
