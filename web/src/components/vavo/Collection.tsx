// The scenes collection: the scenes a person has found, and how many are left in each tier.
// The VoxioAgents team sees all of them. Open one to play it.

import { num } from '#/lib/dashboard/format'
import { useEffect, useState } from 'react'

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
  { tier: ['M'], name: 'Moments', odds: 'Only when it is true' },
  { tier: ['LO', 'LX'], name: 'Long', odds: 'Only from this list' },
  { tier: ['S'], name: 'Secrets', odds: 'Found by doing something' },
]

const GROUPS = TIERS.map((t) => ({ ...t, rows: SCENES.filter((s) => t.tier.includes(s.tier)) }))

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

  if (!seen) return <p className="db-muted">Loading…</p>
  const found = (s: SceneRow) => all || seen.has(s.id)
  const total = SCENES.filter(found).length

  return (
    <div className="vv-collection">
      {!all && <p className="db-muted">You have found {total} of {SCENES.length}. Each one counts after you have watched it for a second.</p>}
      {GROUPS.map((g) => {
        const have = g.rows.filter(found).length
        return (
          <section key={g.name} className="vv-tier">
            <h3><span>{g.name}</span><small>{have} of {g.rows.length} · {g.odds}</small></h3>
            <div className="vv-grid">
              {g.rows.filter(found).map((s) => <button key={s.id} type="button" className="vv-tile" onClick={() => setOpen(s)} title={notes[s.id]}>{s.name}</button>)}
              {have < g.rows.length && <span className="vv-tile is-hidden">{num(g.rows.length - have)} still to find</span>}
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
