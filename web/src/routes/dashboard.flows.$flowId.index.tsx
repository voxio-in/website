// An agent's Overview answers "is it working, and what do I do now?": its state and the one way
// to try it, what it is made of (each part opens where it is changed), then its conversations.

import { Link, createFileRoute, getRouteApi, useNavigate } from '@tanstack/react-router'
import { CopyPlusIcon, DownloadIcon, EarIcon, GlobeIcon, KeyRoundIcon, MicIcon, PencilIcon, ScrollTextIcon, Share2Icon, Volume2Icon, type LucideIcon } from 'lucide-react'
import { useMemo, useState } from 'react'

import { AgentPic } from '#/components/dashboard/AgentPic'
import { DayBars } from '#/components/dashboard/Bars'
import { ConversationDialog } from '#/components/dashboard/Conversation'
import { ConvoRow, ConvoRows, useFinder, type Convo, type ConvoAgent } from '#/components/dashboard/ConversationList'
import Icon from '#/components/dashboard/Icon'
import { ShareAgent } from '#/components/dashboard/ShareAgent'
import { MenuButton, MoreMenu } from '#/components/dashboard/MoreMenu'
import { Dialog, EmptyState, Notice, byRange, useFlow, type Range } from '#/components/dashboard/ui'
import { toast } from '#/components/ui/halo-toast'
import { ExportDialog } from '#/components/workflow/Transfer'
import { maskKey, unwire } from '#/lib/dashboard/client'
import { LIVE_DAYS, ago, connectionsOf, statusOf } from '#/lib/dashboard/flowStatus'
import { languageNames, voiceOf } from '#/lib/dashboard/providers'
import type { Session } from '#/lib/dashboard/types'
import { duplicateFlow, getFlowSessions, rotateFlowKey } from '#/server/dashboard/api'

export const Route = createFileRoute('/dashboard/flows/$flowId/')({
  // ?session=<id> opens that conversation (from the Test page and Ask Voxio), ?session=last the newest.
  validateSearch: (s: Record<string, unknown>): { session?: string } => (typeof s.session === 'string' ? { session: s.session } : {}),
  // Conversations are not part of the agent: list rows from server/sessions.server.ts, labelled there.
  loader: async ({ params }) => unwire<Session[]>(await getFlowSessions({ data: { key: params.flowId } })),
  component: Overview,
})

const dashboard = getRouteApi('/dashboard')
const DAY = 86_400_000
const plural = (n: number, one: string) => `${n.toLocaleString()} ${one}${n === 1 ? '' : 's'}`

