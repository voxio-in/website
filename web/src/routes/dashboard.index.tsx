// Home answers three questions in order: what happened since I last looked, what needs me, and
// how it is going. One gold button: the next thing worth doing.

import { num, plural, fmtLength } from '#/lib/dashboard/format'
import { Link, createFileRoute, getRouteApi, useHydrated } from '@tanstack/react-router'
import { MailIcon, MicIcon, PlayIcon, PlusIcon } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import { AgentPic } from '#/components/dashboard/AgentPic'
import { DaysCard } from '#/components/dashboard/Bars'
import { ConversationDialog, type ConvoAgent } from '#/components/dashboard/Conversation'
import { ConvoRow } from '#/components/dashboard/ConversationList'
import { VavoHome } from '#/components/vavo/VavoHome'
import { EmptyState, Notice, inRange, totals } from '#/components/dashboard/ui'
import { unwire } from '#/lib/dashboard/client'
import { statusOf } from '#/lib/dashboard/flowStatus'
import { unpackPoints } from '#/lib/dashboard/points'
import type { Point } from '#/lib/dashboard/types'
import { useNewMessages } from '#/lib/dashboard/newMessages'
import { known } from '#/lib/vavo/known'
import { getHome, type HomeAgent, type HomeData } from '#/server/dashboard/api'
import { asset } from '#/lib/asset'

export const Route = createFileRoute('/dashboard/')({
  staleTime: 30_000,
  loader: async () => unwire<HomeData>(await getHome()),
  component: Home,
})

const DAY = 86_400_000

function Home() {
  const me = getRouteApi('/dashboard').useLoaderData()
  const res = Route.useLoaderData()
  const home = res.ok ? res.data : undefined
  const [open, setOpen] = useState<Opened | null>(null)
  const hydrated = useHydrated()

  const agents = useMemo(() => (home?.agents ?? []).filter((f) => !f.deleted).map((f) => ({ f, status: statusOf(f) })), [home])
  const recent = useMemo(() => (home ? unpackPoints(home.recent) : []), [home])

  // VAvo's scenes about this person show their real agents and week.
  useEffect(() => {
    known.names = agents.map((a) => a.f.name)
    const today = new Date().setHours(0, 0, 0, 0)
    const week = Array<number>(7).fill(0)
    for (const p of recent) { const d = Math.round((today - new Date(p.startTime).setHours(0, 0, 0, 0)) / DAY); if (d >= 0 && d < 7) week[6 - d]!++ }
    known.week = week
  }, [agents, recent])

  return (
    <div className="db-page db-home">
      <NewMessages />
      {!res.ok && <Notice kind="err">{res.reason}</Notice>}
      {home && (
        <section className="db-bento" aria-label="Today">
          <Hello name={me.name} recent={recent} used={agents.filter((a) => a.status.id === 'live').length} total={agents.length} />
          <Next agents={agents} onOpen={setOpen} />
          {home.total > 0 && <Month key={String(hydrated)} recent={recent} agents={home.agents} />}
        </section>
      )}

      {!home ? null : !home.total ? (
        <EmptyState title="No conversations yet" text={agents.length ? 'Talk to an agent and it shows up here, word for word.' : 'Once you have an agent, everything it hears and says shows up here.'} />
      ) : (
        <>
          <section>
            <header className="db-sechead">
              <h2 className="db-h2">Latest conversations</h2>
              <Link to="/dashboard/conversations" className="db-btn">See all {num(home.total)}</Link>
            </header>
            <ul className="db-rows">
              {home.latest.map((c) => <ConvoRow key={c.s.sessionId} c={c} withAgent onOpen={() => setOpen({ agent: c.agent, id: c.s.sessionId })} />)}
            </ul>
          </section>
          <div className="db-two">
            <DaysCard recent={recent} earliest={home.firstAt} />
            <Waiting agents={agents} onOpen={setOpen} />
          </div>
        </>
      )}
      {open && <ConversationDialog c={open} onClose={() => setOpen(null)} />}
    </div>
  )
}

/** For the VoxioAgents team: somebody wrote to us from the website. */
function NewMessages() {
  const { count, stuck } = useNewMessages()
  if (!count) return null
  return (
    <Link to="/dashboard/messages" className="db-newmail">
      <MailIcon size={22} />
      <span><b>{plural(count, 'new message')} from the website</b>{stuck > 0 && <small>{stuck === 1 ? 'One person' : `${num(stuck)} people`} can’t log in</small>}</span>
      <span>Read</span>
    </Link>
  )
}

