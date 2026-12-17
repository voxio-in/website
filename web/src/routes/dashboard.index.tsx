// Home answers three questions in order: what happened since I last looked, what needs me, and
// how it is going. One gold button: the next thing worth doing.

import { Link, createFileRoute, getRouteApi } from '@tanstack/react-router'
import { MicIcon, PlayIcon, PlusIcon } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import Vavo from '#/components/Vavo'
import { AgentPic } from '#/components/dashboard/AgentPic'
import { DayBars } from '#/components/dashboard/Bars'
import { ConversationDialog } from '#/components/dashboard/Conversation'
import { ConvoRow, type Convo } from '#/components/dashboard/ConversationList'
import { EmptyState, Notice, byRange, inRange, totals, type Range } from '#/components/dashboard/ui'
import { fmtLength, unwire } from '#/lib/dashboard/client'
import { statusOf } from '#/lib/dashboard/flowStatus'
import { getOverview, type OverviewFlow } from '#/server/dashboard/api'

export const Route = createFileRoute('/dashboard/')({
  staleTime: 30_000,
  pendingMs: 800,
  loader: async () => unwire<OverviewFlow[]>(await getOverview()),
  component: Home,
})

const DAY = 86_400_000
const plural = (n: number, one: string) => `${n.toLocaleString()} ${one}${n === 1 ? '' : 's'}`

function Home() {
  const me = getRouteApi('/dashboard').useLoaderData()
  const res = Route.useLoaderData()
  const flows = res.ok ? res.data : []
  const [range, setRange] = useState<Range>({ preset: 30 })
  const [open, setOpen] = useState<Convo | null>(null)

  const agents = useMemo(() => flows.filter((f) => !f.deleted).map((f) => ({ f, status: statusOf({ ...f, sessions: f.sessions.length }) })), [flows])
  const all = useMemo<Convo[]>(() => flows.flatMap(({ sessions, ...agent }) => sessions.map((s) => ({ s, agent })))
    .sort((a, b) => b.s.startTime.localeCompare(a.s.startTime)), [flows])
  const buckets = useMemo(() => byRange(all.map((c) => c.s), range), [all, range])

  return (
    <div className="db-page db-home">
      {!res.ok && <Notice kind="err">{res.reason}</Notice>}
      {res.ok && (
        <section className="db-bento" aria-label="Today">
          <Hello name={me.name} all={all} used={agents.filter((a) => a.status.id === 'live').length} total={agents.length} />
          <Next agents={agents} onOpen={setOpen} />
          {all.length > 0 && <Month all={all} />}
        </section>
      )}

      {!res.ok ? null : !all.length ? (
        <EmptyState title="No conversations yet" text={agents.length ? 'Talk to an agent and it shows up here, word for word.' : 'Once you have an agent, everything it hears and says shows up here.'} />
      ) : (
        <>
          <section>
            <header className="db-sechead">
              <h2 className="db-h2">Latest conversations</h2>
              <Link to="/dashboard/conversations" className="db-btn">See all {all.length.toLocaleString()}</Link>
            </header>
            <ul className="db-rows">
              {all.slice(0, 5).map((c) => <ConvoRow key={c.s.sessionId} c={c} withAgent onOpen={() => setOpen(c)} />)}
            </ul>
          </section>
          <div className="db-two">
            <DayBars data={buckets} range={range} onRange={setRange} earliest={all[all.length - 1]!.s.startTime} />
            <Waiting agents={agents} onOpen={setOpen} />
          </div>
        </>
      )}
      {open && <ConversationDialog c={open} onClose={() => setOpen(null)} />}
    </div>
  )
}

/** The greeting and what happened since yesterday, over a picture. */
function Hello({ name, all, used, total }: { name?: string; all: Convo[]; used: number; total: number }) {
  // The person's own clock is known only in the browser, so the server leaves the hour out.
  const [hour, setHour] = useState<number | null>(null)
  useEffect(() => setHour(new Date().getHours()), [])
  const first = name?.trim().split(/\s+/)[0] ?? ''
  const hello = hour == null ? 'Hello' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const n = all.filter((c) => Date.now() - Date.parse(c.s.startTime) < DAY).length
  return (
    <header className="db-hello">
      <img src="/assets/nature/seasunset-1920.webp" srcSet="/assets/nature/seasunset-960.webp 960w, /assets/nature/seasunset-1920.webp 1920w" sizes="(max-width: 900px) 100vw, 60vw" alt="" />
      <h1>{hello}{first && <>,<br />{first}</>}</h1>
      <p>
        {!total ? 'Make an agent, talk to it, then give it a phone number or put it on your website.'
          : <>{n ? `Your agents had ${plural(n, 'conversation')} in the last 24 hours.` : 'No conversations in the last 24 hours.'}{' '}
            {total > 1 && `${used} of your ${total} agents ${used === 1 ? 'was' : 'were'} used this week.`}</>}
      </p>
    </header>
  )
}

type Agent = { f: OverviewFlow; status: ReturnType<typeof statusOf> }
const LATER_KEY = 'vx-home-later'
const lastOf = (f: OverviewFlow): Convo | undefined => {
  const { sessions, ...agent } = f
  const s = sessions.reduce<(typeof sessions)[number] | undefined>((m, x) => (!m || x.startTime > m.startTime ? x : m), undefined)
  return s && { s, agent }
}

