// Agents: the ones waiting for the person first, then the ones working, each with the one step
// that moves it on. Everything else an agent can do is behind its ⋯ or on its own pages.

import { Link, createFileRoute, getRouteApi, useNavigate, useRouter } from '@tanstack/react-router'
import { CheckIcon, CopyIcon, CopyPlusIcon, DownloadIcon, ListChecksIcon, MicIcon, PlusIcon, Share2Icon, Trash2Icon, UploadIcon } from 'lucide-react'
import { useMemo, useState } from 'react'

import { AgentPic } from '#/components/dashboard/AgentPic'
import { Spark } from '#/components/dashboard/Bars'
import Icon from '#/components/dashboard/Icon'
import { MenuButton, MenuCopy, MoreMenu } from '#/components/dashboard/MoreMenu'
import { TableFilter, TableSearch } from '#/components/dashboard/TableCard'
import { Dialog, EmptyState, Notice, rowLink } from '#/components/dashboard/ui'
import { ShareAgent } from '#/components/dashboard/ShareAgent'
import { DeleteFlowDialog } from '#/components/dashboard/kit/DeleteFlowDialog'
import { toast, undoToast } from '#/components/ui/halo-toast'
import { ExportDialog, ImportDialog, MultiImportDialog, type ImportItem } from '#/components/workflow/Transfer'
import { unwire } from '#/lib/dashboard/client'
import { nextStepOf, statusOf, type FlowStatusId } from '#/lib/dashboard/flowStatus'
import type { FlowDoc, FlowSummary } from '#/lib/dashboard/types'
import type { Workflow } from '#/lib/workflow/convert'
import { OFFERED_TEMPLATES, TEMPLATES } from '#/lib/workflow/templates'
import { createFlow, deleteFlow, duplicateFlow, getFlow, listFlows } from '#/server/dashboard/api'

export const Route = createFileRoute('/dashboard/flows/')({
  validateSearch: (s: Record<string, unknown>): { new?: number } => (s.new ? { new: 1 } : {}),
  staleTime: 30_000,
  pendingMs: 800,
  loader: async () => unwire<FlowSummary[]>(await listFlows()),
  component: Agents,
})

/** The New agent dialog's "template" for an imported workflow. */
const IMPORT = '__import'

const LINKS = [
  { value: 'all', label: 'Any connection' },
  { value: 'number', label: 'Phone number' },
  { value: 'web', label: 'Website' },
  { value: 'integration', label: 'Integration' },
  { value: 'webhook', label: 'Webhook' },
  { value: 'none', label: 'Not connected' },
]
const STATES: { value: 'all' | FlowStatusId; label: string }[] = [
  { value: 'all', label: 'All' }, { value: 'live', label: 'Live' }, { value: 'quiet', label: 'Quiet' }, { value: 'new', label: 'Not tried' },
]
const SORTS = [
  { value: 'recent', label: 'Recently used' },
  { value: 'new', label: 'Newest first' },
  { value: 'old', label: 'Oldest first' },
  { value: 'name', label: 'Name A–Z' },
  { value: 'sessions', label: 'Most conversations' },
  { value: 'minutes', label: 'Most minutes' },
]
const SORT_BY: Record<string, (a: FlowSummary, b: FlowSummary) => number> = {
  // Last conversation first; agents never used fall back to newest.
  recent: (a, b) => (b.lastAt ?? '').localeCompare(a.lastAt ?? '') || (b.createdAt ?? '').localeCompare(a.createdAt ?? ''),
  new: (a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''),
  old: (a, b) => (a.createdAt ?? '').localeCompare(b.createdAt ?? ''),
  name: (a, b) => a.name.localeCompare(b.name),
  sessions: (a, b) => b.sessions - a.sessions,
  minutes: (a, b) => b.minutes - a.minutes,
}

const dashboard = getRouteApi('/dashboard')

