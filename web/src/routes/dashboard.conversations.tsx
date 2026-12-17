// Conversations: everything the agents heard and said. The list on the left finds one by its
// words; the one chosen opens beside it. On a phone the conversation takes the screen.

import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowDownIcon, ArrowLeftIcon, ArrowUpIcon, ScrollTextIcon } from 'lucide-react'
import { useEffect, useMemo, useRef } from 'react'

import { AgentPic } from '#/components/dashboard/AgentPic'
import { ConversationById, DeletedNote, Marked } from '#/components/dashboard/Conversation'
import { ConvoRows, saidIn, useFinder, type Convo } from '#/components/dashboard/ConversationList'
import { EmptyState, Notice, Page } from '#/components/dashboard/ui'
import { unwire } from '#/lib/dashboard/client'
import { ago } from '#/lib/dashboard/flowStatus'
import { getOverview, type OverviewFlow } from '#/server/dashboard/api'

type Search = { id?: string; agent?: string; find?: boolean }

export const Route = createFileRoute('/dashboard/conversations')({
  // ?id opens one, ?agent starts with one agent's, ?find puts the cursor in the search.
  validateSearch: (s: Record<string, unknown>): Search => ({
    ...(typeof s.id === 'string' ? { id: s.id } : {}),
    ...(typeof s.agent === 'string' ? { agent: s.agent } : {}),
    ...(s.find ? { find: true } : {}),
  }),
  staleTime: 30_000,
  pendingMs: 800,
  loader: async () => unwire<OverviewFlow[]>(await getOverview()),
  component: Conversations,
})

function Conversations() {
  const res = Route.useLoaderData()
  const { id, agent, find } = Route.useSearch()
  const navigate = Route.useNavigate()
  const all = useMemo<Convo[]>(() => (res.ok ? res.data : []).flatMap(({ sessions, ...a }) => sessions.map((s) => ({ s, agent: a }))), [res])
  const { q, found, bar, narrowed, clear } = useFinder(all, { agent })
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => { if (find) box.current?.querySelector('input')?.focus() }, [find])

  // Wide screens always show one; a phone starts with the list.
  const chosen = found.find((c) => c.s.sessionId === id) ?? all.find((c) => c.s.sessionId === id)
  const shown = chosen ?? found[0]
  const at = shown ? found.indexOf(shown) : -1
  const open = (c?: Convo) => navigate({ search: (p) => ({ ...p, find: undefined, id: c?.s.sessionId }), replace: true, resetScroll: false })
  const foot = shown && (
    <div className="db-btngroup db-convo-foot" role="group" aria-label="Go on">
      <button type="button" className="db-gbtn" disabled={at <= 0} onClick={() => open(found[at - 1])}><ArrowUpIcon size={20} />Newer</button>
      <button type="button" className="db-gbtn" disabled={at < 0 || at >= found.length - 1} onClick={() => open(found[at + 1])}><ArrowDownIcon size={20} />Older</button>
      {!shown.agent.deleted && (
        <Link to="/dashboard/flows/$flowId/workflow" params={{ flowId: shown.agent.key }} className="db-gbtn"><ScrollTextIcon size={20} />Change what it says</Link>
      )}
    </div>
  )

  return (
    <Page title="Conversations" sub="Everything your agents heard and said">
      {!res.ok && <Notice kind="err">{res.reason}</Notice>}
      {res.ok && !all.length ? (
        <EmptyState title="No conversations yet" text="Talk to one of your agents and it shows up here, word for word.">
          <Link to="/dashboard/flows" className="db-btn db-primary">Go to your agents</Link>
        </EmptyState>
      ) : res.ok && (
        <>
          <div ref={box}>{bar}</div>
          {!found.length ? (
            <EmptyState title="Nothing matches" text="No conversation has those words with these filters.">
              {narrowed && <button type="button" className="db-btn" onClick={clear}>Clear the search</button>}
            </EmptyState>
          ) : (
            <div className={`db-split${chosen ? ' has-open' : ''}`}>
              <div className="db-split-list">
                <ConvoRows key={`${q}-${found.length}`} list={found} step={Math.max(12, at + 4)}>
                  {(c) => (
                    <li key={c.s.sessionId}>
                      <button type="button" className={`db-picked${c === shown ? ' is-on' : ''}`} aria-current={c === shown || undefined} onClick={() => open(c)}>
                        <AgentPic id={c.agent.key} face={c.agent.face} />
                        <span>
                          <span className="db-picked-top"><b>{c.agent.name}</b><small suppressHydrationWarning>{ago(c.s.startTime)}</small></span>
                          <span className="db-picked-said">{saidIn(c.s, q) ? <>“<Marked text={saidIn(c.s, q)} find={q} />”</> : 'Nothing was said'}</span>
                        </span>
                      </button>
                    </li>
                  )}
                </ConvoRows>
              </div>
              {shown && (
                <section className="db-card db-split-open" aria-label="Conversation">
                  <button type="button" className="db-btn db-split-back" onClick={() => open(undefined)}><ArrowLeftIcon size={20} />All conversations</button>
                  {shown.agent.deleted
                    ? <DeletedNote name={shown.agent.name} />
                    : <ConversationById flowKey={shown.agent.key} id={shown.s.sessionId} find={q} title={shown.agent.name} foot={foot} />}
                </section>
              )}
            </div>
          )}
        </>
      )}
    </Page>
  )
}
