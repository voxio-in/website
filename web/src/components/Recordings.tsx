// A grid of recordings. One without a file yet is a labelled placeholder, not a player.

import type { Recording } from '#/lib/recordings'

export default function Recordings({ items }: { items: Recording[] }) {
  return (
    <div className="vx-recs">
      {items.map((r) => (
        <div key={r.title + r.note}>
          <h3>{r.title}</h3>
          <p>{r.note}</p>
          {r.url ? (
            <audio controls preload="none" src={r.url} aria-label={`${r.title}: ${r.note}`} />
          ) : (
            <p className="vx-fine">Recording coming soon</p>
          )}
        </div>
      ))}
    </div>
  )
}
