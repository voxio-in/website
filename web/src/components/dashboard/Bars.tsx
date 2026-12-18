// Conversations over time. DayBars is the chart (one bar a day, the busiest one named, each bar
// answers on hover or with the arrow keys), DaysCard the chart with its own period; Spark is the same thing small, for a list row.

import { useHydrated } from '@tanstack/react-router'
import { useEffect, useMemo, useState, type ReactNode } from 'react'

import { unwire } from '#/lib/dashboard/client'
import { RECENT_DAYS, unpackPoints, type PackedPoints } from '#/lib/dashboard/points'
import type { Point } from '#/lib/dashboard/types'
import { getPoints } from '#/server/dashboard/api'
import { DateRangeButton } from './kit/DateRange'
import { DayTable, Loading, Notice, byRange, rangeDays, rangeSpan, type DayBucket, type Range } from './ui'

/** The last 14 days of one agent. */
export function Spark({ days }: { days: number[] }) {
  const top = Math.max(...days, 1)
  const sum = days.reduce((a, b) => a + b, 0)
  if (!sum) return <small>None in 14 days</small>
  return (
    <span className="db-spark" role="img" aria-label={`${sum} conversations in the last 14 days`} title={`${sum} in the last 14 days`}>
      {days.map((n, i) => <i key={i} style={{ height: n ? `${Math.max(12, (n / top) * 100)}%` : undefined }} />)}
    </span>
  )
}

const PRESETS = [7, 30, 90] as const
const day = (d: string) => new Date(`${d.slice(0, 10)}T00:00:00`)
const short = (d: string) => day(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })

/** 7, 30 or 90 days, plus a calendar for any start and end. */
export function RangeControl({ value, onChange, earliest }: { value: Range; onChange: (r: Range) => void; earliest?: string }) {
  const custom = !('preset' in value)
  const { from, to } = rangeDays(value)
  return (
    <span className="db-btngroup" role="group" aria-label="Period">
      {PRESETS.map((n) => {
        const on = !custom && value.preset === n
        return <button key={n} type="button" className={`db-gbtn${on ? ' is-sel' : ''}`} aria-pressed={on} onClick={() => onChange({ preset: n })}>{n} days</button>
      })}
      <DateRangeButton cell earliest={earliest} from={from} to={to} active={custom} value={custom ? value : undefined} onPick={(a, b) => onChange({ from: a, to: b })} />
    </span>
  )
}

type Bar = { day: string; sessions: number; minutes: number; days: number }

/**
 * Conversations a day, for whichever period is chosen. `recent` covers the presets; an older
 * period is fetched when it is picked. `flow` keeps it to one agent.
 */
