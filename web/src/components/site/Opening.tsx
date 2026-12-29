// The first screen of a product page: heading, one line and the buttons on a plain wall, with the
// room that explains the product under them. `children` stand in it.

import type { ReactNode } from 'react'

export default function Opening({ title, lead, go, room, children }: { title: ReactNode; lead: ReactNode; go: ReactNode; room?: ReactNode; children?: ReactNode }) {
  return (
    <header className={room ? 'op op--room' : 'op'}>
      <div className="op-words">
        <h1>{title}</h1>
        <p className="vx-lead">{lead}</p>
        <div className="op-go">{go}</div>
      </div>
      {room ? <div className="op-room"><div>{room}</div></div> : null}
      {children}
    </header>
  )
}
