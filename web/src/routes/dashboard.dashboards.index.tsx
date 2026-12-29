// Dashboards (VADs): the user's list, and a quick way to start one on a flow.
// The richer way is to ask Ask VAvo, which checks the workflow first.

import { TableSearch } from '#/components/dashboard/TableCard'
import { MoreList, matching, SEARCH_FROM } from '#/components/dashboard/MoreList'
import { fmtDay, plural } from '#/lib/dashboard/format'
import { Link, createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

import Icon from '#/components/dashboard/Icon'
import { Dropdown } from '#/components/dashboard/controls'
import { Notice } from '#/components/dashboard/ui'
import { unwire } from '#/lib/dashboard/client'
import type { FlowSummary } from '#/lib/dashboard/types'
import { listFlows } from '#/server/dashboard/api'
import '#/styles/vad.css'

import { DASHBOARDS_ON } from '#/lib/features'

export const Route = createFileRoute('/dashboard/dashboards/')({
  loader: async () => unwire<FlowSummary[]>(await listFlows()),
  beforeLoad: ({ context }) => { if (!DASHBOARDS_ON || !context.labs) throw redirect({ to: '/dashboard' }) },
  component: Dashboards,
})

type Item = { id: string; title: string; flows: string[]; widgets: number; updatedAt: string }

function Dashboards() {
  const flowsRes = Route.useLoaderData()
  const flows = flowsRes.ok ? flowsRes.data : []
  const navigate = useNavigate()
  const [list, setList] = useState<Item[] | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [flow, setFlow] = useState('')
  const [busy, setBusy] = useState(false)
  const [q, setQ] = useState('')

  useEffect(() => {
    fetch('/api/vad').then((r) => r.json()).then((r) => (r.ok ? setList(r.data) : setErr(r.reason))).catch(() => setErr('Couldn’t load dashboards.'))
  }, [])

  const create = async () => {
    if (!flow) return
    setBusy(true)
    const r = await fetch('/api/vad', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ create: { flow, title: '' } }) }).then((x) => x.json()).catch(() => null)
    setBusy(false)
    if (r?.ok) void navigate({ to: '/dashboard/dashboards/$dashId', params: { dashId: r.data.id } })
    else setErr(r?.reason ?? 'Couldn’t create it.')
  }
  const nameOf = (k: string) => flows.find((f) => f.key.startsWith(k.replace(/…$/, '')))?.name ?? k

  const agentsOf = (d: Item) => { const [one, ...rest] = d.flows.map(nameOf); return `${one ?? 'No agent'}${rest.length ? ` and ${rest.length} more` : ''}` }
  const found = matching(list ?? [], q, (d) => `${d.title} ${d.flows.map(nameOf).join(' ')}`)

  return (
    <div className="db-page">
      <div className="db-pagehead"><div><h1 className="db-h1">VAD</h1><p className="db-sub">Dashboards you build in VoxioAgents and share with your clients.</p></div></div>
      {err && <Notice kind="err">{err}</Notice>}

      <section className="db-setcard">
        <div className="db-setcard-head">
          <div>
            <h2 className="db-h2">New VAD</h2>
            <p className="db-setcard-sub">Starts with the essentials for one agent. Ask VAvo can then add widgets for a goal.</p>
          </div>
        </div>
        <div className="db-btngroup db-lookgroup vad-newgroup" role="group" aria-label="New VAD">
          <span className="db-gfield is-wide vad-ddfield">
            <span className="db-look-cap">Agent</span>
            <Dropdown value={flow} placeholder="Choose an agent" aria-label="Agent" options={flows.map((f) => ({ value: f.key, label: f.name }))} onChange={setFlow} />
          </span>
          <button type="button" className="db-gbtn db-gbtn-tall is-lead" disabled={!flow || busy} onClick={() => void create()}>
            <Icon name="plus" size={18} />{busy ? 'Creating…' : 'Create'}
          </button>
        </div>
      </section>

      {list === null ? <p className="db-muted">Loading…</p> : !list.length ? (
        <p className="db-muted">No VADs yet.</p>
      ) : (
        <>
          {list.length > SEARCH_FROM && <div className="db-finder"><TableSearch value={q} onChange={setQ} placeholder={`Search ${plural(list.length, 'VAD')} by name or agent`} /></div>}
          {!found.length && <p className="db-muted">No VAD matches.</p>}
          <MoreList items={found} as="div" className="vad-list">{(d) => (
            <Link key={d.id} to="/dashboard/dashboards/$dashId" params={{ dashId: d.id }} className="vad-card">
              <span className="vad-card-icon"><Icon name="chart" size={20} /></span>
              <span className="vad-card-text">
                <b className="db-name" title={d.title}>{d.title}</b>
                <small className="db-name">{agentsOf(d)}</small>
                <small>{plural(d.widgets, 'widget')}, changed {fmtDay(d.updatedAt)}</small>
              </span>
            </Link>
          )}</MoreList>
        </>
      )}
    </div>
  )
}
