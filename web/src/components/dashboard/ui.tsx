// Shared dashboard building blocks.

import { calm } from '#/lib/motion'
import { BorderBeam } from 'border-beam'
import { motion, useReducedMotion } from 'motion/react'
import { useId, createContext, useContext, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { fmtDay, num } from '#/lib/dashboard/format'
import { useRouterState } from '@tanstack/react-router'
import { Scene } from '#/components/vavo/Scene'
import { placeOf, type Place } from '#/lib/vavo/place'

import type { FlowDoc, Point } from '#/lib/dashboard/types'
import { toast } from '#/components/ui/halo-toast'
import Icon from './Icon'

// ------------------------------------------------------------ theme · AI glow · loading

export const ThemeCtx = createContext<'dark' | 'light'>('light')

/** The animated beam around anything the AI reads: prompts, instructions, knowledge text. */
export function AiGlow({ children, active = true, size = 'md' }: { children: React.ReactNode; active?: boolean; size?: 'md' | 'sm' | 'line' }) {
  const theme = useContext(ThemeCtx)
  return (
    <BorderBeam className="db-aiglow" size={size} colorVariant="colorful" strength={theme === 'light' ? 0.55 : 0.7} theme={theme} active={active}>
      {children}
    </BorderBeam>
  )
}

/** The loading state everywhere in the dashboard. */
/** VAvo plays a scene that fits the page; inline, only his face moves, as in a button. */
export function Loading({ label = 'Loading', inline = false, place }: { label?: string; inline?: boolean; place?: Place }) {
  const path = useRouterState({ select: (s) => s.location.pathname })
  if (inline) return <span className="db-loading is-inline" role="status"><BusyFace />{label}</span>
  return (
    <div className="db-loading" role="status" aria-label={label}>
      <Scene className="db-vavo" place={place ?? placeOf(path)} label={label} />
      <span>{label}</span>
    </div>
  )
}

/** His face, working, at text size: inside a button while it waits. */
export function BusyFace({ big = false }: { big?: boolean }) {
  return <Scene className={big ? 'db-vavo-face is-big' : 'db-vavo-face'} face place="button" delay={0} label="Working" />
}

// ------------------------------------------------------------ flow context

export type FlowCtx = {
  flow: FlowDoc
  /** Saves a partial flow; resolves to a note or throws with the reason. */
  save: (patch: Partial<FlowDoc>) => Promise<string | undefined>
  reload: () => Promise<void>
}
export const FlowContext = createContext<FlowCtx | null>(null)
export function useFlow(): FlowCtx {
  const c = useContext(FlowContext)
  if (!c) throw new Error('useFlow outside a flow')
  return c
}

/** Local draft of some flow fields, with dirty tracking and a save action. */
export function useDraft<K extends keyof FlowDoc>(keys: K[]) {
  const { flow, save } = useFlow()
  const pick = () => Object.fromEntries(keys.map((k) => [k, structuredClone(flow[k] ?? null)])) as Pick<FlowDoc, K>
  const [draft, setDraft] = useState(pick)
  const [status, setStatus] = useState<{ kind: 'idle' | 'saving' | 'ok' | 'err'; text?: string }>({ kind: 'idle' })
  const baseline = useMemo(() => JSON.stringify(pick()), [flow])
  const dirty = JSON.stringify(draft) !== baseline
  const set = <T extends K>(k: T, v: FlowDoc[T]) => setDraft((d) => ({ ...d, [k]: v }))
  const commit = async () => {
    setStatus({ kind: 'saving' })
    try {
      // Only what changed, so untouched fields never get written (or flagged mock).
      const base = JSON.parse(baseline) as Record<string, unknown>
      const changed = Object.fromEntries(
        Object.entries(draft).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(base[k])),
      ) as Partial<FlowDoc>
      const note = await save(changed)
      setStatus({ kind: 'ok', text: note ?? 'Saved' })
    } catch (e) {
      setStatus({ kind: 'err', text: (e as Error).message })
    }
  }
  const reset = () => setDraft(pick())
  return { draft, set, setDraft, dirty, commit, reset, status }
}

