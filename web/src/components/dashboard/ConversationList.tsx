// Lists of conversations. A row is who, what was said, where and when; the joined bar above
// finds one by its words. The server sends a page at a time and does the searching. Shared by
// Home, an agent's Overview and the Conversations page.

import { PlayIcon } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

import { channelOf, fmtLength, isEstimated, sessionMinutes, unwire, type Channel } from '#/lib/dashboard/client'
import { ago } from '#/lib/dashboard/flowStatus'
import type { SessionEnding, SessionRow } from '#/lib/dashboard/types'
import { findConversations, type Convo, type Find, type Found } from '#/server/dashboard/api'
import { AgentPic } from './AgentPic'
import { CHANNEL, Marked } from './Conversation'
import { TableFilter, TableSearch } from './TableCard'
import { Notice, rangeSpan } from './ui'

/** Minutes and seconds talked; a chat has no talk time, so its billed minutes. */
function lengthOf(s: SessionRow): string {
  if (s.totalConnectedTime > 0) return fmtLength(s.totalConnectedTime)
  const m = sessionMinutes(s)
  return m ? `${isEstimated(s) ? 'about ' : ''}${m} min` : ''
}

const CHANNELS = [{ value: 'all', label: 'Everywhere' }, ...(['phone', 'browser', 'avatar', 'chat'] as const).map((c) => ({ value: c, label: CHANNEL[c].title }))]
const PERIODS = [{ value: 'all', label: 'Any time' }, { value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }, { value: '90', label: 'Last 90 days' }]
// Most conversations record no ending, so that is its own answer, never counted as finished.
const ENDINGS = [{ value: 'all', label: 'Any ending' }, { value: 'completed', label: 'Finished' }, { value: 'other', label: 'Cut short' }, { value: 'unknown', label: 'Ending not recorded' }]
const ALL = { q: '', agent: 'all', channel: 'all', period: 'all', ending: 'all' }
type Filters = typeof ALL

/** Rows after the ones a page opens with. */
const MORE = 24
/** A pause in typing before the search runs. */
const TYPING_MS = 250

const keyOf = (f: Filters) => JSON.stringify({ ...f, q: f.q.trim().toLowerCase() })
const newestFirst = (a: Convo, b: Convo) => b.s.startTime.localeCompare(a.s.startTime) || (b.s.sessionId < a.s.sessionId ? -1 : 1)
/** Both lists as one, newer copies first: a refresh of the top must not drop the rows loaded below it. */
const merged = (fresh: Convo[], old: Convo[]) => {
  const has = new Set(fresh.map((c) => c.s.sessionId))
  return [...fresh, ...old.filter((c) => !has.has(c.s.sessionId))].sort(newestFirst)
}

async function find(q: Find): Promise<Found> {
  const r = unwire<Found>(await findConversations({ data: q }))
  if (!r.ok) throw new Error(r.reason)
  return r.data
}

/**
 * Search and filters over conversations, the joined bar that sets them, and the pages loaded so far.
 * `first` is the page's own first lot, already narrowed to `agent` when one is given; `flow` keeps it to one agent.
 */
