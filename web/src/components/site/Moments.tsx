// Short pieces of talk side by side, each showing one thing that can happen (/about, /calling, /webnav).

import Messages, { type Line } from '#/components/Messages'

export type Moment = { title: string; said: readonly Line[] }

export default function Moments({ title, lead, items }: { title: string; lead?: string; items: readonly Moment[] }) {
  return (
    <section className="fr fr-moments">
      <h2>{title}</h2>
      {lead ? <p className="vx-lead">{lead}</p> : null}
      <ol>
        {items.map((m) => (
          <li key={m.title}>
            <h3>{m.title}</h3>
            <Messages lines={m.said} label={m.title} />
          </li>
        ))}
      </ol>
    </section>
  )
}