/** One suggestion with its reason. Later hides it for a day and offers the next one. */
function Next({ agents, onOpen }: { agents: Agent[]; onOpen: (c: Convo) => void }) {
  const [later, setLater] = useState<Record<string, number>>({})
  useEffect(() => { try { setLater(JSON.parse(localStorage.getItem(LATER_KEY) ?? '{}')) } catch { /* private window */ } }, [])
  const put = (key: string) => {
    const next = { ...Object.fromEntries(Object.entries(later).filter(([, t]) => Date.now() - t < DAY)), [key]: Date.now() }
    setLater(next)
    try { localStorage.setItem(LATER_KEY, JSON.stringify(next)) } catch { /* private window: kept for this visit */ }
  }
  const waiting = (id: string) => agents.find((a) => a.status.id === id && !(Date.now() - (later[a.f.key] ?? 0) < DAY))
  const fresh = waiting('new')
  const quiet = fresh ? undefined : waiting('quiet')
  const it = fresh ?? quiet
  const last = quiet && lastOf(quiet.f)
  return (
    <section className="db-next" aria-label="Next">
      <Vavo size={92} restX={-0.6} restY={0.5} />
      {!agents.length ? (
        <>
          <div><h2>Make your first agent</h2><p>Start from an example, talk to it, and change what it says.</p></div>
          <div className="db-btngroup"><Link to="/dashboard/flows" search={{ new: 1 }} className="db-gbtn is-lead"><PlusIcon size={20} />New agent</Link></div>
        </>
      ) : it ? (
        <>
          <div>
            <h2>{fresh ? `${it.f.name} is ready to try` : `${it.f.name} has gone quiet`}</h2>
            <p>{fresh ? 'Nobody has talked to it yet. Hear it yourself before a customer does.' : `${it.status.why}. The last conversation may show why.`}</p>
          </div>
          <div className="db-btngroup">
            <button type="button" className="db-gbtn" onClick={() => put(it.f.key)}>Later</button>
            {last ? <button type="button" className="db-gbtn is-lead" onClick={() => onOpen(last)}><PlayIcon size={20} />See the last one</button>
              : <Link to="/dashboard/flows/$flowId/test" params={{ flowId: it.f.key }} className="db-gbtn is-lead"><MicIcon size={20} />Talk to it</Link>}
          </div>
        </>
      ) : (
        <>
          <div><h2>Read what people asked</h2><p>The questions your agents hear most are the best place to improve what they say.</p></div>
          <div className="db-btngroup"><Link to="/dashboard/conversations" className="db-gbtn is-lead">Open conversations</Link></div>
        </>
      )}
    </section>
  )
}

/** The last 30 days in four numbers, each against the 30 days before. */
function Month({ all }: { all: Convo[] }) {
  const now = all.filter((c) => inRange({ preset: 30 }, c.s.startTime))
  const before = all.filter((c) => { const d = Date.now() - Date.parse(c.s.startTime); return d >= 30 * DAY && d < 60 * DAY })
  const t = totals(now.map((c) => c.s)), b = totals(before.map((c) => c.s))
  const more = t.sessions - b.sessions
  const per = new Map<string, { name: string; n: number }>()
  for (const c of now) { const x = per.get(c.agent.key) ?? { name: c.agent.name, n: 0 }; x.n++; per.set(c.agent.key, x) }
  const busiest = [...per.values()].sort((x, y) => y.n - x.n)[0]
  return (
    <dl className="db-nums">
      <div><dt>Conversations in 30 days</dt><dd>{t.sessions.toLocaleString()}</dd><dd>{!b.sessions ? 'None in the 30 days before' : more === 0 ? 'Same as the 30 days before' : `${Math.abs(more).toLocaleString()} ${more > 0 ? 'more' : 'fewer'} than the 30 days before`}</dd></div>
      <div><dt>Minutes</dt><dd>{t.minutes.toLocaleString()}</dd><dd>About {Math.round(t.minutes / 30).toLocaleString()} a day</dd></div>
      <div><dt>Average length</dt><dd>{t.avg ? fmtLength(t.avg) : 'None'}</dd><dd>{b.avg ? `${fmtLength(b.avg)} the 30 days before` : 'Minutes and seconds'}</dd></div>
      <div className="is-words"><dt>Busiest agent</dt><dd>{busiest?.name ?? 'None yet'}</dd><dd>{busiest ? plural(busiest.n, 'conversation') : 'No conversations in 30 days'}</dd></div>
    </dl>
  )
}

/** Agents that wait for the person, each with the step that moves it on. */
function Waiting({ agents, onOpen }: { agents: Agent[]; onOpen: (c: Convo) => void }) {
  const list = agents.filter((a) => a.status.id !== 'live')
  return (
    <section className="db-waiting" aria-labelledby="waiting">
      <h2 className="db-h2" id="waiting">Needs you</h2>
      {!list.length ? <p className="db-waiting-none">Nothing right now. Every agent was used this week.</p> : (
        <ul>
          {list.slice(0, 4).map(({ f, status }) => {
            const last = status.id === 'quiet' ? lastOf(f) : undefined
            return (
              <li key={f.key}>
                <AgentPic id={f.key} face={f.face} size={52} />
                <span><Link to="/dashboard/flows/$flowId" params={{ flowId: f.key }}>{f.name}</Link><small>{status.why}</small></span>
                {last ? <button type="button" className="db-btn" onClick={() => onOpen(last)}>See the last one</button>
                  : <Link to="/dashboard/flows/$flowId/test" params={{ flowId: f.key }} className="db-btn">Talk to it</Link>}
              </li>
            )
          })}
          {list.length > 4 && <li><Link to="/dashboard/flows" className="db-textlink">See all {list.length}</Link></li>}
        </ul>
      )}
    </section>
  )
}
