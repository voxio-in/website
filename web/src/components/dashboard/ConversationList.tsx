// Lists of conversations. A row is who, what was said, where and when; the joined bar above
// finds one by its words. Shared by Home, an agent's Overview and the Conversations page.

import { PlayIcon } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'

import { channelOf, fmtLength, isEstimated, sessionMinutes } from '#/lib/dashboard/client'
import { ago } from '#/lib/dashboard/flowStatus'
import { firstWords, transcript } from '#/lib/dashboard/transcript'
import type { Session } from '#/lib/dashboard/types'
import { AgentPic } from './AgentPic'
import { CHANNEL, Marked, type ConvoAgent } from './Conversation'

export type { ConvoAgent }
import { TableFilter, TableSearch } from './TableCard'
import { inRange } from './ui'

export type Convo = { s: Session; agent: ConvoAgent }

/** Speaker tags are the recogniser's, not words anyone said. */
const TAGS = /<speaker_\d+>\s*/g

/** What was said in a conversation: its first words, or the line the search found. */
export function saidIn(s: Session, find?: string): string {
  const q = find?.trim().toLowerCase()
  if (q) {
    const hit = transcript(s).find((t) => !t.data && t.text.toLowerCase().includes(q))
    if (hit) {
      // Keep the found words in view of a one-line row.
      const at = hit.text.toLowerCase().indexOf(q)
      return (at > 28 ? `…${hit.text.slice(hit.text.lastIndexOf(' ', at - 12) + 1)}` : hit.text).replace(TAGS, '')
    }
  }
  return s.first ?? firstWords(s)
}

/** Minutes and seconds talked; a chat has no talk time, so its billed minutes. */
export function lengthOf(s: Session): string {
  if (s.totalConnectedTime > 0) return fmtLength(s.totalConnectedTime)
  const m = sessionMinutes(s)
  return m ? `${isEstimated(s) ? 'about ' : ''}${m} min` : ''
}

const CHANNELS = [{ value: 'all', label: 'Everywhere' }, ...(['phone', 'browser', 'avatar', 'chat'] as const).map((c) => ({ value: c, label: CHANNEL[c].title }))]
const PERIODS = [{ value: 'all', label: 'Any time' }, { value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }, { value: '90', label: 'Last 90 days' }]
// Most conversations record no ending, so that is its own answer, never counted as finished.
const ENDINGS = [{ value: 'all', label: 'Any ending' }, { value: 'completed', label: 'Finished' }, { value: 'other', label: 'Cut short' }, { value: 'unknown', label: 'Ending not recorded' }]
const endingOf = (s: Session) => (!s.status ? 'unknown' : s.status === 'completed' ? 'completed' : 'other')

/** Search and filters over conversations, and the joined bar that sets them. */
export function useFinder(all: Convo[], start: { q?: string; agent?: string } = {}) {
  const [q, setQ] = useState(start.q ?? '')
  const [agent, setAgent] = useState(start.agent ?? 'all')
  const [channel, setChannel] = useState('all')
  const [period, setPeriod] = useState('all')
  const [ending, setEnding] = useState('all')
  const agents = useMemo(() => [...new Map(all.map((c) => [c.agent.key, c.agent.name]))].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label)), [all])
  const found = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return all
      .filter(({ agent: a }) => agent === 'all' || a.key === agent)
      .filter(({ s }) => channel === 'all' || channelOf(s.type) === channel)
      .filter(({ s }) => period === 'all' || inRange({ preset: Number(period) as 7 | 30 | 90 }, s.startTime))
      .filter(({ s }) => ending === 'all' || endingOf(s) === ending)
      .filter(({ s, agent: a }) => !needle || `${a.name} ${s.from ?? ''} ${s.to ?? ''} ${transcript(s).map((t) => t.text).join(' ')}`.toLowerCase().includes(needle))
      .sort((a, b) => b.s.startTime.localeCompare(a.s.startTime))
  }, [all, q, agent, channel, period, ending])
  const narrowed = !!q.trim() || [agent, channel, period, ending].some((v) => v !== 'all')
  const clear = () => { setQ(''); setAgent('all'); setChannel('all'); setPeriod('all'); setEnding('all') }
  const bar = (
    <div className="db-finder" role="group" aria-label="Find a conversation">
      <TableSearch value={q} onChange={setQ} placeholder="Search what was said" count={narrowed ? `${found.length.toLocaleString()} of ${all.length.toLocaleString()}` : undefined} />
      {agents.length > 1 && <TableFilter label="Agent" value={agent} options={[{ value: 'all', label: 'All agents' }, ...agents]} onChange={setAgent} />}
      <TableFilter label="Where" value={channel} options={CHANNELS} onChange={setChannel} />
      <TableFilter label="When" value={period} options={PERIODS} onChange={setPeriod} />
      <TableFilter label="How it ended" value={ending} options={ENDINGS} onChange={setEnding} />
    </div>
  )
  return { q, found, bar, narrowed, clear }
}

/** One row. With `withAgent` it leads with the agent's picture and name. */
export function ConvoRow({ c, withAgent, find, onOpen }: { c: Convo; withAgent?: boolean; find?: string; onOpen: () => void }) {
  const { s, agent } = c
  const said = saidIn(s, find)
  return (
    <li>
      <button type="button" className={`db-convorow${withAgent ? ' has-agent' : ''}`} onClick={onOpen}>
        {withAgent && <AgentPic id={agent.key} face={agent.face} />}
        {withAgent && <b className="db-convorow-who">{agent.name}{agent.deleted && <small>Deleted</small>}</b>}
        <span className="db-convorow-said">{said ? <>“<Marked text={said} find={find} />”</> : <span className="db-muted">Nothing was said</span>}</span>
        <span className="db-convorow-where">{CHANNEL[channelOf(s.type)].short}</span>
        <time className="db-convorow-when" dateTime={s.startTime} title={new Date(s.startTime).toLocaleString()} suppressHydrationWarning>{ago(s.startTime)}</time>
        <span className="db-convorow-long">{lengthOf(s)}</span>
        <span className="db-convorow-go" aria-hidden><PlayIcon size={20} /></span>
      </button>
    </li>
  )
}

/** Rows with a button for the next ones. */
export function ConvoRows({ list, step = 10, children }: { list: Convo[]; step?: number; children: (c: Convo) => ReactNode }) {
  const [n, setN] = useState(step)
  const more = list.length - n
  return (
    <>
      <ul className="db-rows">{list.slice(0, n).map(children)}</ul>
      {more > 0 && <button type="button" className="db-btn db-rows-more" onClick={() => setN(n + step * 2)}>Show {Math.min(more, step * 2)} more</button>}
    </>
  )
}