function Overview() {
  const { labs } = dashboard.useRouteContext()
  const [sharing, setSharing] = useState(false)
  const { flow, save } = useFlow()
  const { session: asked } = Route.useSearch()
  const navigate = useNavigate()
  const loaded = Route.useLoaderData()
  const agent = useMemo<ConvoAgent>(() => ({ key: flow.key, name: flow.flow_name, face: flow.face }), [flow])
  const convos = useMemo<Convo[]>(() => (loaded.ok ? loaded.data : []).map((s) => ({ s, agent })), [loaded, agent])
  const opened = asked === 'last' ? convos[0]?.s.sessionId : asked
  const finder = useFinder(convos)
  const [range, setRange] = useState<Range>({ preset: 30 })
  const buckets = useMemo(() => byRange(convos.map((c) => c.s), range), [convos, range])

  const [err, setErr] = useState<string | null>(null)
  const [naming, setNaming] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [rekey, setRekey] = useState(false)
  const [busy, setBusy] = useState(false)
  const open = (id?: string) => navigate({ to: '/dashboard/flows/$flowId', params: { flowId: flow.key }, search: id ? { session: id } : {}, replace: !id, resetScroll: false })

  const duplicate = async () => {
    setBusy(true); setErr(null)
    const r = unwire<string>(await duplicateFlow({ data: { key: flow.key } }))
    setBusy(false)
    if (!r.ok) return setErr(`Couldn’t duplicate it. ${r.reason}`)
    toast.success('Duplicated', 'You are looking at the copy.')
    void navigate({ to: '/dashboard/flows/$flowId', params: { flowId: r.data } })
  }
  const rotate = async () => {
    setBusy(true); setErr(null)
    const r = unwire<string>(await rotateFlowKey({ data: { key: flow.key } }))
    setBusy(false); setRekey(false)
    if (!r.ok) return setErr(`Couldn’t make a new key. ${r.reason}`)
    toast.success('New key made', 'The old one no longer works.')
    void navigate({ to: '/dashboard/flows/$flowId', params: { flowId: r.data } })
  }

  const last = convos.reduce<string | undefined>((m, c) => (!m || c.s.startTime > m ? c.s.startTime : m), undefined)
  const connections = connectionsOf(flow)
  const st = statusOf({ sessions: convos.length, lastAt: last, connections })
  const week = convos.filter((c) => Date.now() - Date.parse(c.s.startTime) < LIVE_DAYS * DAY).length
  const line = !loaded.ok ? '' : !last ? 'Talk to it before anyone else does'
    : week ? `${plural(week, 'conversation')} this week, the last one ${ago(last)}` : `The last conversation was ${ago(last)}`

  return (
    <div className="db-page db-overview">
      <header className="db-agenthead">
        <AgentPic id={flow.key} face={flow.face} size={190} className="is-wide" />
        <div>
          <Name value={flow.flow_name} editing={naming} onEdit={setNaming} onSave={async (flow_name) => { await save({ flow_name }) }} />
          <p className="db-agenthead-line">
            {loaded.ok && <span className={`db-state is-${st.id}`}>{st.label}</span>}
            <span className="db-muted" suppressHydrationWarning>{line}{flow.owner ? `. This is ${flow.owner}’s agent.` : ''}</span>
          </p>
          <span className="db-btngroup" role="group" aria-label="This agent">
            <CopyKey value={flow.key} />
            <button type="button" className="db-gbtn" onClick={duplicate} disabled={busy} aria-busy={busy}><CopyPlusIcon size={20} /><span>Duplicate</span></button>
            {labs && <button type="button" className="db-gbtn" onClick={() => setSharing(true)}><Share2Icon size={20} /><span>Share</span></button>}
            <MoreMenu label="More for this agent">
              <MenuButton icon={<PencilIcon size={20} />} onClick={() => setNaming(true)}>Rename</MenuButton>
              <MenuButton icon={<DownloadIcon size={20} />} onClick={() => setExporting(true)}>Export</MenuButton>
              <MenuButton icon={<KeyRoundIcon size={20} />} onClick={() => setRekey(true)}>Make a new key</MenuButton>
            </MoreMenu>
            <Link to="/dashboard/flows/$flowId/test" params={{ flowId: flow.key }} className="db-gbtn is-lead"><MicIcon size={20} />Talk to it</Link>
          </span>
        </div>
      </header>

      {err && <Notice kind="err">{err}</Notice>}
      {!loaded.ok && <Notice kind="err">Couldn’t load the conversations. {loaded.reason}</Notice>}

      <section>
        <header className="db-sechead"><h2 className="db-h2">How it works</h2></header>
        <Parts connections={connections.map((c) => c.label)} />
      </section>

      {loaded.ok && (
        <section>
          <header className="db-sechead"><h2 className="db-h2">Conversations</h2></header>
          {!convos.length ? <EmptyState title="None yet" text="Once someone talks to it, the conversation shows up here, word for word." /> : (
            <>
              {finder.bar}
              {finder.found.length ? (
                <ConvoRows key={finder.q} list={finder.found} step={8}>
                  {(c) => <ConvoRow key={c.s.sessionId} c={c} find={finder.q} onOpen={() => open(c.s.sessionId)} />}
                </ConvoRows>
              ) : (
                <EmptyState title="Nothing matches" text="No conversation has those words with these filters.">
                  <button type="button" className="db-btn" onClick={finder.clear}>Clear the search</button>
                </EmptyState>
              )}
            </>
          )}
        </section>
      )}
      {convos.length > 0 && <DayBars data={buckets} range={range} onRange={setRange} earliest={convos[convos.length - 1]!.s.startTime} />}

      {opened && <ConversationDialog c={{ agent, id: opened }} onClose={() => open()} />}
      {sharing && <ShareAgent agent={{ key: flow.key, name: flow.flow_name }} onClose={() => setSharing(false)} />}
      {exporting && <ExportDialog workflow={flow.workflow} title={flow.flow_name} onClose={() => setExporting(false)} />}
      {rekey && (
        <Dialog title="Make a new key?" onClose={() => setRekey(false)}>
          <p>The current key, <code>{maskKey(flow.key)}</code>, stops working straight away. Put the new one everywhere this agent is used, such as your website.</p>
          <div className="db-btngroup db-dialog-split is-two" role="group">
            <button type="button" className="db-gbtn" onClick={() => setRekey(false)}>Keep this key</button>
            <button type="button" className="db-gbtn is-danger" disabled={busy} onClick={rotate}>{busy ? 'Making it…' : 'Make a new key'}</button>
          </div>
        </Dialog>
      )}
    </div>
  )
}