export function useFinder(first: Found, { flow, agent = 'all' }: { flow?: string; agent?: string } = {}) {
  const [start] = useState<Filters>(() => ({ ...ALL, agent }))
  const [filters, setFilters] = useState(start)
  const startKey = keyOf(start)
  // `key` and `q` are what these rows were found with, which trails what is being typed.
  const [shown, setShown] = useState({ ...first, key: startKey, q: '' })
  const [err, setErr] = useState<string | null>(null)
  const [again, setAgain] = useState(0)
  const [adding, setAdding] = useState(false)
  const key = keyOf(filters)
  const wanted = useRef(key)
  wanted.current = key

  // The page loaded again: newer conversations go on top.
  const was = useRef(first)
  useEffect(() => {
    if (was.current === first) return
    was.current = first
    setShown((s) => (s.key === startKey ? { ...s, ...first, rows: merged(first.rows, s.rows), more: s.rows.length > first.rows.length ? s.more : first.more } : s))
  }, [first, startKey])

  const query = useCallback((f: Filters): Find => ({
    flow, q: f.q.trim() || undefined,
    agent: f.agent === 'all' ? undefined : f.agent,
    channel: f.channel === 'all' ? undefined : (f.channel as Channel),
    ending: f.ending === 'all' ? undefined : (f.ending as SessionEnding),
    from: f.period === 'all' ? undefined : new Date(rangeSpan({ preset: Number(f.period) as 7 | 30 | 90 }).start).toISOString(),
  }), [flow])

  const loading = shown.key !== key
  const typed = useRef('')
  useEffect(() => {
    setErr(null)
    if (!loading) return
    const t = setTimeout(() => {
      find({ ...query(filters), limit: MORE })
        .then((r) => { if (wanted.current === key) setShown({ ...r, key, q: filters.q.trim() }) })
        .catch((e) => { if (wanted.current === key) setErr((e as Error).message) })
    }, typed.current === filters.q ? 0 : TYPING_MS)
    typed.current = filters.q
    return () => clearTimeout(t)
    // `filters` is in `key`; `shown` changing must not ask again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, again, query])

  /** Loads the next rows and returns all of them. */
  const more = async (): Promise<Convo[]> => {
    const last = shown.rows[shown.rows.length - 1]
    if (!shown.more || !last || adding || loading) return shown.rows
    setAdding(true); setErr(null)
    try {
      const r = await find({ ...query(filters), limit: MORE, before: { startTime: last.s.startTime, sessionId: last.s.sessionId } })
      const rows = merged(shown.rows, r.rows)
      if (wanted.current === key) setShown((s) => ({ ...s, rows: merged(s.rows, r.rows), more: r.more }))
      return rows
    } catch (e) {
      setErr((e as Error).message)
      return shown.rows
    } finally { setAdding(false) }
  }

  const set = (k: keyof Filters) => (v: string) => setFilters((f) => ({ ...f, [k]: v }))
  const narrowed = key !== keyOf(ALL)
  const clear = () => setFilters(ALL)
  const agents = shown.agents.map((a) => ({ value: a.key, label: a.name }))
  const bar = (
    <>
      <div className="db-finder" role="group" aria-label="Find a conversation" aria-busy={loading}>
        <TableSearch value={filters.q} onChange={set('q')} placeholder="Search what was said" count={!narrowed ? undefined : loading ? 'Searching' : `${shown.found.toLocaleString()} of ${shown.total.toLocaleString()}`} />
        {agents.length > 1 && <TableFilter label="Agent" value={filters.agent} options={[{ value: 'all', label: 'All agents' }, ...agents]} onChange={set('agent')} />}
        <TableFilter label="Where" value={filters.channel} options={CHANNELS} onChange={set('channel')} />
        <TableFilter label="When" value={filters.period} options={PERIODS} onChange={set('period')} />
        <TableFilter label="How it ended" value={filters.ending} options={ENDINGS} onChange={set('ending')} />
      </div>
      {err && <Notice kind="err">Couldn’t load the conversations. {err} <button type="button" className="db-textlink" onClick={() => { if (loading) setAgain((n) => n + 1); else void more() }}>Try again</button></Notice>}
    </>
  )
  const left = shown.more ? Math.max(1, shown.found - shown.rows.length) : 0
  const moreButton = left > 0 && (
    <button type="button" className="db-btn db-rows-more" disabled={adding || loading} aria-busy={adding} onClick={() => void more()}>
      {adding ? 'Loading…' : `Show ${Math.min(left, MORE)} more`}
    </button>
  )
  return { q: shown.q, rows: shown.rows, hasMore: shown.more, more, moreButton, loading, bar, narrowed, clear }
}

/** The rows, and the button for the next ones. */
export function ConvoRows({ finder, children }: { finder: Pick<ReturnType<typeof useFinder>, 'rows' | 'moreButton' | 'loading'>; children: (c: Convo) => ReactNode }) {
  return (
    <>
      <ul className="db-rows" aria-busy={finder.loading}>{finder.rows.map(children)}</ul>
      {finder.moreButton}
    </>
  )
}

/** One conversation by its id, for a link to one further down than the list has loaded. */
export function useConvo(id: string | undefined, rows: Convo[]): { convo?: Convo; loading: boolean } {
  const here = rows.find((c) => c.s.sessionId === id)
  const [got, setGot] = useState<{ id: string; convo?: Convo } | null>(null)
  const missing = !!id && !here && got?.id !== id
  useEffect(() => {
    if (!missing) return
    let gone = false
    find({ id, limit: 1 }).then((r) => { if (!gone) setGot({ id, convo: r.rows[0] }) }, () => { if (!gone) setGot({ id }) })
    return () => { gone = true }
  }, [id, missing])
  return { convo: here ?? (got && got.id === id ? got.convo : undefined), loading: missing }
}

/** One row. With `withAgent` it leads with the agent's picture and name. */
export function ConvoRow({ c, withAgent, find, onOpen }: { c: Convo; withAgent?: boolean; find?: string; onOpen: () => void }) {
  const { s, agent } = c
  return (
    <li>
      <button type="button" className={`db-convorow${withAgent ? ' has-agent' : ''}`} onClick={onOpen}>
        {withAgent && <AgentPic id={agent.key} face={agent.face} />}
        {withAgent && <b className="db-convorow-who">{agent.name}{agent.deleted && <small>Deleted</small>}</b>}
        <span className="db-convorow-said">{s.said ? <>“<Marked text={s.said} find={find} />”</> : <span className="db-muted">Nothing was said</span>}</span>
        <span className="db-convorow-where">{CHANNEL[channelOf(s.type)].short}</span>
        <time className="db-convorow-when" dateTime={s.startTime} title={new Date(s.startTime).toLocaleString()} suppressHydrationWarning>{ago(s.startTime)}</time>
        <span className="db-convorow-long">{lengthOf(s)}</span>
        <span className="db-convorow-go" aria-hidden><PlayIcon size={20} /></span>
      </button>
    </li>
  )
}
