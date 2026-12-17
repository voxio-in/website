// One agent: loads it once, hands it to every page of its own through FlowContext, and draws
// the menu those pages share. (The code and the web addresses say "flow"; the screen says "agent".)

import { Link, Outlet, createFileRoute, useRouter, useRouterState } from '@tanstack/react-router'
import { ArrowLeftIcon, BookOpenIcon, EyeIcon, LayoutDashboardIcon, MicIcon, PhoneIcon, ScrollTextIcon, TimerIcon, UserRoundIcon, Volume2Icon, WebhookIcon, type LucideIcon } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { AgentPic } from '#/components/dashboard/AgentPic'
import { SideMenu } from '#/components/dashboard/SideMenu'
import { FlowContext, Notice, type FlowCtx } from '#/components/dashboard/ui'
import { unwire } from '#/lib/dashboard/client'
import { connectionsOf, statusOf } from '#/lib/dashboard/flowStatus'
import type { FlowDoc } from '#/lib/dashboard/types'
import { getFlow, patchFlow } from '#/server/dashboard/api'

export const Route = createFileRoute('/dashboard/flows/$flowId')({
  staleTime: 30_000,
  pendingMs: 800,
  loader: async ({ params }) => unwire<FlowDoc>(await getFlow({ data: { key: params.flowId } })),
  component: FlowLayout,
})

const SECTIONS: { title?: string; items: { path: string; label: string; Icon: LucideIcon }[] }[] = [
  { items: [{ path: '', label: 'Overview', Icon: LayoutDashboardIcon }, { path: 'test', label: 'Test', Icon: MicIcon }] },
  {
    title: 'Build',
    items: [
      { path: 'workflow', label: 'What it says', Icon: ScrollTextIcon },
      { path: 'voice', label: 'Voice', Icon: Volume2Icon },
      { path: 'behaviour', label: 'Behaviour', Icon: TimerIcon },
      { path: 'avatar', label: 'Face', Icon: UserRoundIcon },
      { path: 'vision', label: 'Vision', Icon: EyeIcon },
      { path: 'knowledge', label: 'Knowledge', Icon: BookOpenIcon },
    ],
  },
  {
    title: 'Connect',
    items: [
      { path: 'numbers', label: 'Numbers', Icon: PhoneIcon },
      { path: 'webhook', label: 'Webhook', Icon: WebhookIcon },
    ],
  },
]

/** Each agent gets its own copy of the pages: what was typed on one can never be saved onto the next. */
function FlowLayout() {
  const { flowId } = Route.useParams()
  return <OpenFlow key={flowId} />
}

function OpenFlow() {
  const { flowId } = Route.useParams()
  const loaded = Route.useLoaderData()
  const router = useRouter()
  const [flow, setFlow] = useState<FlowDoc | null>(loaded.ok ? loaded.data : null)
  useEffect(() => setFlow(loaded.ok ? loaded.data : null), [loaded])
  const section = useRouterState({ select: (s) => s.location.pathname.split('/')[4] ?? '' })

  const reload = useCallback(async () => {
    const r = unwire<FlowDoc>(await getFlow({ data: { key: flowId } }))
    if (r.ok) setFlow(r.data)
  }, [flowId])

  const save = useCallback(async (patch: Partial<FlowDoc>) => {
    const r = unwire<FlowDoc>(await patchFlow({ data: { key: flowId, patch: JSON.stringify(patch) } }))
    if (!r.ok) throw new Error(r.reason)
    setFlow(r.data)
    // Lists show its name and minutes too.
    router.invalidate()
    return r.note
  }, [flowId, router])

  const ctx = useMemo<FlowCtx | null>(() => (flow ? { flow, save, reload } : null), [flow, save, reload])

  if (!loaded.ok || !ctx) {
    return (
      <div className="db-page">
        <Link to="/dashboard/flows" className="db-crumb"><ArrowLeftIcon size={20} />Agents</Link>
        {loaded.ok ? <p className="db-muted">Opening the agent…</p>
          : <Notice kind="err">Couldn’t open this agent. {loaded.reason} <button type="button" className="db-textlink" onClick={() => router.invalidate()}>Try again</button></Notice>}
      </div>
    )
  }

  const canvas = section === 'workflow'
  const f = ctx.flow
  const st = statusOf({ sessions: f.lastAt ? 1 : 0, lastAt: f.lastAt, connections: connectionsOf(f) })
  return (
    <FlowContext.Provider value={ctx}>
      <div className={`db-agent${canvas ? ' is-canvas' : ''}`}>
        <div className="db-agent-top">
          <Link to="/dashboard/flows" className="db-crumb" aria-label="All agents"><ArrowLeftIcon size={20} />{!section && 'Agents'}</Link>
          {/* The Overview has the same picture and name, large. */}
          {section && (
            <Link to="/dashboard/flows/$flowId" params={{ flowId }} className="db-agent-who">
              <AgentPic id={f.key} face={f.face} size={44} /><b>{f.flow_name}</b>
              <span className={`db-state is-${st.id}`}>{st.label}</span>
            </Link>
          )}
        </div>
        <SideMenu label={`${f.flow_name}: pages`} mini={canvas} at={section} groups={SECTIONS.map((g) => ({
          title: g.title,
          items: g.items.map((it) => (
            <Link key={it.path} to={`/dashboard/flows/$flowId/${it.path}` as '/dashboard/flows/$flowId'} params={{ flowId }}
              className="db-side-item" title={canvas ? it.label : undefined} activeOptions={{ exact: true, includeSearch: false }} activeProps={{ className: 'is-active' }}>
              <it.Icon size={20} /><span>{it.label}</span>
            </Link>
          )),
        }))} />
        <div className="db-agent-page"><Outlet /></div>
      </div>
    </FlowContext.Provider>
  )
}