/** Appears when something changed and stays in reach: what changed, undo, save. Gone once it is saved. */
export function SaveBar({ dirty, status, onSave, onReset, what = 'You have changes to save', extra }: {
  dirty: boolean
  status: { kind: string; text?: string }
  onSave: () => void
  onReset: () => void
  /** What changed, e.g. "You changed the voice". */
  what?: string
  /** A step worth doing before saving, e.g. hearing the voice. */
  extra?: React.ReactNode
}) {
  // The result of a save is announced as a toast; a failure keeps the bar, so nothing typed is lost.
  useEffect(() => {
    if (status.kind === 'ok') toast.success(status.text && status.text !== 'Saved' ? 'Saved' : 'Changes saved', status.text && status.text !== 'Saved' ? status.text : undefined)
    if (status.kind === 'err') toast.error('Couldn’t save', status.text)
  }, [status])
  const saving = status.kind === 'saving'
  if (!dirty && !saving) return null
  return (
    <div className="db-savebar" role="region" aria-label="Save changes">
      <span className="db-savemsg" role="status">{what}</span>
      <span className="db-btngroup" role="group">
        <button type="button" className="db-gbtn" onClick={onReset} disabled={saving}>Undo</button>
        {extra}
        <button type="button" className="db-gbtn is-lead" onClick={onSave} disabled={saving} aria-busy={saving}>
          {saving && <span className="db-spin" aria-hidden />}{saving ? 'Saving…' : 'Save'}
        </button>
      </span>
    </div>
  )
}

// ------------------------------------------------------------ layout bits

export function Page({ title, actions, children, sub }: { title: string; sub?: React.ReactNode; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="db-page">
      <div className="db-pagehead">
        <div>
          <h1 className="db-h1">{title}</h1>
          {sub && <p className="db-sub">{sub}</p>}
        </div>
        {actions && <div className="db-actions">{actions}</div>}
      </div>
      {children}
    </div>
  )
}

export function Card({ title, mock, children, actions, help }: { title?: React.ReactNode; mock?: boolean | string; help?: React.ReactNode; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="db-card">
      {(title || actions) && (
        <div className="db-card-head">
          <h2 className="db-h2">{title}{mock && <Mock why={typeof mock === 'string' ? mock : undefined} />}</h2>
          {actions}
        </div>
      )}
      {help && <p className="db-help">{help}</p>}
      {children}
    </section>
  )
}

/** Marks data or controls the backend doesn't support yet. */
export function Mock(_: { why?: string }) {
  // The user knows which parts are demo data; keep the marker in code, show nothing.
  return null
}

/** True when a field on this flow comes from the mock store. */
export function isMock(flow: FlowDoc, key: string) {
  return flow.source === 'mock' || flow.mock.includes(key)
}

export function Field({ label, help, children, wide }: { label: React.ReactNode; help?: React.ReactNode; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`db-field${wide ? ' is-wide' : ''}`}>
      <span className="db-flabel">{label}</span>
      {children}
      {help && <span className="db-fhelp">{help}</span>}
    </label>
  )
}

export function Toggle({ on, onChange, label, name, disabled }: { on: boolean; onChange: (v: boolean) => void; label?: string; /** Read out when the words beside it are separate. */ name?: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={name} className={`db-toggle${on ? ' is-on' : ''}`} disabled={disabled} onClick={() => onChange(!on)}>
      <span className="db-knob" />
      {label && <span>{label}</span>}
    </button>
  )
}

/**
 * Makes a whole row act like its main link. Clicks on buttons, links or inputs
 * inside the row still do their own thing; Enter works from the keyboard.
 */
export function rowLink(go: () => void) {
  const inner = (t: EventTarget | null) => !!(t as HTMLElement | null)?.closest('a, button, input, select, textarea, label, [data-norow]')
  return {
    role: 'link' as const,
    tabIndex: 0,
    'data-row-link': '',
    onClick: (e: React.MouseEvent) => { if (!inner(e.target) || (e.target as HTMLElement) === e.currentTarget) go() },
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' && e.target === e.currentTarget) go() },
  }
}

/** A centred modal. Esc or a click on the backdrop closes it. */
const openDialogs: string[] = []

