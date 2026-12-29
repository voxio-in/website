// One VAD widget: asks the server for its numbers and draws them. Widgets
// adapt to their size (docs §10.8): a KPI gains its sparkline when tall
// enough, charts thin their labels and drop the legend when narrow, tables
// show more rows when taller.

import { useEffect, useRef, useState } from 'react'
import { fmtDate, fmtDay, fmtMonth, num } from '#/lib/dashboard/format'
import { useNavigate } from '@tanstack/react-router'
import Icon from '#/components/dashboard/Icon'

import { SeriesChart, SparkChart } from '#/components/dashboard/kit/DashCharts'
import { Markdown } from '#/components/assistant/Markdown'
import { fieldLabel, type Format, type Range, type Where, type Widget as W, type WidgetResult } from '#/lib/vad/spec'

export function fmt(v: number | null | undefined, f: Format = 'number') {
  if (v === null || v === undefined || Number.isNaN(v)) return '—'
  if (f === 'percent') return `${(v * 100).toFixed(v < 0.1 ? 1 : 0)}%`
  if (f === 'duration') { const s = Math.round(v); return s >= 60 ? `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s` : `${s}s` }
  return Math.abs(v) >= 1000 ? num(Math.round(v)) : String(Math.round(v * 10) / 10)
}

/** Fetches a widget's numbers; refetches when the range or filters change, and every 60 s. */
function useWidget(dashboard: string, id: string, range: Range, filters: Where, version: number, view?: string) {
  const [data, setData] = useState<WidgetResult | null>(null)
  const [err, setErr] = useState<string | null>(null)
  useEffect(() => {
    let gone = false
    const get = () => fetch('/api/vad', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ widget: { ...(view ? { view } : { dashboard }), id, range, filters, tz: Intl.DateTimeFormat().resolvedOptions().timeZone } }) })
      .then((r) => r.json()).then((r) => { if (!gone) { if (r.ok) { setData(r.data); setErr(null) } else setErr(r.reason) } })
      .catch(() => !gone && setErr('Couldn’t load.'))
    void get()
    const t = setInterval(() => document.visibilityState === 'visible' && void get(), 60_000)
    return () => { gone = true; clearInterval(t) }
  }, [dashboard, view, id, range, JSON.stringify(filters), version])
  return { data, err }
}

/** The widget's own size, so it can adapt. */
function useSize() {
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return { ref, ...size }
}

export function Widget({ dashboard, widget, range, filters, version, editing, onRemove, view }: {
  dashboard: string; widget: W; range: Range; filters: Where; version: number; editing: boolean; onRemove?: () => void
  /** A shared page's slug: numbers come through the viewer's access, not the owner's login. */
  view?: string
}) {
  const { data, err } = useWidget(dashboard, widget.id, range, filters, version, view)
  const box = useSize()
  return (
    <div className={`vad-w is-${widget.type}${editing ? ' is-editing' : ''}`}>
      {(widget.title || editing) && (
        <header className="vad-w-head">
          {editing && <span className="vad-grip" title="Drag to move" aria-label="Drag to move">⋮⋮</span>}
          <span className="vad-w-titles">
            {widget.title && <b>{widget.title}</b>}
            {'subtitle' in widget && widget.subtitle && <small>{widget.subtitle}</small>}
          </span>
          {editing && onRemove && <button type="button" className="db-iconbtn vad-w-x" onClick={onRemove} aria-label="Remove widget" title="Remove"><Icon name="trash" size={17} /></button>}
        </header>
      )}
      <div className="vad-w-body" ref={box.ref}>
        {widget.type === 'text' ? <Markdown text={widget.body} />
          : err ? <p className="vad-w-note">{err}</p>
          : !data ? <div className="vad-w-skel" />
          : data.kind === 'waiting' ? <p className="vad-w-note">Waiting for agent data: {data.fields.map(fieldLabel).join(', ')}. These come from the workflow once the agent’s state is saved per call.</p>
          : data.kind === 'kpi' && widget.type === 'kpi' ? <Kpi w={widget} d={data} h={box.h} width={box.w} />
          : data.kind === 'series' && widget.type === 'chart' ? <Chart w={widget} d={data} width={box.w} height={box.h} />
          : data.kind === 'rows' ? <Table d={data} height={box.h} width={box.w} />
          : null}
      </div>
    </div>
  )
}

