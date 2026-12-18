// The scenes collection. In Settings each person sees the scenes they have found; the rest are
// "?" with no name. The admin library shows all of them. Open one to play it.

import { useEffect, useMemo, useState } from 'react'

import { Dialog } from '#/components/dashboard/ui'
import { Scene } from './Scene'
import { SCENES, type Scene as SceneRow, type Tier } from '#/lib/vavo/catalog'
import { loadSeen, onSeen } from '#/lib/vavo/seen'

const TIERS: { tier: Tier[]; name: string; odds: string }[] = [
  { tier: ['T'], name: 'Tiny', odds: 'About once a minute' },
  { tier: ['F'], name: 'Everyday', odds: 'Most waits' },
  { tier: ['C'], name: 'Common', odds: 'About 1 wait in 5' },
  { tier: ['U'], name: 'Uncommon', odds: 'About 1 in 15' },
  { tier: ['R'], name: 'Rare', odds: 'About 1 in 50' },
  { tier: ['E'], name: 'Epic', odds: 'About 1 in 200' },
  { tier: ['L'], name: 'Legendary', odds: 'About 1 in 1,000' },
  { tier: ['M'], name: 'Moments', odds: 'Once, when it really happens' },
  { tier: ['LO', 'LX'], name: 'Long', odds: 'After some minutes away' },
  { tier: ['S'], name: 'Secrets', odds: 'Found by doing something' },
]

export function Collection({ all = false }: { all?: boolean }) {
  const [seen, setSeen] = useState<Set<string> | null>(all ? new Set() : null)
  const [open, setOpen] = useState<SceneRow | null>(null)
  const [notes, setNotes] = useState<Record<string, string>>({})

  useEffect(() => {
    if (all) return
    let live = true
    const read = () => void loadSeen().then((s) => { if (live) setSeen(new Set(s)) })
    read()
    const off = onSeen(read)
    return () => { live = false; off() }
  }, [all])
  useEffect(() => {
    if (all || open) void import('#/lib/vavo/notes').then((m) => setNotes(m.NOTES))
  }, [all, open])

  const groups = useMemo(() => TIERS.map((t) => ({ ...t, rows: SCENES.filter((s) => t.tier.includes(s.tier)) })), [])
  if (!seen) return <p className="db-muted">Loading…</p>
  const found = (s: SceneRow) => all || seen.has(s.id)
  const total = all ? SCENES.length : SCENES.filter(found).length

  return (
    <div className="vv-collection">
      {!all && <p className="db-muted">You have found {total} of {SCENES.length}. Each one counts after you have watched it for a second.</p>}
      {groups.map((g) => {
        const have = g.rows.filter(found).length
        return (
          <section key={g.name} className="vv-tier">
            <h3><span>{g.name}</span><small>{have} of {g.rows.length} · {g.odds}</small></h3>
            <div className="vv-grid">
              {g.rows.map((s) => found(s)
                ? <button key={s.id} type="button" className="vv-tile" onClick={() => setOpen(s)} title={notes[s.id]}>{s.name}</button>
                : <span key={s.id} className="vv-tile is-hidden" aria-label="Not found yet">?</span>)}
            </div>
          </section>
        )
      })}
      {open && (
        <Dialog title={open.name} sub={notes[open.id]} onClose={() => setOpen(null)}>
          <Scene key={open.id} className="vv-stage" id={open.id} loop delay={0} count={false} label={open.name} />
        </Dialog>
      )}
    </div>
  )
}
