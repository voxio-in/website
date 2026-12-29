// The dashboard's charts, drawn with bklit. Loaded on first use (see Bars.tsx), so a page
// shows its numbers before its charts arrive.

import { curveMonotoneX } from '@visx/curve'

import { num } from '#/lib/dashboard/format'
import { Area, AreaChart } from '#/components/bklit/area-chart'
import { Bar } from '#/components/bklit/bar'
import { BarChart } from '#/components/bklit/bar-chart'
import { BarXAxis } from '#/components/bklit/bar-x-axis'
import { BarYAxis } from '#/components/bklit/bar-y-axis'
import { Grid } from '#/components/bklit/grid'
import { ChartTooltip } from '#/components/bklit/tooltip/chart-tooltip'
import { TooltipContent } from '#/components/bklit/tooltip/tooltip-content'
import { XAxis } from '#/components/bklit/x-axis'
import { YAxis } from '#/components/bklit/y-axis'
import { calm } from '#/lib/motion'

const COLOR = 'var(--chart-line-primary)'

export const COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)', 'var(--chart-6)']

/** A row: `label` names it (and heads its hover card), `date` places it in time, the rest are the series' values. */
export type Row = { label: string; date?: Date; [key: string]: unknown }
export type Series = { key: string; label: string; color?: string }

/**
 * Every chart with axes: conversations over time, a VAD's charts, the charts in VAvo's answers.
 * Grid, both axes, a legend when there is more than one series, and a card on hover.
 */
export function SeriesChart({ kind, rows, series, format = num, tick = format, more, stacked, horizontal, legend = series.length > 1, axes = true, labels = 6, className, aspectRatio = 'auto' }: {
  kind: 'area' | 'line' | 'bar'
  rows: Row[]
  series: Series[]
  /** A value on the hover card; `tick` is the same on the side axis, where there is less room. */
  format?: (v: number) => string
  tick?: (v: number) => string
  /** Extra lines on the hover card. */
  more?: (row: Row) => { label: string; value: string }[]
  stacked?: boolean
  horizontal?: boolean
  legend?: boolean
  axes?: boolean
  labels?: number
  className?: string
  aspectRatio?: string
}) {
  const color = (s: Series, i: number) => s.color ?? COLORS[i % COLORS.length]
  const val = (r: Row, s: Series) => Number(r[s.key] ?? 0)
  const top = Math.max(0, ...rows.map((r) => (stacked ? series.reduce((a, s) => a + val(r, s), 0) : Math.max(...series.map((s) => val(r, s))))))
  // Counts have no half steps on the axis.
  const counts = rows.every((r) => series.every((s) => Number.isInteger(val(r, s))))
  const side = (v: number) => (counts && !Number.isInteger(v) ? '' : tick(v))
  const names = horizontal ? Math.min(16, Math.max(...rows.map((r) => r.label.length))) : tick(top).length
  const margin = axes ? { top: 14, right: 28, bottom: 38, left: 22 + 9 * names } : { top: 8, right: 8, bottom: 8, left: 8 }
  const tip = (
    <ChartTooltip showDatePill={false} content={({ point }) => {
      const row = point as unknown as Row
      return <TooltipContent title={row.label} rows={[
        ...series.map((s, i) => ({ color: color(s, i), label: s.label, value: format(val(row, s)) })),
        ...(more?.(row) ?? []).map((m) => ({ color: 'transparent', ...m })),
      ]} />
    }} />
  )
  return (
    <>
      {legend && <div className="db-legend">{series.map((s, i) => <span key={s.key}><i style={{ background: color(s, i) }} />{s.label}</span>)}</div>}
      {kind === 'bar' ? (
        <BarChart data={rows} xDataKey="label" className={className} aspectRatio={aspectRatio} margin={margin} stacked={!!stacked} orientation={horizontal ? 'horizontal' : 'vertical'} animationDuration={calm() ? 0 : 600}>
          <Grid horizontal={!horizontal} vertical={!!horizontal} />
          {series.map((s, i) => <Bar key={s.key} dataKey={s.key} fill={color(s, i)} lineCap={4} animate={!calm()} />)}
          {axes && (horizontal ? <BarYAxis /> : <BarXAxis tickerHalfWidth={0} maxLabels={labels} />)}
          {axes && !horizontal && <YAxis formatValue={side} />}
          {tip}
        </BarChart>
      ) : (
        <AreaChart data={rows} xDataKey="date" className={className} aspectRatio={aspectRatio} margin={margin} animationDuration={calm() ? 0 : 700}>
          <Grid horizontal vertical={false} />
          {series.map((s, i) => <Area key={s.key} dataKey={s.key} fill={color(s, i)} stroke={color(s, i)} strokeWidth={2.5} fillOpacity={kind === 'line' ? 0 : 0.28} gradientToOpacity={kind === 'line' ? 0 : 0.02} curve={curveMonotoneX} animate={!calm()} />)}
          {axes && <XAxis tickerHalfWidth={0} numTicks={Math.min(labels, rows.length)} />}
          {axes && <YAxis formatValue={side} />}
          {tip}
        </AreaChart>
      )}
    </>
  )
}

/** A trend with no axis, for a list row or under a number. */
export function SparkChart({ values }: { values: number[] }) {
  return (
    <BarChart data={values.map((v, i) => ({ i: String(i), v }))} xDataKey="i" aspectRatio="auto" className="db-spark-plot" margin={{ top: 0, right: 0, bottom: 0, left: 0 }} animationDuration={0}>
      <Bar dataKey="v" fill={COLOR} lineCap={2} minBarHeight={2} animate={false} />
    </BarChart>
  )
}