/** Eases a box from its old height to its new one when what is in it changes (a link appears, "Advanced" opens). */
function useSizeTween() {
  const [el, setEl] = useState<HTMLElement | null>(null)
  useEffect(() => {
    if (!el || calm()) return
    let last = 0
    let run: Animation | null = null
    const ro = new ResizeObserver(() => {
      // The easing itself resizes the box; those frames aren't new content.
      if (run) return
      const from = last
      last = el.offsetHeight
      if (!from || Math.abs(last - from) < 3) return
      run = el.animate([{ height: `${from}px` }, { height: `${last}px` }], { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
      run.onfinish = run.oncancel = () => { run = null; last = el.offsetHeight }
    })
    ro.observe(el)
    return () => { ro.disconnect(); run?.cancel() }
  }, [el])
  return setEl
}

export function Dialog({ title, sub, onClose, children, wide, big, actions, layoutId }: {
  title: string
  sub?: React.ReactNode
  onClose: () => void
  children: React.ReactNode
  wide?: boolean
  /** Nearly full screen, for work done inside the dialog (e.g. a test call). */
  big?: boolean
  /** Buttons beside the close button. */
  actions?: React.ReactNode
  /**
   * Morph from the button that opened it (after Cult UI's Expandable Screen):
   * give that button the same layoutId, and render this inside AnimatePresence.
   */
  layoutId?: string
}) {
  // One dialog can open another (share, from a conversation): Escape closes the one on top.
  const me = useId()
  useEffect(() => {
    openDialogs.push(me)
    return () => { openDialogs.splice(openDialogs.lastIndexOf(me), 1) }
  }, [me])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && openDialogs[openDialogs.length - 1] === me && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, me])
  const reduce = useReducedMotion()
  const cls = `db-dialog${wide ? ' is-wide' : ''}${big ? ' is-big' : ''}`
  // Rendered into the dashboard root, not where it is written: a transformed or
  // container-query ancestor would give `position: fixed` its own box, and the
  // backdrop would stop short of the screen's edges (a hard line at the top).
  const [root, setRoot] = useState<HTMLElement | null>(null)
  useEffect(() => { setRoot(document.querySelector<HTMLElement>('.db') ?? document.body) }, [])
  const setBox = useSizeTween()
  if (!root) return null
  if (layoutId) {
    return createPortal(
      <motion.div className="db-dialog-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.25 }}>
        <motion.div className={`${cls} is-morph`} role="dialog" aria-modal="true" aria-label={title}
          layoutId={reduce ? undefined : layoutId} style={{ borderRadius: 24 }} transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}>
          <motion.div className="db-dialog-morph" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ delay: reduce ? 0 : 0.12, duration: reduce ? 0 : 0.25 }}>
            <DialogHead title={title} sub={sub} actions={actions} onClose={onClose} />
            {children}
          </motion.div>
        </motion.div>
      </motion.div>,
      root,
    )
  }
  return createPortal(
    <div className="db-dialog-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={setBox} className={cls} role="dialog" aria-modal="true" aria-label={title}>
        <DialogHead title={title} sub={sub} actions={actions} onClose={onClose} />
        {children}
      </div>
    </div>,
    root,
  )
}

/** The decision at the bottom of a dialog: the way out, then the answer, joined. `aside` is a third button before them. */
export function DialogActions({ cancel = 'Cancel', onCancel, action, onAction, busy, disabled, danger, aside }: {
  cancel?: string; onCancel: () => void
  action: React.ReactNode; onAction: () => void
  busy?: boolean; disabled?: boolean; danger?: boolean; aside?: React.ReactNode
}) {
  return (
    <div className="db-btngroup db-dialog-foot" role="group">
      {aside}
      <button type="button" className="db-gbtn" disabled={busy} onClick={onCancel}>{cancel}</button>
      <button type="button" className={`db-gbtn ${danger ? 'is-danger' : 'is-lead'}`} disabled={busy || disabled} aria-busy={busy} onClick={onAction}>{action}</button>
    </div>
  )
}

function DialogHead({ title, sub, actions, onClose }: { title: string; sub?: React.ReactNode; actions?: React.ReactNode; onClose: () => void }) {
  return (
    <div className="db-dialog-head">
      <div>
        <h2 className="db-h2">{title}</h2>
        {sub && <p className="db-dialog-sub">{sub}</p>}
      </div>
      <span className="db-dialog-actions">
        {actions}
        <button className="db-iconbtn" onClick={onClose} aria-label="Close">
          <Icon name="close" size={20} />
        </button>
      </span>
    </div>
  )
}

