import { TableSearch } from '#/components/dashboard/TableCard'
import { useMore, matching, SEARCH_FROM } from '#/components/dashboard/MoreList'
import { plural } from '#/lib/dashboard/format'
import { Link, createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'

import Icon from '#/components/dashboard/Icon'
import { SaveBar, Toggle, useDraft, useFlow } from '#/components/dashboard/ui'
import { unwire } from '#/lib/dashboard/client'
import type { Account } from '#/lib/dashboard/types'
import { getAccount } from '#/server/dashboard/api'

export const Route = createFileRoute('/dashboard/flows/$flowId/knowledge')({
  staleTime: 30_000,
  loader: async () => unwire<Account>(await getAccount()),
  component: KnowledgeTab,
})

function KnowledgeTab() {
  const acct = Route.useLoaderData()
  const kbs = acct.ok ? acct.data.knowledge : []
  const { flow } = useFlow()
  const { draft, set, dirty, commit, reset, status } = useDraft(['kbs'])
  const on = new Set(draft.kbs)
  const [q, setQ] = useState('')
  // The ones this agent already uses first, as they were when the page opened.
  const [used] = useState(() => new Set(flow.kbs ?? []))
  const found = matching([...kbs].sort((a, b) => Number(used.has(b.id)) - Number(used.has(a.id))), q, (k) => k.name)
  const { shown, more } = useMore(found)
  const ragNodes = Object.entries(flow.workflow.nodes).filter(([, n]) => n.type === 'rag' || n.type === 'rag_shopify')
  const unknown = draft.kbs.filter((id) => !kbs.some((k) => k.id === id))

  return (
    <div className="db-page">
      <header className="db-pagehead">
        <div>
          <h1 className="db-h1">Knowledge</h1>
          <p className="db-sub">Choose what this agent can look things up in. Add to it in the <Link to="/dashboard/knowledge" className="db-textlink">Library</Link>.</p>
        </div>
      </header>

      <section className="db-setcard">
        {!kbs.length && !unknown.length && <p className="db-muted">No knowledge bases yet.</p>}
        {kbs.length > SEARCH_FROM && <div className="db-finder"><TableSearch value={q} onChange={setQ} placeholder={`Search ${plural(kbs.length, 'knowledge base')}`} /></div>}
        {q && !found.length && <p className="db-muted">Nothing matches.</p>}
        <div className="db-knobs">
          {shown.map((k) => (
            <div key={k.id} className="db-knob-row">
              <span className="db-kbrow">
                <span className="db-source-icon"><Icon name="book" size={17} /></span>
                <span className="db-source-text"><b className="db-name" title={k.name}>{k.name}</b><span>{k.documents.length ? plural(k.documents.length, 'PDF') : 'Empty'}{on.has(k.id) && !k.documents.some((d) => d.status === 'ready') ? '. Nothing in it is ready yet, so it finds nothing' : ''}</span></span>
              </span>
              <div className="db-knob-ctl"><Toggle on={on.has(k.id)} onChange={(v) => set('kbs', v ? [...draft.kbs, k.id] : draft.kbs.filter((x) => x !== k.id))} /></div>
            </div>
          ))}
          {unknown.map((id) => (
            <div key={id} className="db-knob-row">
              <span className="db-kbrow">
                <span className="db-source-icon"><Icon name="book" size={17} /></span>
                <span className="db-source-text"><b>{id}</b><span>Set up by the VoxioAgents team</span></span>
              </span>
              <div className="db-knob-ctl"><Toggle on onChange={() => set('kbs', draft.kbs.filter((x) => x !== id))} /></div>
            </div>
          ))}
        </div>
        {more}
        <p className="db-fhelp db-kbnote">
          <Icon name="flows" size={15} />
          {ragNodes.length
            ? `It looks things up in ${plural(ragNodes.length, 'step')}.`
            : <>It doesn’t look anything up yet. Add a Look up knowledge step in <Link to="/dashboard/flows/$flowId/workflow" params={{ flowId: flow.key }} className="db-textlink">What it says</Link>.</>}
        </p>
      </section>
      <SaveBar dirty={dirty} status={status} onSave={commit} onReset={reset} />
    </div>
  )
}
