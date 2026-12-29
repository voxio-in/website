// How the dashboard writes dates, times and numbers: "27 Dec, 8:00 pm", "27 Dec 2025", "12,000".
// One fixed format, so every page agrees and the server and the browser write the same words.
// A time of day depends on the reader's time zone, which only the browser knows: show those
// with <When> (components/dashboard/When.tsx).

const LOCALE = 'en-GB'
type When = string | number | Date
const on = (d: When, o: Intl.DateTimeFormatOptions) => new Date(d).toLocaleString(LOCALE, o)
/** The year only when it isn't this one. */
const yearOf = (d: When, timeZone?: string) => (on(d, { year: 'numeric', timeZone }) === on(Date.now(), { year: 'numeric', timeZone }) ? {} : { year: 'numeric' as const })

/** "27 Dec", or "27 Dec 2025" in another year. */
export const fmtDay = (d: When, timeZone?: string) => on(d, { day: 'numeric', month: 'short', timeZone, ...yearOf(d, timeZone) })
/** "27 Dec 2026": always with its year. */
export const fmtFullDay = (d: When) => on(d, { day: 'numeric', month: 'short', year: 'numeric' })
/** "Sunday 27 Dec". */
export const fmtWeekday = (d: When) => on(d, { weekday: 'long', day: 'numeric', month: 'short' })
/** "Dec 2026". */
export const fmtMonth = (d: When) => on(d, { month: 'short', year: 'numeric' })
/** "8:00 pm". */
export const fmtTime = (d: When, timeZone?: string) => on(d, { hour: 'numeric', minute: '2-digit', hour12: true, timeZone })
/** "27 Dec, 8:00 pm". */
export const fmtDate = (d?: When | null, timeZone?: string) => (d ? `${fmtDay(d, timeZone)}, ${fmtTime(d, timeZone)}` : '—')

/** 12000 → "12,000". */
export const num = (n: number) => n.toLocaleString(LOCALE)
/** "1 agent", "1,200 agents". */
export const plural = (n: number, one: string, many = `${one}s`) => `${num(n)} ${n === 1 ? one : many}`
export const fmtMin = (m: number) => `${num(m)} min`

export const fmtDur = (s: number) => {
  s = Math.round(s || 0)
  const m = Math.floor(s / 60)
  return m ? `${m}m ${String(s % 60).padStart(2, '0')}s` : `${s}s`
}

/** A talking time as a player shows it: 2:38. */
export const fmtLength = (seconds: number) => {
  const t = Math.round(seconds || 0)
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}

/** "3 hours ago", "12 days ago", then the date: when something was, at a glance. */
export function ago(iso: string) {
  const ms = Date.now() - Date.parse(iso)
  const rtf = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' })
  if (ms < 3_600_000) return rtf.format(-Math.max(1, Math.round(ms / 60_000)), 'minute')
  if (ms < 86_400_000) return rtf.format(-Math.round(ms / 3_600_000), 'hour')
  if (ms < 30 * 86_400_000) return rtf.format(-Math.round(ms / 86_400_000), 'day')
  return fmtFullDay(iso)
}

/** The first letter to stand in for a picture; whole characters, so an emoji stays an emoji. */
export const initial = (name?: string) => ([...(name ?? '').trim()][0] ?? '?').toUpperCase()
