// Conversations: everything the agents heard and said. The list on the left finds one by its
// words; the one chosen opens beside it. On a phone the conversation takes the screen.

import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowDownIcon, ArrowLeftIcon, ArrowUpIcon, ScrollTextIcon } from 'lucide-react'
import { useEffect, useRef } from 'react'

import { AgentPic } from '#/components/dashboard/AgentPic'
import { ConversationById, DeletedNote, Marked } from '#/components/dashboard/Conversation'
import { ConvoRows, useConvo, useFinder } from '#/components/dashboard/ConversationList'
import { EmptyState, Loading, Notice, Page } from '#/components/dashboard/ui'
import { unwire } from '#/lib/dashboard/client'
import { ago } from '#/lib/dashboard/format'
import { findConversations, type Convo, type Found } from '#/server/dashboard/api'

type Search = { id?: string; agent?: string; find?: boolean }

export const Route = createFileRoute('/dashboard/conversations')({
  // ?id opens one, ?agent starts with one agent's, ?find puts the cursor in the search.
  validateSearch: (s: Record<string, unknown>): Search => ({
    ...(typeof s.id === 'string' ? { id: s.id } : {}),
    ...(typeof s.agent === 'string' ? { agent: s.agent } : {}),
    ...(s.find ? { find: true } : {}),
  }),
  staleTime: 30_000,
  loaderDeps: ({ search }) => ({ agent: search.agent }),
  loader: async ({ deps }) => unwire<Found>(await findConversations({ data: { agent: deps.agent } })),
  component: Conversations,
})

function Conversations() {
  const res = Route.useLoaderData()
  const { agent } = Route.useSearch()
  return (
    <Page title="Conversations">
      {!res.ok ? <Notice kind="err">{res.reason}</Notice> : !res.data.total ? (
        <EmptyState title="No conversations yet" text="Talk to one of your agents and it shows up here, word for word.">
          <Link to="/dashboard/flows" className="db-btn db-primary">Go to your agents</Link>
        </EmptyState>
      ) : <Browse key={agent ?? ''} first={res.data} />}
    </Page>
  )
}

function Browse({ first }: { first: Found }) {
  const { id, agent, find } = Route.useSearch()
  const navigate = Route.useNavigate()
  const finder = useFinder(first, { agent })
  const { q, rows, bar, narrowed, clear } = finder
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => { if (find) box.current?.querySelector('input')?.focus() }, [find])

  // Wide screens always show one; a phone starts with the list.
  const { convo: chosen, loading } = useConvo(id, rows)
  const shown = chosen ?? (loading ? undefined : rows[0])
  // The open one is in view in the list, also when a link opened it.
  const list = useRef<HTMLDivElement>(null)
  useEffect(() => { list.current?.querySelector('.is-on')?.scrollIntoView({ block: 'nearest' }) }, [shown?.s.sessionId])
  const at = shown ? rows.findIndex((c) => c.s.sessionId === shown.s.sessionId) : -1
  const open = (c?: Convo) => navigate({ search: (p) => ({ ...p, find: undefined, id: c?.s.sessionId }), replace: true, resetScroll: false })
  // The next one down may still be on the server.
  const older = async () => open(rows[at + 1] ?? (await finder.more())[at + 1] ?? shown)
  const foot = shown && (
    <div className="db-btngroup db-convo-foot" role="group" aria-label="Go on">
      <button type="button" className="db-gbtn" disabled={at <= 0} onClick={() => open(rows[at - 1])}><ArrowUpIcon size={20} />Newer</button>
      <button type="button" className="db-gbtn" disabled={at < 0 || (at >= rows.length - 1 && !finder.hasMore)} onClick={() => void older()}><ArrowDownIcon size={20} />Older</button>
      {!shown.agent.deleted && (
        <Link to="/dashboard/flows/$flowId/workflow" params={{ flowId: shown.agent.key }} className="db-gbtn"><ScrollTextIcon size={20} />Change what it says</Link>
      )}
    </div>
  )

  return (
    <>
      <div ref={box} className="db-split-bar">{bar}</div>
      {!rows.length && !finder.loading ? (
        <EmptyState title="Nothing matches" text="No conversation has those words with these filters.">
          {narrowed && <button type="button" className="db-btn" onClick={clear}>Clear the search</button>}
        </EmptyState>
      ) : (
        <div className={`db-split${id && (chosen || loading) ? ' has-open' : ''}`}>
          <div className="db-split-list" ref={list}>
            <ConvoRows finder={finder}>
              {(c) => (
                <li key={c.s.sessionId}>
                  <button type="button" className={`db-picked${c.s.sessionId === shown?.s.sessionId ? ' is-on' : ''}`} aria-current={c.s.sessionId === shown?.s.sessionId || undefined} onClick={() => open(c)}>
                    <AgentPic id={c.agent.key} face={c.agent.face} />
                    <span>
                      <span className="db-picked-top"><b>{c.agent.name}</b><small suppressHydrationWarning>{ago(c.s.startTime)}</small></span>
                      <span className="db-picked-said">{c.s.said ? <>“<Marked text={c.s.said} find={q} />”</> : 'Nothing was said'}</span>
                    </span>
                  </button>
                </li>
              )}
            </ConvoRows>
          </div>
          {(shown || loading) && (
            <section key={shown?.s.sessionId ?? id} className="db-card db-split-open" aria-label="Conversation">
              <button type="button" className="db-btn db-split-back" onClick={() => open(undefined)}><ArrowLeftIcon size={20} />All conversations</button>
              {!shown ? <Loading label="Opening the conversation" /> : shown.agent.deleted
                ? <DeletedNote name={shown.agent.name} />
                : <ConversationById flowKey={shown.agent.key} id={shown.s.sessionId} find={q} title={shown.agent.name} foot={foot} />}
            </section>
          )}
        </div>
      )}
    </>
  )
}