function Agents() {
  const { labs } = dashboard.useRouteContext()
  const [sharing, setSharing] = useState<FlowSummary | null>(null)
  const res = Route.useLoaderData()
  const search = Route.useSearch()
  const navigate = useNavigate()
  const router = useRouter()
  const [q, setQ] = useState('')
  const [link, setLink] = useState('all')
  const [activity, setActivity] = useState<'all' | FlowStatusId>('all')
  const [sort, setSort] = useState('recent')
  const [creating, setCreating] = useState(!!search.new)
  const [name, setName] = useState('')
  const [nameErr, setNameErr] = useState(false)
  // Picking a template names the agent after it, unless the person has typed a name of their own.
  const pickTemplate = (id: string) => {
    const prev = TEMPLATES.find((t) => t.id === template)
    if (!name.trim() || name === prev?.name || name === 'Imported agent') setName(TEMPLATES.find((t) => t.id === id)?.name ?? name)
    setNameErr(false)
    setTemplate(id)
  }
  const [template, setTemplate] = useState(TEMPLATES[0].id)
  const [confirm, setConfirm] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  // Import: a workflow from pasted/uploaded JSON, used instead of a template.
  const [imported, setImported] = useState<Workflow | null>(null)
  const [importing, setImporting] = useState(false)
  const [exporting, setExporting] = useState<{ name: string; workflow?: Workflow; data?: unknown } | null>(null)
  // Choosing several, to export or delete them together.
  const [choosing, setChoosing] = useState(false)
  const [picked, setPicked] = useState<Set<string>>(new Set())
  const [bulkDel, setBulkDel] = useState(false)
  const [working, setWorking] = useState<string | null>(null)
  // Agents deleted with Undo still pending: hidden at once, removed when the toast closes.
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const everything = (res.ok ? res.data : []).filter((f) => !hidden.has(f.key))
  // Only admins get other people's flows. Their own work comes first; everyone's is one click away.
  const hasOthers = everything.some((f) => f.owner)
  const [scope, setScope] = useState('mine')
  const flows = hasOthers && scope === 'mine' ? everything.filter((f) => !f.owner) : everything

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase()
    return flows
      .filter((f) => !t || `${f.name} ${f.key} ${f.connections.map((c) => c.label).join(' ')}`.toLowerCase().includes(t))
      .filter((f) => link === 'all' || (link === 'none' ? !f.connections.length : f.connections.some((c) => c.kind === link)))
      .filter((f) => activity === 'all' || statusOf(f).id === activity)
      .sort(SORT_BY[sort])
  }, [flows, q, link, activity, sort])
  const groups = [
    { title: 'Waiting for you', list: shown.filter((f) => statusOf(f).id !== 'live') },
    { title: 'Working now', list: shown.filter((f) => statusOf(f).id === 'live') },
  ].filter((g) => g.list.length)

  // Creating takes a few seconds on the backend; a second press would make a second flow.
  const create = async () => {
    if (busy) return
    // Never a greyed-out button: say what is missing, on the field.
    if (!name.trim()) return setNameErr(true)
    if (template === IMPORT && !imported) return setImporting(true)
    setBusy(true)
    setErr(null)
    try {
      const r = unwire<string>(await createFlow({ data: { name, template, workflow: template === IMPORT && imported ? JSON.stringify(imported) : undefined } }))
      if (!r.ok) return setErr(r.reason)
      await router.invalidate()
      navigate({ to: '/dashboard/flows/$flowId/workflow', params: { flowId: r.data } })
    } finally {
      setBusy(false)
    }
  }

  const startImport = () => { setBulk(true) }
  // Import several workflows at once (Import button): each becomes a flow, voice included.
  const [bulk, setBulk] = useState(false)
  const importOne = async (it: ImportItem) => {
    const r = unwire<string>(await createFlow({ data: { name: it.name, template: TEMPLATES[0].id, workflow: JSON.stringify(it.workflow), tts: it.tts } }))
    return r.ok ? null : r.reason
  }

  const duplicate = async (key: string) => {
    const r = unwire<string>(await duplicateFlow({ data: { key } }))
    if (!r.ok) return setErr(`Couldn’t duplicate it. ${r.reason}`)
    toast.success('Duplicated')
    await router.invalidate()
  }

  const remove = async (key: string) => {
    const r = unwire(await deleteFlow({ data: { key } }))
    if (!r.ok) setErr(r.reason)
    else await router.invalidate()
    setConfirm(null)
  }
  const stopChoosing = () => { setChoosing(false); setPicked(new Set()) }
  const toggle = (key: string) => setPicked((p) => { const n = new Set(p); if (n.has(key)) n.delete(key); else n.add(key); return n })
  const pickedFlows = flows.filter((f) => picked.has(f.key))
  // One file with every ticked flow (name, voice, workflow); Import reads it back as several flows.
  const exportPicked = async () => {
    setErr(null)
    const out: { title: string; tts: FlowDoc['tts']; workflow: Workflow }[] = []
    for (const [i, f] of pickedFlows.entries()) {
      setWorking(`Reading ${i + 1} of ${pickedFlows.length}…`)
      const r = unwire<FlowDoc>(await getFlow({ data: { key: f.key } }))
      if (!r.ok) { setWorking(null); return setErr(`${f.name}: ${r.reason}`) }
      out.push({ title: f.name, tts: r.data.tts, workflow: r.data.workflow })
    }
    setWorking(null)
    setExporting({ name: `agents-${out.length}`, data: out })
  }
  const deletePicked = async () => {
    setBulkDel(false)
    setErr(null)
    const failed: string[] = []
    for (const [i, f] of pickedFlows.entries()) {
      setWorking(`Deleting ${i + 1} of ${pickedFlows.length}…`)
      const r = unwire(await deleteFlow({ data: { key: f.key } }))
      if (!r.ok) failed.push(`${f.name}: ${r.reason}`)
    }
    setWorking(null)
    stopChoosing()
    if (failed.length) setErr(`${failed.length} couldn’t be deleted. ${failed.join(' · ')}`)
    await router.invalidate()
  }
  // An agent with a connection or past conversations may be in use: that one gets a dialog.
  // An unused one goes at once, with Undo.
  const inUse = (f: (typeof flows)[number]) => f.connections.length > 0 || f.sessions > 0
  const deleteWithUndo = (list: typeof flows) => {
    const keys = list.map((f) => f.key)
    setErr(null)
    stopChoosing()
    setHidden((h) => new Set([...h, ...keys]))
    const unhide = () => setHidden((h) => { const n = new Set(h); keys.forEach((k) => n.delete(k)); return n })
    undoToast(list.length === 1 ? `Deleted “${list[0].name}”` : `Deleted ${list.length} agents`, {
      undo: unhide,
      commit: async () => {
        const failed: string[] = []
        for (const f of list) {
          const r = unwire(await deleteFlow({ data: { key: f.key } }))
          if (!r.ok) failed.push(`${f.name}: ${r.reason}`)
        }
        if (failed.length) setErr(`${failed.length} couldn’t be deleted. ${failed.join(' · ')}`)
        await router.invalidate()
        unhide()
      },
    })
  }
  const askDelete = (f: (typeof flows)[number]) => (inUse(f) ? setConfirm(f.key) : deleteWithUndo([f]))
  const askDeletePicked = () => (pickedFlows.some(inUse) ? setBulkDel(true) : deleteWithUndo(pickedFlows))
  const confirming = flows.find((f) => f.key === confirm)

  const live = flows.filter((f) => statusOf(f).id === 'live').length
  const row = (f: FlowSummary) => {
    const st = statusOf(f)
    const step = nextStepOf(f)
    const on = picked.has(f.key)
    const [first, ...others] = f.connections
    return (
      <li key={f.key} className={`db-agentrow${on ? ' is-picked' : ''}`} {...rowLink(() => (choosing ? toggle(f.key) : navigate({ to: '/dashboard/flows/$flowId', params: { flowId: f.key } })))}>
        {choosing
          ? <label className="db-agentrow-tick"><input type="checkbox" checked={on} onChange={() => toggle(f.key)} aria-label={`Choose ${f.name}`} /><AgentPic id={f.key} face={f.face} />{on && <span aria-hidden><CheckIcon size={24} /></span>}</label>
          : <AgentPic id={f.key} face={f.face} />}
        <span className="db-agentrow-name">
          <Link to="/dashboard/flows/$flowId" params={{ flowId: f.key }} title={f.name}>{f.name}</Link>
          <small className={f.error ? 'is-err' : undefined}>{f.error ?? `${KIND_LABEL[f.kind]}${f.owner ? `, ${f.owner}’s` : ''}`}</small>
        </span>
        <span className="db-agentrow-state"><span className={`db-state is-${st.id}`}>{st.label}</span><small suppressHydrationWarning>{st.why}</small></span>
        <span className="db-agentrow-days"><Spark days={f.days} /></span>
        <small className="db-agentrow-where">{first ? <>{first.label}{others.length > 0 && <span title={others.map((c) => c.label).join(', ')}>, and {others.length} more</span>}</> : 'Not connected'}</small>
        {!choosing && (
          <span className="db-btngroup" role="group" aria-label={`${f.name}: what to do`}>
            <Link to={(step.to === 'test' ? '/dashboard/flows/$flowId/test' : '/dashboard/flows/$flowId') as '/dashboard/flows/$flowId'} params={{ flowId: f.key }} search={step.to === 'last' ? { session: 'last' } : {}} className="db-gbtn">{step.label}</Link>
            <MoreMenu label={`More for ${f.name}`}>
              {step.to !== 'test' && <MenuButton icon={<MicIcon size={20} />} onClick={() => navigate({ to: '/dashboard/flows/$flowId/test', params: { flowId: f.key } })}>Talk to it</MenuButton>}
              {labs && <MenuButton icon={<Share2Icon size={20} />} onClick={() => setSharing(f)}>Share</MenuButton>}
              <MenuCopy icon={<CopyIcon size={20} />} text={f.key}>Copy its key</MenuCopy>
              <MenuButton icon={<CopyPlusIcon size={20} />} onClick={() => void duplicate(f.key)}>Duplicate</MenuButton>
              <MenuButton danger icon={<Trash2Icon size={20} />} onClick={() => askDelete(f)}>Delete</MenuButton>
            </MoreMenu>
          </span>
        )}
      </li>
    )
  }

  return (
    <div className="db-page">
      <header className="db-pagehead">
        <div>
          <h1 className="db-h1">Agents</h1>
          {res.ok && everything.length > 0 && <p className="db-sub">{live} live, {flows.length - live} waiting for you</p>}
        </div>
      </header>

      {err && <Notice kind="err">{err}</Notice>}
      {!res.ok && <Notice kind="err">{res.reason}</Notice>}

      {!res.ok ? null : !everything.length ? (
        <section className="db-first">
          <h2 className="db-h2">Make your first agent</h2>
          <p className="db-muted">An agent is a voice: what it says, how it sounds and where people reach it. Start from one of these and change anything later.</p>
          <div className="db-examples is-grid">
            {[...OFFERED_TEMPLATES.filter((t) => t.id === 'blank'), ...OFFERED_TEMPLATES.filter((t) => t.id !== 'blank')].map((t) => (
              <button key={t.id} className="db-example" onClick={() => { setTemplate(t.id); setName(t.name); setCreating(true) }}>
                <span><b>{t.name}</b><small>{t.blurb}</small></span>
                <PlusIcon size={20} />
              </button>
            ))}
          </div>
          <button type="button" className="db-btn" onClick={startImport}><UploadIcon size={20} />Import one you exported</button>
        </section>
      ) : (
        <>
          <div className="db-finder" role="group" aria-label="Find and add agents">
            <TableSearch value={q} onChange={setQ} placeholder={`Search ${flows.length} agent${flows.length === 1 ? '' : 's'}`} />
            {hasOthers && <TableFilter label="Whose agents" sort value={scope} options={SCOPES} onChange={setScope} />}
            <span className="db-finder-set" role="group" aria-label="State">
              {STATES.map((x) => <button key={x.value} type="button" className={`db-gbtn${activity === x.value ? ' is-sel' : ''}`} aria-pressed={activity === x.value} onClick={() => setActivity(x.value)}>{x.label}</button>)}
            </span>
            <TableFilter label="Connection" value={link} options={LINKS} onChange={setLink} />
            <TableFilter label="Sort" sort value={sort} options={SORTS} onChange={setSort} />
            <MoreMenu label="More for agents">
              <MenuButton icon={<UploadIcon size={20} />} onClick={startImport}>Import</MenuButton>
              <MenuButton icon={<ListChecksIcon size={20} />} onClick={() => setChoosing(true)}>Choose several</MenuButton>
            </MoreMenu>
            <button type="button" className="db-gbtn is-lead" onClick={() => setCreating(true)}><PlusIcon size={20} />New agent</button>
          </div>
          {!groups.length && (
            <EmptyState title="No agent matches" text="Try another name, or clear the filters.">
              <button type="button" className="db-btn" onClick={() => { setQ(''); setLink('all'); setActivity('all') }}>Clear the filters</button>
            </EmptyState>
          )}
          {groups.map((g) => <Group key={g.title} title={g.title} list={g.list} row={row} />)}
        </>
      )}

      {choosing && (
        <div className="db-savebar" role="region" aria-label="Chosen agents">
          <span className="db-savemsg" role="status">{working ?? (picked.size ? `${picked.size} chosen` : 'Choose the agents to export or delete')}</span>
          <span className="db-btngroup" role="group">
            <button type="button" className="db-gbtn" disabled={!!working} onClick={stopChoosing}>Done</button>
            {picked.size > 0 && <>
              <button type="button" className="db-gbtn is-danger" disabled={!!working} onClick={askDeletePicked}><Trash2Icon size={20} />Delete</button>
              <button type="button" className="db-gbtn is-lead" disabled={!!working} onClick={exportPicked}><DownloadIcon size={20} />Export</button>
            </>}
          </span>
        </div>
      )}

      {bulk && <MultiImportDialog onCreate={importOne} onClose={() => setBulk(false)} onDone={() => router.invalidate()} />}
      {importing && (
        <ImportDialog sub="Start a new agent from one you exported." done="" onClose={() => setImporting(false)}
          onImport={(wf) => { setImported(wf); setTemplate(IMPORT); if (!name.trim()) setName('Imported agent'); setCreating(true) }} />
      )}
      {exporting && <ExportDialog workflow={exporting.workflow} data={exporting.data} title={exporting.name} onClose={() => setExporting(null)} />}

      {sharing && <ShareAgent agent={sharing} onClose={() => setSharing(null)} />}
      <DeleteFlowDialog name={confirming?.name ?? ''} open={!!confirming} onOpenChange={(o) => !o && setConfirm(null)}
        onDelete={() => remove(confirm!)} />

      {bulkDel && (
        <Dialog title={`Delete ${pickedFlows.length} agent${pickedFlows.length === 1 ? '' : 's'}?`} sub="Their keys stop working right away. This can’t be undone." onClose={() => setBulkDel(false)}>
          <ul className="db-bulklist">{pickedFlows.map((f) => <li key={f.key}>{f.name}</li>)}</ul>
          <div className="db-btngroup db-dialog-split is-two" role="group">
            <button type="button" className="db-gbtn" onClick={() => setBulkDel(false)}>Keep them</button>
            <button type="button" className="db-gbtn is-danger" onClick={deletePicked}>Delete {pickedFlows.length}</button>
          </div>
        </Dialog>
      )}

      {creating && (
        <Dialog wide title="New agent" onClose={() => setCreating(false)}>
          <label className={`db-field db-newname${nameErr ? ' has-err' : ''}`}>
            <span className="db-flabel">Name</span>
            <input className="db-in db-in-lg" autoFocus placeholder="e.g. Clinic front desk" value={name} aria-invalid={nameErr}
              onChange={(e) => { setName(e.target.value); setNameErr(false) }} onKeyDown={(e) => e.key === 'Enter' && create()} />
            {nameErr && <em className="db-fielderr">Give it a name first.</em>}
          </label>
          {/* Connected options, one question: what should it do. The first is the default; Import is last, for people who have a file. */}
          <span className="db-flabel db-tpllabel" id="start-from">Start from</span>
          <div className="db-tplgroup" role="radiogroup" aria-labelledby="start-from">
            {OFFERED_TEMPLATES.map((t) => (
              <button key={t.id} type="button" role="radio" aria-checked={template === t.id} className={`db-tplcell${template === t.id ? ' is-on' : ''}`} onClick={() => pickTemplate(t.id)}>
                <span className="db-tplcell-text"><b>{t.name}</b><span>{t.blurb}</span></span>
                {template === t.id && <Icon name="check" size={20} />}
              </button>
            ))}
          </div>
          {imported && template === IMPORT && (
            <p className="db-importnote">Starting from the file you imported: {Object.keys(imported.nodes ?? {}).length} steps. Pick a template above to use that instead.</p>
          )}
          {/* One joined row: Import 25%, Cancel 25%, Create 50%. The finishing action is the widest and last. */}
          <div className="db-btngroup db-dialog-split" role="group">
            <button type="button" className={`db-gbtn${template === IMPORT ? ' is-on' : ''}`} disabled={busy} onClick={() => setImporting(true)}>
              <UploadIcon size={18} />{imported ? 'Replace file' : 'Import one'}
            </button>
            <button type="button" className="db-gbtn" disabled={busy} onClick={() => setCreating(false)}>Cancel</button>
            <button type="button" className="db-gbtn is-lead" disabled={busy} onClick={create}>{busy ? 'Creating…' : 'Create agent'}</button>
          </div>
        </Dialog>
      )}
    </div>
  )
}

/** Agents in one state. Long lists show the first dozen and say how many there are. */
function Group({ title, list, row }: { title: string; list: FlowSummary[]; row: (f: FlowSummary) => React.ReactNode }) {
  const [n, setN] = useState(12)
  return (
    <section>
      <h2 className="db-h2 db-grouptitle">{title}</h2>
      <ul className="db-rows">{list.slice(0, n).map(row)}</ul>
      {list.length > n && <button type="button" className="db-btn db-rows-more" onClick={() => setN(n + 24)}>Show {Math.min(24, list.length - n)} more of {list.length}</button>}
    </section>
  )
}

const KIND_LABEL: Record<FlowSummary['kind'], string> = { avatar: 'Talking avatar', phone: 'Phone agent', voice: 'Voice agent' }

const SCOPES = [{ value: 'mine', label: 'My agents' }, { value: 'all', label: 'Everyone’s' }]
