// A chart inside an Assistant answer, drawn with bklit (like every dashboard
// chart). The model writes a fenced block:
//
//   ```chart
//   { "type": "bar", "title": "Sessions per day", "unit": "sessions",
//     "data": [{ "label": "Oct 8", "sessions": 1 }, { "label": "Oct 9", "sessions": 22 }],
//     "series": [{ "key": "sessions", "label": "Sessions" }] }
//   ```
//
// type: "bar" (categories), "stacked" (bars split by series), "area" (labels
// must be ISO dates). Anything malformed shows as a short note, never a crash.

import { Component, type ReactNode } from 'react'

import { SeriesChart } from '#/components/dashboard/kit/DashCharts'
import { fmtDay, num } from '#/lib/dashboard/format'

type Spec = { type?: 'bar' | 'stacked' | 'area'; title?: string; unit?: string; data: Record<string, unknown>[]; series?: { key: string; label?: string }[] }

function parse(src: string): Spec | null {
  try {
    const s = JSON.parse(src) as Spec
    if (!Array.isArray(s.data) || !s.data.length) return null
    const keys = s.series?.length ? s.series : Object.keys(s.data[0]).filter((k) => k !== 'label' && typeof s.data[0][k] === 'number').map((key) => ({ key }))
    return { ...s, series: keys.slice(0, 6) }
  } catch { return null }
}

class Guard extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  render() { return this.state.bad ? <p className="as-chart-bad">Couldn’t draw this chart.</p> : this.props.children }
}

export function AnswerChart({ src }: { src: string }) {
  const spec = parse(src)
  if (!spec) return <p className="as-chart-bad">Couldn’t read this chart.</p>
  const series = spec.series!
  const fmt = (v: number) => `${num(v)}${spec.unit ? ` ${spec.unit}` : ''}`
  const area = spec.type === 'area' && spec.data.every((d) => !Number.isNaN(Date.parse(String(d.label))))
  const total = series.length === 1 ? spec.data.reduce((a, d) => a + Number(d[series[0].key] ?? 0), 0) : null

  return (
    <figure className="as-chart">
      {(spec.title || total !== null) && (
        <figcaption>
          {spec.title && <b>{spec.title}</b>}
          {total !== null && <span>{fmt(total)} total</span>}
        </figcaption>
      )}
      <Guard>
        <SeriesChart kind={area ? 'area' : 'bar'} aspectRatio="2.2 / 1" stacked={spec.type === 'stacked'} format={fmt} tick={num} labels={10}
          series={series.map((s) => ({ key: s.key, label: s.label ?? s.key }))}
          rows={spec.data.map((d) => (area ? { ...d, date: new Date(String(d.label)), label: fmtDay(new Date(String(d.label))) } : { ...d, label: String(d.label) }))} />
      </Guard>
    </figure>
  )
}