/** The greeting and what happened since yesterday, over a picture. */
function Hello({ name, recent, used, total }: { name?: string; recent: Point[]; used: number; total: number }) {
  // The person's own clock is known only in the browser, so the server leaves the hour out.
  const [hour, setHour] = useState<number | null>(null)
  useEffect(() => setHour(new Date().getHours()), [])
  const first = name?.trim().split(/\s+/)[0] ?? ''
  const hello = hour == null ? 'Hello' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const n = recent.filter((p) => Date.now() - Date.parse(p.startTime) < DAY).length
  return (
    <header className="db-hello">
      <img src={asset('/assets/nature/seasunset-1920.webp')} srcSet={`${asset('/assets/nature/seasunset-960.webp')} 960w, ${asset('/assets/nature/seasunset-1920.webp')} 1920w`} sizes="(max-width: 900px) 100vw, 60vw" alt="" />
      <h1>{hello}{first && <>,<br />{first}</>}</h1>
      <p>
        {!total ? 'Make an agent, talk to it, then give it a phone number or put it on your website.'
          : <>{n ? `Your agents had ${plural(n, 'conversation')} in the last 24 hours.` : 'No conversations in the last 24 hours.'}{' '}
            {total > 1 && `${used} of your ${total} agents ${used === 1 ? 'was' : 'were'} used this week.`}</>}
      </p>
    </header>
  )
}

type Agent = { f: HomeAgent; status: ReturnType<typeof statusOf> }
type Opened = { agent: ConvoAgent; id: string }
const LATER_KEY = 'vx-home-later'
const lastOf = (f: HomeAgent): Opened | undefined => (f.lastId ? { agent: f, id: f.lastId } : undefined)

/** One suggestion with its reason. Later hides it for a day and offers the next one. */
function Next({ agents, onOpen }: { agents: Agent[]; onOpen: (c: Opened) => void }) {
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
      <VavoHome />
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

/**
 * The last 30 days in four numbers, each against the 30 days before. The days are the person's own,
 * so the server's numbers can be a few off: the browser draws it once more with its own clock.
 */
function Month({ recent, agents }: { recent: Point[]; agents: HomeAgent[] }) {
  const now = recent.filter((p) => inRange({ preset: 30 }, p.startTime))
  const before = recent.filter((p) => { const d = Date.now() - Date.parse(p.startTime); return d >= 30 * DAY && d < 60 * DAY })
  const t = totals(now), b = totals(before)
  const more = t.sessions - b.sessions
  const per = new Map<string, number>()
  for (const p of now) per.set(p.key, (per.get(p.key) ?? 0) + 1)
  const [top] = [...per].sort((x, y) => y[1] - x[1])
  const busiest = top && { name: agents.find((a) => a.key === top[0])?.name, n: top[1] }
  return (
    <dl className="db-nums">
      <div><dt>Conversations in 30 days</dt><dd suppressHydrationWarning>{num(t.sessions)}</dd><dd suppressHydrationWarning>{!b.sessions ? 'None in the 30 days before' : more === 0 ? 'Same as the 30 days before' : `${num(Math.abs(more))} ${more > 0 ? 'more' : 'fewer'} than the 30 days before`}</dd></div>
      <div><dt>Minutes</dt><dd suppressHydrationWarning>{num(t.minutes)}</dd><dd suppressHydrationWarning>About {num(Math.round(t.minutes / 30))} a day</dd></div>
      <div><dt>Average length</dt><dd suppressHydrationWarning>{t.avg ? fmtLength(t.avg) : 'None'}</dd><dd suppressHydrationWarning>{b.avg ? `${fmtLength(b.avg)} the 30 days before` : 'Minutes and seconds'}</dd></div>
      <div className="is-words"><dt>Busiest agent</dt><dd suppressHydrationWarning title={busiest?.name}>{busiest?.name ?? 'None yet'}</dd><dd suppressHydrationWarning>{busiest ? plural(busiest.n, 'conversation') : 'No conversations in 30 days'}</dd></div>
    </dl>
  )
}

/** Agents that wait for the person, each with the step that moves it on. */
function Waiting({ agents, onOpen }: { agents: Agent[]; onOpen: (c: Opened) => void }) {
  // Never tried, or gone quiet in the last month. An agent unused for longer is only old: it is on the Agents page.
  const list = agents.filter(({ f, status }) => status.id === 'new' || (status.id === 'quiet' && !!f.lastAt && Date.now() - Date.parse(f.lastAt) < 30 * DAY))
    .sort((a, b) => Number(b.status.id === 'new') - Number(a.status.id === 'new') || (b.f.lastAt ?? '').localeCompare(a.f.lastAt ?? ''))
  return (
    <section className="db-waiting" aria-labelledby="waiting">
      <h2 className="db-h2" id="waiting">Needs you</h2>
      {!list.length ? <p className="db-waiting-none">Nothing right now.</p> : (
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
          {list.length > 4 && <li><Link to="/dashboard/flows" className="db-textlink">See all {num(list.length)}</Link></li>}
        </ul>
      )}
    </section>
  )
}