/** The four parts of an agent, in its own order: it hears, it works out what to say, it speaks, people reach it. */
function Parts({ connections }: { connections: string[] }) {
  const { flow } = useFlow()
  const steps = Object.keys(flow.workflow.nodes).length
  const words = Array.isArray(flow.stt?.keyterm) ? (flow.stt.keyterm as unknown[]).length : 0
  const voice = voiceOf(flow.tts)
  const [first, ...others] = connections
  const parts: { to: string; Icon: LucideIcon; title: string; value: string; small: string }[] = [
    { to: 'voice', Icon: EarIcon, title: 'Hears', value: languageNames(flow.stt) || (flow.stt ? 'Any language' : 'Not set up yet'), small: words ? `Plus ${plural(words, 'word')} it must not miss` : 'No special words yet' },
    { to: 'workflow', Icon: ScrollTextIcon, title: 'Says', value: steps ? plural(steps, 'step') : 'Nothing yet', small: steps ? 'Read it or change it' : 'Add the first step' },
    { to: 'voice', Icon: Volume2Icon, title: 'Sounds like', value: voice?.name ?? 'Not set up yet', small: voice?.about ?? 'Choose a voice' },
    { to: 'numbers', Icon: GlobeIcon, title: 'Connected to', value: first ?? 'No phone number', small: others.length ? `And ${others.join(', ')}` : first ? 'Numbers and calls' : 'Add one, or use its key on your website' },
  ]
  return (
    <nav className="db-parts" aria-label="How it works">
      {parts.map((p) => (
        <Link key={p.title} to={`/dashboard/flows/$flowId/${p.to}` as '/dashboard/flows/$flowId'} params={{ flowId: flow.key }}>
          <span><p.Icon size={20} />{p.title}</span>
          <b>{p.value}</b><small>{p.small}</small>
        </Link>
      ))}
    </nav>
  )
}

function CopyKey({ value }: { value: string }) {
  const [done, setDone] = useState(false)
  return (
    <button type="button" className="db-gbtn" title="The key your website or app uses to reach this agent"
      onClick={() => { void navigator.clipboard?.writeText(value); setDone(true); setTimeout(() => setDone(false), 1400) }}>
      <Icon name={done ? 'check' : 'copy'} size={20} /><span>{done ? 'Copied' : 'Copy key'}</span>
    </button>
  )
}

function Name({ value, editing, onEdit, onSave }: { value: string; editing: boolean; onEdit: (v: boolean) => void; onSave: (v: string) => Promise<void> }) {
  const [busy, setBusy] = useState(false)
  if (!editing) return <h1 className="db-h1" title={value}>{value}</h1>
  return (
    <form className="db-rename" onSubmit={async (e) => {
      e.preventDefault()
      const v = String(new FormData(e.currentTarget).get('name') ?? '').trim()
      if (!v || v === value) return onEdit(false)
      setBusy(true)
      try { await onSave(v); onEdit(false) } catch (x) { toast.error('Couldn’t rename it', (x as Error).message) } finally { setBusy(false) }
    }} onKeyDown={(e) => { if (e.key === 'Escape') onEdit(false) }}>
      <input className="db-in" name="name" aria-label="Name" autoFocus defaultValue={value} onFocus={(e) => e.target.select()} disabled={busy} />
      <span className="db-btngroup">
        <button type="button" className="db-gbtn" onClick={() => onEdit(false)}>Cancel</button>
        <button type="submit" className="db-gbtn is-lead" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
      </span>
    </form>
  )
}