/** Nothing here yet, or nothing found: why, and the way on. */
export function EmptyState({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="db-emptystate">
      <Scene className="db-empty-vavo" place="empty" once still delay={0} label="" />
      <b>{title}</b>
      <span>{text}</span>
      {children}
    </div>
  )
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="db-empty"><p>{children}</p></div>
}

export function Notice({ kind = 'info', children }: { kind?: 'info' | 'ok' | 'err'; children: React.ReactNode }) {
  return <div className={`db-notice is-${kind}`}>{children}</div>
}

// ------------------------------------------------------------ usage + charts

export type DayBucket = { day: string; sessions: number; minutes: number }

/**
 * A date range: one of the presets (last 7, 30 or 90 days) or a custom start and
 * end, each `YYYY-MM-DD` (the whole day) or `YYYY-MM-DDTHH:mm` (from/until that time).
 */
export type Range = { preset: 7 | 30 | 90 } | { from: string; to: string }

const dayStr = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** The first and last day of a range, local time, as midnight dates. */
export function rangeDays(r: Range): { from: Date; to: Date } {
  if ('preset' in r) {
    const to = new Date(); to.setHours(0, 0, 0, 0)
    return { from: new Date(to.getTime() - (r.preset - 1) * 864e5), to }
  }
  const a = new Date(`${r.from.slice(0, 10)}T00:00:00`), b = new Date(`${r.to.slice(0, 10)}T00:00:00`)
  return a <= b ? { from: a, to: b } : { from: b, to: a }
}

/** The exact window a range covers, in ms: [start, end). A day without a time is the whole day. */
export function rangeSpan(r: Range): { start: number; end: number } {
  if ('preset' in r) {
    const { from, to } = rangeDays(r)
    return { start: from.getTime(), end: to.getTime() + 864e5 }
  }
  const start = (s: string) => new Date(s.length > 10 ? `${s}:00` : `${s}T00:00:00`).getTime()
  const end = (s: string) => (s.length > 10 ? new Date(`${s}:00`).getTime() + 6e4 : new Date(`${s}T00:00:00`).getTime() + 864e5)
  const [a, b] = r.from <= r.to ? [r.from, r.to] : [r.to, r.from]
  return { start: start(a), end: end(b) }
}

/** Whether a session started inside the range. */
export function inRange(r: Range, iso: string): boolean {
  const { start, end } = rangeSpan(r)
  const t = Date.parse(iso)
  return t >= start && t < end
}

/** One bucket per day of the range, oldest first. */
export function byRange(sessions: Point[], r: Range): DayBucket[] {
  const { from, to } = rangeDays(r)
  const out: DayBucket[] = []
  const idx = new Map<string, DayBucket>()
  for (let d = new Date(from); d <= to; d = new Date(d.getTime() + 864e5)) {
    const b = { day: dayStr(d), sessions: 0, minutes: 0 }
    out.push(b); idx.set(b.day, b)
  }
  for (const s of sessions) {
    const b = idx.get(dayStr(new Date(s.startTime)))
    if (!b || !inRange(r, s.startTime)) continue
    b.sessions++
    b.minutes += s.minutes
  }
  return out
}

/** Counts of these sessions. The average is over the ones with a talking time; a chat has none. */
export function totals(sessions: Point[]) {
  const timed = sessions.filter((s) => s.totalConnectedTime > 0)
  return {
    sessions: sessions.length,
    minutes: sessions.reduce((a, s) => a + s.minutes, 0),
    avg: timed.length ? timed.reduce((a, s) => a + s.totalConnectedTime, 0) / timed.length : 0,
  }
}


/** Table view of the same buckets, for screen readers and exact numbers. */
export function DayTable({ data }: { data: DayBucket[] }) {
  return (
    <details className="db-details">
      <summary>Show as table</summary>
      <table className="db-table">
        <thead><tr><th>Day</th><th>Conversations</th><th>Minutes</th></tr></thead>
        <tbody>
          {data.filter((d) => d.sessions).reverse().map((d) => (
            <tr key={d.day}><td>{fmtDay(`${d.day}T00:00:00`)}</td><td>{num(d.sessions)}</td><td>{num(Math.round(d.minutes))}</td></tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}