function Kpi({ w, d, h, width }: { w: Extract<W, { type: 'kpi' }>; d: Extract<WidgetResult, { kind: 'kpi' }>; h: number; width: number }) {
  const change = d.value !== null && d.previous ? (d.value - d.previous) / Math.abs(d.previous) : null
  const good = change === null ? null : (w.goodWhen === 'down' ? change < 0 : change > 0)
  const spark = d.spark && h > 70 ? d.spark : null
  return (
    <div className="vad-kpi">
      <span className="vad-kpi-value" style={{ fontSize: Math.max(24, Math.min(44, width / 6)) }}>{fmt(d.value, w.format)}</span>
      {change !== null && Number.isFinite(change) && (
        <span className={`vad-kpi-change ${good ? 'is-good' : 'is-bad'}`}>{change >= 0 ? '▲' : '▼'} {Math.abs(change * 100).toFixed(1)}% <em>vs previous</em></span>
      )}
      {w.goal !== undefined && d.value !== null && h > 90 && (
        <span className="vad-kpi-goal"><i style={{ width: `${Math.min(100, (d.value / w.goal) * 100)}%` }} /><em>Goal {fmt(w.goal, w.format)}</em></span>
      )}
      {spark && spark.length > 1 && <span className="vad-spark" aria-hidden><SparkChart values={spark} /></span>}
    </div>
  )
}

/** "2026-12-04" as "4 Dec", "2026-12" as "Dec 2026". */
const dayLabel = (l: string) => {
  const month = l.length === 7, t = new Date(month ? `${l}-01` : l)
  return Number.isNaN(t.getTime()) ? l : month ? fmtMonth(t) : fmtDay(t)
}

function Chart({ w, d, width, height }: { w: Extract<W, { type: 'chart' }>; d: Extract<WidgetResult, { kind: 'series' }>; width: number; height: number }) {
  const rows = d.labels.map((l, i) => ({ label: d.time ? dayLabel(l) : l, ...(d.time ? { date: new Date(l.length === 7 ? `${l}-01` : l) } : {}), ...Object.fromEntries(d.series.map((s) => [s.key, s.values[i]])) }))
  if (!rows.length) return <p className="vad-w-note">No sessions in this range.</p>
  const time = w.chart !== 'bar' && d.time
  return (
    <div className="vad-chart">
      <SeriesChart className="vad-plot" kind={time ? (w.chart === 'line' ? 'line' : 'area') : 'bar'} rows={rows}
        series={d.series.map((s) => ({ key: s.key, label: s.key === 'value' ? w.title ?? 'Value' : s.key }))}
        format={(v) => fmt(v, w.format)} stacked={!!w.stacked && !time} horizontal={!!w.horizontal && !time}
        legend={d.series.length > 1 && width >= 360} axes={height > 160 && width >= 240} labels={Math.max(3, Math.floor(width / 90))} />
    </div>
  )
}

function Table({ d, height, width }: { d: Extract<WidgetResult, { kind: 'rows' }>; height: number; width: number }) {
  const navigate = useNavigate()
  // A row opens that call on its flow's page (the same resolver Ask VAvo's links use).
  const openSession = async (id: string) => {
    const r = await fetch(`/api/assistant?open=${encodeURIComponent(`vx:session/${id}`)}`).then((x) => x.json()).catch(() => null) as { ok: boolean; data?: { path: string } } | null
    if (r?.ok && r.data) void navigate({ href: r.data.path })
  }
  // Narrow: keep the first columns (the order in the spec is their priority).
  const cols = d.columns.slice(0, Math.max(2, Math.floor(width / 120)))
  const cell = (c: string, v: unknown) => (v === null || v === undefined ? '—' : c === 'startTime' ? fmtDate(String(v)) : c === 'duration' ? fmt(Number(v), 'duration') : typeof v === 'boolean' ? (v ? 'Yes' : 'No') : String(v))
  if (!d.rows.length) return <p className="vad-w-note">No sessions match.</p>
  return (
    <div className="vad-table" style={{ maxHeight: Math.max(80, height) }}>
      <table>
        <thead><tr>{cols.map((c) => <th key={c}>{fieldLabel(c)}</th>)}</tr></thead>
        <tbody>
          {d.rows.map((r, i) => (
            <tr key={i} className={d.sessionIds ? 'is-link' : undefined}
              onClick={() => d.sessionIds && void openSession(d.sessionIds[i])}>
              {cols.map((c) => <td key={c}>{cell(c, r[c])}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
