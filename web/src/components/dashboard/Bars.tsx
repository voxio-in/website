// Conversations over time. DayChart is the chart (one point a day, the busiest one named above it),
// DaysCard the chart with its own period; Spark is the same thing small, for a list row.

import { fmtDay, fmtFullDay, fmtWeekday, num } from '#/lib/dashboard/format'
import { useHydrated } from '@tanstack/react-router'
import { Suspense, lazy, useEffect, useMemo, useState, type ReactNode } from 'react'

import { unwire } from '#/lib/dashboard/client'
import { RECENT_DAYS, unpackPoints, type PackedPoints } from '#/lib/dashboard/points'
import type { Point } from '#/lib/dashboard/types'
import { getPoints } from '#/server/dashboard/api'
import { DateRangeButton } from './kit/DateRange'
import { DayTable, Loading, Notice, byRange, rangeDays, rangeSpan, type DayBucket, type Range } from './ui'

const SeriesChart = lazy(() => import('./kit/DashCharts').then((m) => ({ default: m.SeriesChart })))
const SparkChart = lazy(() => import('./kit/DashCharts').then((m) => ({ default: m.SparkChart })))

/** The last 14 days of one agent. */
export function Spark({ days }: { days: number[] }) {
  const sum = days.reduce((a, b) => a + b, 0)
  if (!sum) return <small>None in 14 days</small>
  return (
    <span className="db-spark" role="img" aria-label={`${sum} conversations in the last 14 days`} title={`${sum} in the last 14 days`}>
      <Suspense><SparkChart values={days} /></Suspense>
    </span>
  )
}

const PRESETS = [7, 30, 90] as const
const day = (d: string) => new Date(`${d.slice(0, 10)}T00:00:00`)
const short = (d: string) => fmtDay(day(d))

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

const CONVERSATIONS = [{ key: 'sessions', label: 'Conversations', color: 'var(--chart-line-primary)' }]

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
  // Days are the person's own, and the server doesn't know their clock: the chart is drawn in the browser.
  const hydrated = useHydrated()
  const points = key ? got?.points : hydrated ? recent : undefined
  const data = useMemo(() => byRange(points ?? [], range), [points, range])
  return <DayChart data={data} range={range} onRange={setRange} earliest={earliest} state={points ? undefined : got?.reason ? <Notice kind="err">Couldn’t load this period. {got.reason}</Notice> : <Loading label="Loading this period" />} />
}

function DayChart({ data, range, onRange, earliest, state }: {
  /** Shown instead of the chart while there are none to show. */
  state?: ReactNode
  /** Exactly the days of `range` (see byRange). */
  data: DayBucket[]
  range: Range
  onRange: (r: Range) => void
  /** The first conversation's time: the calendar goes no further back. */
  earliest?: string
}) {
  // Past about four months a day is too thin to point at, so a point is a week.
  const step = data.length > 120 ? 7 : 1
  const bars: Bar[] = []
  data.forEach((d, i) => {
    if (i % step === 0) bars.push({ day: d.day, sessions: 0, minutes: 0, days: 0 })
    const b = bars[bars.length - 1]!
    b.sessions += d.sessions; b.minutes += d.minutes; b.days++
  })
  const top = Math.max(...bars.map((b) => b.sessions), 0)
  const peak = bars.find((b) => b.sessions === top)
  // A period long enough to meet the same date twice carries the year.
  const label = (d: string) => (data.length > 330 ? fmtFullDay(day(d)) : short(d))
  const isToday = (b: Bar) => step === 1 && 'preset' in range && b === bars[bars.length - 1]
  const shown = bars.map((b) => ({
    date: day(b.day),
    label: step > 1 ? `Week of ${label(b.day)}` : isToday(b) ? 'Today' : fmtWeekday(day(b.day)),
    sessions: b.sessions,
    minutes: b.minutes,
  }))
  const period = 'preset' in range ? `Last ${range.preset} days` : `${short(range.from)} to ${short(range.to)}`
  return (
    <section className="db-card">
      <div className="db-card-head">
        <div>
          <h2 className="db-h2">{step > 1 ? 'Conversations a week' : 'Conversations a day'}</h2>
          <p className="db-card-sub">{period}{!state && peak && top > 0 && `. Busiest: ${num(top)} ${isToday(peak) ? 'today' : step > 1 ? `in the week of ${label(peak.day)}` : `on ${label(peak.day)}`}`}</p>
        </div>
        <RangeControl value={range} onChange={onRange} earliest={earliest} />
      </div>
      {state ?? (!top ? <p className="db-bars-empty">No conversations in this period.</p> : (
        <>
          <div className="db-days" role="img" aria-label={`${step > 1 ? 'Conversations a week' : 'Conversations a day'}. The same numbers are in the table below.`}>
            <Suspense fallback={<div className="db-days-plot" />}><SeriesChart kind="area" className="db-days-plot" rows={shown} series={CONVERSATIONS} more={(r) => [{ label: 'Minutes', value: num(Math.round(Number(r.minutes))) }]} /></Suspense>
          </div>
          <DayTable data={data} />
        </>
      ))}
    </section>
  )
}