export function DaysCard({ recent, flow, earliest }: { recent: Point[]; flow?: string; earliest?: string }) {
  const [range, setRange] = useState<Range>({ preset: 30 })
  const [older, setOlder] = useState<{ key: string; points?: Point[]; reason?: string } | null>(null)
  const { start, end } = rangeSpan(range)
  const key = !('preset' in range) && start < Date.now() - RECENT_DAYS * 864e5 ? `${flow ?? ''} ${start} ${end}` : null
  useEffect(() => {
    if (!key) return
    let gone = false
    getPoints({ data: { flow, from: new Date(start).toISOString(), to: new Date(end).toISOString() } }).then((raw) => {
      const r = unwire<PackedPoints>(raw)
      if (!gone) setOlder(r.ok ? { key, points: unpackPoints(r.data) } : { key, reason: r.reason })
    }, () => { if (!gone) setOlder({ key, reason: 'The connection dropped.' }) })
    return () => { gone = true }
    // `start`, `end` and `flow` are in `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  const got = older && older.key === key ? older : null
  // Days are the person's own, and the server doesn't know their clock: the bars are drawn in the browser.
  const hydrated = useHydrated()
  const points = key ? got?.points : hydrated ? recent : undefined
  const data = useMemo(() => byRange(points ?? [], range), [points, range])
  return <DayBars data={data} range={range} onRange={setRange} earliest={earliest} state={points ? undefined : got?.reason ? <Notice kind="err">Couldn’t load this period. {got.reason}</Notice> : <Loading label="Loading this period" />} />
}

function DayBars({ data, range, onRange, earliest, state }: {
  /** Shown instead of the bars while there are none to show. */
  state?: ReactNode
  /** Exactly the days of `range` (see byRange). */
  data: DayBucket[]
  range: Range
  onRange: (r: Range) => void
  /** The first conversation's time: the calendar goes no further back. */
  earliest?: string
}) {
  const [at, setAt] = useState<number | null>(null)
  // Past about four months a bar a day is too thin to point at, so a bar is a week.
  const step = data.length > 120 ? 7 : 1
  const bars: Bar[] = []
  data.forEach((d, i) => {
    if (i % step === 0) bars.push({ day: d.day, sessions: 0, minutes: 0, days: 0 })
    const b = bars[bars.length - 1]!
    b.sessions += d.sessions; b.minutes += d.minutes; b.days++
  })
  const top = Math.max(...bars.map((b) => b.sessions), 0)
  const peak = bars.findIndex((b) => b.sessions === top)
  const shown = at ?? peak
  const name = (b: Bar) => (step > 1 ? `the week of ${short(b.day)}` : b.day === data[data.length - 1]!.day && 'preset' in range ? 'today'
    : `${data.length <= 7 ? day(b.day).toLocaleDateString(undefined, { weekday: 'long' }) : short(b.day)}`)
  const ticks = bars.length < 8 ? bars.map((_, i) => i) : [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(f * (bars.length - 1)))
  const b = bars[shown]
  const left = ((shown + 0.5) / bars.length) * 100
  return (
    <section className="db-card">
      <div className="db-card-head">
        <div>
          <h2 className="db-h2">{step > 1 ? 'Conversations a week' : 'Conversations a day'}</h2>
          <p className="db-card-sub">{'preset' in range ? `Last ${range.preset} days` : `${short(range.from)} to ${short(range.to)}`}</p>
        </div>
        <RangeControl value={range} onChange={onRange} earliest={earliest} />
      </div>
      {state ?? (!top ? <p className="db-bars-empty">No conversations in this period.</p> : (
        <>
          <div className="db-bars" role="slider" tabIndex={0} aria-label="Conversations by day" aria-valuemin={0} aria-valuemax={bars.length - 1} aria-valuenow={shown}
            aria-valuetext={b && `${b.sessions} on ${name(b)}, ${Math.round(b.minutes)} minutes`}
            onMouseLeave={() => setAt(null)} onBlur={() => setAt(null)}
            onKeyDown={(e) => {
              const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
              if (d) { e.preventDefault(); setAt(Math.max(0, Math.min(bars.length - 1, shown + d))) }
            }}>
            {bars.map((x, i) => (
              <span key={x.day} className={`db-bar${i === shown ? ' is-at' : ''}`} onMouseEnter={() => setAt(i)}>
                <i style={{ height: x.sessions ? `${Math.max(2, (x.sessions / top) * 100)}%` : 0 }} />
              </span>
            ))}
            {b && (
              <span className={`db-bars-tip${left < 18 ? ' is-start' : left > 82 ? ' is-end' : ''}`} style={{ left: `${left}%`, bottom: `calc(${(b.sessions / top) * 84}% + 6px)` }} aria-hidden>
                <b>{b.sessions}</b> {name(b) === 'today' ? 'today' : `${step > 1 ? 'in' : 'on'} ${name(b)}`}{at != null && `, ${Math.round(b.minutes)} min`}
              </span>
            )}
          </div>
          <div className="db-bars-axis" aria-hidden>
            {ticks.map((i) => <span key={i}>{i === bars.length - 1 && step === 1 && 'preset' in range ? 'Today' : bars.length < 8 ? day(bars[i]!.day).toLocaleDateString(undefined, { weekday: 'short' }) : short(bars[i]!.day)}</span>)}
          </div>
          <DayTable data={data} />
        </>
      ))}
    </section>
  )
}
