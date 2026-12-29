import { MoreMenu, MenuButton } from '#/components/dashboard/MoreMenu'
import { TableSearch } from '#/components/dashboard/TableCard'
import { MoreList, matching } from '#/components/dashboard/MoreList'
import { When } from '#/components/dashboard/When'
import { plural, num } from '#/lib/dashboard/format'
import { createFileRoute, useRouter } from '@tanstack/react-router'
import { ChevronDownIcon, ExternalLinkIcon, FileUpIcon, PencilIcon, PlusIcon, RotateCwIcon, SlidersHorizontalIcon, Trash2Icon } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import { DropZone, Dropdown, Label } from '#/components/dashboard/controls'
import Icon from '#/components/dashboard/Icon'
import { Dialog, DialogActions, Notice, Toggle } from '#/components/dashboard/ui'
import { unwire } from '#/lib/dashboard/client'
import type { Account, KbDocument, KbSettings, KnowledgeBase } from '#/lib/dashboard/types'
import { getAccount } from '#/server/dashboard/api'
import { documentLink, knowledgeOp } from '#/server/dashboard/knowledge'

export const Route = createFileRoute('/dashboard/knowledge')({
  staleTime: 30_000,
  loader: async () => unwire<Account>(await getAccount()),
  component: Knowledge,
})

// The embedding models the backend can build vectors with (models/embeddings EMBEDDING_MODELS).
const MODELS = [
  { value: 'all-minilm-l6-v2', label: 'MiniLM', hint: 'default' },
  { value: 'bge', label: 'BGE' },
  { value: 'gemma', label: 'Gemma' },
  { value: 'bart', label: 'BART' },
  { value: 'openai', label: 'OpenAI' },
]
const modelLabel = (m?: string) => MODELS.find((x) => x.value === (m || 'all-minilm-l6-v2'))?.label ?? m ?? 'MiniLM'

// The backend's chunking defaults and limits (KnowledgeBaseSettings).
const CHUNK = { def: 500, min: 200, max: 2000 }
const OVERLAP_DEF = 100
/** Why these settings can't be saved, or '' when they can. Overlap is at most half the chunk size. */
const settingsError = (s: KbSettings) => {
  const size = s.chunk_size ?? CHUNK.def
  if (s.chunk_size != null && (s.chunk_size < CHUNK.min || s.chunk_size > CHUNK.max)) return `Piece length must be ${CHUNK.min} to ${num(CHUNK.max)} characters.`
  if (s.overlap != null && (s.overlap < 0 || s.overlap > size / 2)) return `Shared text must be 0 to ${num(Math.floor(size / 2))} characters, half the piece length.`
  return ''
}
const sum = (docs: KbDocument[], k: 'pages' | 'chunks') => docs.reduce((n, d) => n + d[k], 0)

type Dlg = { kind: 'create' } | { kind: 'add' | 'rename' | 'delete' | 'settings'; kb: KnowledgeBase } | { kind: 'deleteDoc'; doc: KbDocument }

function Knowledge() {
  const res = Route.useLoaderData()
  const router = useRouter()
  const kbs = res.ok ? res.data.knowledge : []
  const [q, setQ] = useState('')
  const found = matching(kbs, q, (kb) => `${kb.name} ${kb.documents.map((d) => d.filename).join(' ')}`)
  // One alone is open; with more, each opens when it is clicked.
  const [open, setOpen] = useState<Set<string>>(new Set())
  const toggle = (id: string) => setOpen((o) => { const n = new Set(o); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const [dlg, setDlg] = useState<Dlg | null>(null)
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)
  const replaceFor = useRef<KbDocument | null>(null)
  const replacePick = useRef<HTMLInputElement>(null)

  // While any document is processing, read the rows again every 3 s; stop once none are.
  const processing = kbs.some((kb) => kb.documents.some((d) => d.status === 'processing'))
  useEffect(() => {
    if (!processing) return
    const t = setInterval(() => router.invalidate(), 3000)
    return () => clearInterval(t)
  }, [processing, router])

  const run = async (op: object) => {
    const r = unwire(await knowledgeOp({ data: { op: JSON.stringify(op) } }))
    if (!r.ok) { setMsg({ kind: 'err', text: r.reason }); await router.invalidate(); return false }
    setMsg(null)
    await router.invalidate()
    return true
  }
  const close = () => setDlg(null)

  const read = async (doc: KbDocument) => {
    // A fresh signed link each time (valid for an hour); never kept.
    const r = unwire<string>(await documentLink({ data: { doc: doc.id } }))
    if (r.ok) window.open(r.data, '_blank', 'noopener')
    else setMsg({ kind: 'err', text: r.reason })
  }
  const replace = async (file: File) => {
    const doc = replaceFor.current
    replaceFor.current = null
    if (!doc) return
    const form = new FormData()
    form.set('doc', doc.id)
    form.set('file', file)
    const r = await fetch('/api/knowledge', { method: 'PUT', body: form }).then((x) => x.json()).catch((e) => ({ ok: false, reason: String(e) }))
    setMsg(r.ok ? null : { kind: 'err', text: `${file.name}: ${r.reason}` })
    await router.invalidate()
  }

  return (
    <div className="db-page">
      <header className="db-pagehead">
        <div>
          <h1 className="db-h1">Knowledge</h1>
          <p className="db-sub">PDFs your agent can look things up in. Add a “Look up knowledge” step to what an agent says, and saving connects the two.</p>
        </div>
        {kbs.length > 0 && <button type="button" className="db-btn db-primary" onClick={() => setDlg({ kind: 'create' })}><PlusIcon size={20} />New knowledge base</button>}
      </header>
      {!res.ok && <Notice kind="err">{res.reason}</Notice>}
      {msg && <Notice kind={msg.kind}>{msg.text}</Notice>}

      {res.ok && !kbs.length && (
        <div className="db-emptystate">
          <span className="db-emptystate-icon"><Icon name="book" size={28} /></span>
          <b>No knowledge yet</b>
          <span>Create a knowledge base, then add your FAQs, brochures or price lists as PDFs.</span>
          <button className="db-btn db-primary" onClick={() => setDlg({ kind: 'create' })}>New knowledge base</button>
        </div>
      )}

      <input ref={replacePick} type="file" accept=".pdf,application/pdf" hidden
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void replace(f) }} />

      {kbs.length > 1 && <div className="db-finder"><TableSearch value={q} onChange={setQ} placeholder={`Search ${plural(kbs.length, 'knowledge base')} and their files`} /></div>}
      {q && !found.length && <p className="db-muted">Nothing matches. Try part of a file’s name.</p>}
      <MoreList items={found} as="div" className="db-kblist">{(kb) => (
        <Base key={kb.id} kb={kb} find={q} open={kbs.length === 1 || open.has(kb.id)} fixed={kbs.length === 1} onToggle={() => toggle(kb.id)} onAsk={setDlg}
          onRead={read} onRetry={(d) => void run({ op: 'retryDocument', doc: d.id })} onReplace={(d) => { replaceFor.current = d; replacePick.current?.click() }} />
      )}</MoreList>

      {dlg?.kind === 'create' && <CreateDialog onClose={close}
        onSave={async (name, model, settings) => { if (await run({ op: 'create', name, model, settings })) close() }} />}
      {dlg?.kind === 'rename' && <NameDialog title={`Rename ${dlg.kb.name}`} initial={dlg.kb.name} onClose={close}
        onSave={async (name) => { if (await run({ op: 'rename', id: dlg.kb.id, name })) close() }} />}
      {dlg?.kind === 'settings' && <SettingsDialog kb={dlg.kb} onClose={close}
        onSave={async (settings) => { if (await run({ op: 'settings', id: dlg.kb.id, settings })) close() }} />}
      {dlg?.kind === 'delete' && (
        <Confirm title={`Delete ${dlg.kb.name}?`} text="Its PDFs are removed, and every agent that uses it loses it. This can’t be undone." onClose={close}
          onConfirm={async () => { if (await run({ op: 'delete', id: dlg.kb.id })) { close(); setMsg({ kind: 'ok', text: `Deleted “${dlg.kb.name}”.` }) } }} />
      )}
      {dlg?.kind === 'deleteDoc' && (
        <Confirm title={`Delete ${dlg.doc.filename}?`} text="Agents can no longer look things up in it. The original file is deleted too." onClose={close}
          onConfirm={async () => { if (await run({ op: 'deleteDocument', doc: dlg.doc.id })) close() }} />
      )}
      {dlg?.kind === 'add' && <AddFiles kb={dlg.kb} onClose={close}
        onDone={async (errors) => { close(); setMsg(errors.length ? { kind: 'err', text: errors.join(' ') } : null); await router.invalidate() }} />}
    </div>
  )
}

/** One knowledge base: a line that says what is in it, and its files once it is open. */
function Base({ kb, find, open, fixed, onToggle, onAsk, onRead, onRetry, onReplace }: {
  kb: KnowledgeBase
  find: string
  open: boolean
  /** The only one: always open. */
  fixed: boolean
  onToggle: () => void
  onAsk: (d: Dlg) => void
  onRead: (d: KbDocument) => void
  onRetry: (d: KbDocument) => void
  onReplace: (d: KbDocument) => void
}) {
  const docs = kb.documents
  // Found by a file's name: show those files, already open.
  const hits = find.trim() ? matching(docs, find, (d) => d.filename) : []
  const shown = hits.length ? hits : docs
  const isOpen = open || hits.length > 0
  const reading = docs.filter((d) => d.status === 'processing').length
  const failed = docs.filter((d) => d.status === 'failed').length
  const about = (
    <>
      <span className="db-kb-icon"><Icon name="book" size={22} /></span>
      <span className="db-kb-title">
        <b className="db-name" title={kb.name}>{kb.name}</b>
        <span>{docs.length ? `${plural(docs.length, 'PDF')}, ${plural(sum(docs, 'pages'), 'page')}` : 'Empty'}</span>
      </span>
      {reading > 0 && <span className="db-pill is-indexing db-pill-busy"><span className="db-spin" aria-hidden />Reading {num(reading)}</span>}
      {failed > 0 && <span className="db-pill is-failed">{num(failed)} couldn’t be read</span>}
    </>
  )
  return (
    <section className={`db-kb${isOpen ? ' is-open' : ''}`}>
      <div className="db-kb-head">
        {fixed ? <div className="db-kb-open">{about}</div>
          : <button type="button" className="db-kb-open" aria-expanded={isOpen} onClick={onToggle}>{about}<ChevronDownIcon size={22} className="db-kb-chev" /></button>}
        <span className="db-btngroup" role="group" aria-label={`${kb.name}: what to do`}>
          <button type="button" className="db-gbtn" onClick={() => onAsk({ kind: 'add', kb })}><PlusIcon size={20} />Add PDFs</button>
          <MoreMenu label={`More for ${kb.name}`}>
            <MenuButton icon={<PencilIcon size={20} />} onClick={() => onAsk({ kind: 'rename', kb })}>Rename</MenuButton>
            <MenuButton icon={<SlidersHorizontalIcon size={20} />} onClick={() => onAsk({ kind: 'settings', kb })}>How PDFs are read</MenuButton>
            <MenuButton danger icon={<Trash2Icon size={20} />} onClick={() => onAsk({ kind: 'delete', kb })}>Delete</MenuButton>
          </MoreMenu>
        </span>
      </div>
      {isOpen && (docs.length ? (
        <div className="db-sources">
          <MoreList key={String(hits.length > 0)} items={shown} as="div" className="db-sources-list" first={8}>{(d) => (
            <div key={d.id} className="db-source">
              <span className="db-source-text">
                <b className="db-name" title={d.filename}>{d.filename}</b>
                <span className={d.status === 'failed' ? 'db-err-text' : undefined}>
                  {d.status === 'processing' ? 'Reading it now…' : d.status === 'failed' ? `Couldn’t be read. ${d.error || 'Try again, or replace it.'}`
                    : <>{plural(d.pages, 'page')}, added <When day at={d.created_at} />{d.images_skipped > 0 && `. ${plural(d.images_skipped, 'picture')} in it can’t be searched yet`}</>}
                </span>
              </span>
              {d.status === 'failed' && <button type="button" className="db-btn db-btn-sm" onClick={() => onRetry(d)}><RotateCwIcon size={18} />Try again</button>}
              <MoreMenu label={`More for ${d.filename}`} className="db-iconbtn">
                <MenuButton icon={<ExternalLinkIcon size={20} />} onClick={() => onRead(d)}>Open the PDF</MenuButton>
                <MenuButton icon={<FileUpIcon size={20} />} disabled={d.status === 'processing'} onClick={() => onReplace(d)}>Replace with a new version</MenuButton>
                <MenuButton danger icon={<Trash2Icon size={20} />} onClick={() => onAsk({ kind: 'deleteDoc', doc: d })}>Delete</MenuButton>
              </MoreMenu>
            </div>
          )}</MoreList>
        </div>
      ) : (
        <button type="button" className="db-kb-empty" onClick={() => onAsk({ kind: 'add', kb })}><PlusIcon size={20} />Add the first PDF</button>
      ))}
    </section>
  )
}

/** Choices most people never need, folded away. */
function Advanced({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={`db-more${open ? ' is-open' : ''}`}>
      <button type="button" className="db-more-btn db-more-row" onClick={() => setOpen(!open)} aria-expanded={open}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m9 6 6 6-6 6" /></svg>
        Advanced
      </button>
      {open && <div className="db-adv">{children}</div>}
    </div>
  )
}

function Confirm({ title, text, onClose, onConfirm }: { title: string; text: string; onClose: () => void; onConfirm: () => Promise<void> }) {
  const [busy, setBusy] = useState(false)
  return (
    <Dialog title={title} onClose={onClose}>
      <p className="db-muted">{text}</p>
      <DialogActions danger onCancel={onClose} busy={busy} onAction={async () => { setBusy(true); await onConfirm(); setBusy(false) }} action={busy ? 'Deleting…' : 'Delete'} />
    </Dialog>
  )
}

function NameDialog({ title, initial = '', onClose, onSave }: { title: string; initial?: string; onClose: () => void; onSave: (name: string) => Promise<void> }) {
  const [name, setName] = useState(initial)
  const [busy, setBusy] = useState(false)
  const save = async () => { if (!name.trim() || busy) return; setBusy(true); await onSave(name.trim()); setBusy(false) }
  return (
    <Dialog title={title} onClose={onClose}>
      <label className="db-field">
        <Label info="Only you see this. Pick something that says what’s inside.">Name</Label>
        <input className="db-in db-in-lg" autoFocus placeholder="e.g. Product FAQ" value={name} onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && save()} />
      </label>
      <DialogActions onCancel={onClose} busy={busy} disabled={!name.trim()} onAction={save} action={busy ? 'Saving…' : 'Save'} />
    </Dialog>
  )
}

/** Chunk size and overlap as one joined pair. Empty fields fall back to `base`. */
function ChunkFields({ value, base, onChange }: { value: KbSettings; base: KbSettings; onChange: (s: KbSettings) => void }) {
  const typed = (v: string) => (v.trim() === '' ? undefined : Math.round(Number(v)))
  return (
    <div className="db-fgroup db-chunkpair">
      <label className="db-fcell">
        <Label info={`PDFs are cut into pieces so the right one can be found (chunk size). ${CHUNK.min} to ${num(CHUNK.max)} characters. Shorter pieces are more exact; longer ones keep more of what is around them.`}>Piece length</Label>
        <input className="db-in" type="number" min={CHUNK.min} max={CHUNK.max} placeholder={String(base.chunk_size ?? CHUNK.def)}
          value={value.chunk_size ?? ''} onChange={(e) => onChange({ ...value, chunk_size: typed(e.target.value) })} />
      </label>
      <label className="db-fcell">
        <Label info="Characters each piece repeats from the one before it, so a sentence cut at the edge still reads whole (overlap). At most half the piece length.">Shared text</Label>
        <input className="db-in" type="number" min={0} placeholder={String(base.overlap ?? OVERLAP_DEF)}
          value={value.overlap ?? ''} onChange={(e) => onChange({ ...value, overlap: typed(e.target.value) })} />
      </label>
    </div>
  )
}
/** Only the fields that were filled in. */
const filled = (s: KbSettings): KbSettings => Object.fromEntries(Object.entries(s).filter(([, v]) => v != null && !Number.isNaN(v)))

function CreateDialog({ onClose, onSave }: { onClose: () => void; onSave: (name: string, model: string, settings: KbSettings) => Promise<void> }) {
  const [name, setName] = useState('')
  const [model, setModel] = useState(MODELS[0].value)
  const [chunks, setChunks] = useState<KbSettings>({})
  const [busy, setBusy] = useState(false)
  const err = settingsError(filled(chunks))
  const save = async () => { if (!name.trim() || busy || err) return; setBusy(true); await onSave(name.trim(), model, filled(chunks)); setBusy(false) }
  return (
    <Dialog title="New knowledge base" onClose={onClose}>
      <label className="db-field">
        <Label info="Only you see this. Pick something that says what’s inside.">Name</Label>
        <input className="db-in db-in-lg" autoFocus placeholder="e.g. Product FAQ" value={name} onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && save()} />
      </label>
      <Advanced>
        <div className="db-field">
          <Label info="The model that compares a question with your PDFs (the embedding model). The first one suits most people.">Search model</Label>
          <Dropdown value={model} options={MODELS} onChange={setModel} aria-label="Search model" />
          <span className="db-hint"><Icon name="lock" size={13} /> This can’t be changed later.</span>
        </div>
        <div className="db-field">
          <ChunkFields value={chunks} base={{}} onChange={setChunks} />
          {err && <span className="db-hint is-err">{err}</span>}
        </div>
      </Advanced>
      <DialogActions onCancel={onClose} busy={busy} disabled={!name.trim() || !!err} onAction={save} action={busy ? 'Creating…' : 'Create'} />
    </Dialog>
  )
}

function SettingsDialog({ kb, onClose, onSave }: { kb: KnowledgeBase; onClose: () => void; onSave: (s: KbSettings) => Promise<void> }) {
  const [chunks, setChunks] = useState<KbSettings>({ chunk_size: kb.settings.chunk_size, overlap: kb.settings.overlap })
  const [busy, setBusy] = useState(false)
  const err = settingsError(filled(chunks))
  return (
    <Dialog title={`How PDFs in ${kb.name} are read`} onClose={onClose}>
      <div className="db-field">
        <ChunkFields value={chunks} base={{}} onChange={setChunks} />
        {err ? <span className="db-hint is-err">{err}</span> : <span className="db-hint">Used for PDFs you add or replace from now on. The ones already here stay as they are.</span>}
      </div>
      <p className="db-muted">Search model: {modelLabel(kb.model)}. It was set when this was made and can’t be changed.</p>
      <div className="db-knobs">
        <div className="db-knob-row">
          <Label info="Describes the pictures in a PDF so they can be searched too.">Read pictures <span className="db-soon">Coming soon</span></Label>
          <div className="db-knob-ctl"><Toggle on={false} disabled onChange={() => {}} /></div>
        </div>
      </div>
      <DialogActions onCancel={onClose} busy={busy} disabled={!!err} onAction={async () => { setBusy(true); await onSave(filled(chunks)); setBusy(false) }} action={busy ? 'Saving…' : 'Save'} />
    </Dialog>
  )
}

const MAX_BYTES = 50 * 1024 * 1024

function AddFiles({ kb, onClose, onDone }: { kb: KnowledgeBase; onClose: () => void; onDone: (errors: string[]) => void }) {
  const [files, setFiles] = useState<File[]>([])
  const [chunks, setChunks] = useState<KbSettings>({})
  const [meta, setMeta] = useState<{ k: string; v: string }[]>([])
  const [busy, setBusy] = useState(false)
  const err = settingsError(filled({ ...kb.settings, ...filled(chunks) }))

  const pick = (list: File[]) => setFiles((cur) => [...cur, ...list.filter((x) => /\.pdf$/i.test(x.name) && x.size <= MAX_BYTES && !cur.some((c) => c.name === x.name))])
  const tooBig = (list: File[]) => list.filter((x) => x.size > MAX_BYTES).map((x) => x.name)
  const [skipped, setSkipped] = useState<string[]>([])

  // Each upload returns at once with the document processing; the rows show the rest.
  const add = async () => {
    setBusy(true)
    const settings = filled(chunks)
    const metadata = Object.fromEntries(meta.filter((m) => m.k.trim()).map((m) => [m.k.trim(), m.v]))
    const errors: string[] = []
    for (const f of files) {
      const form = new FormData()
      form.set('kb', kb.id)
      form.set('file', f)
      if (Object.keys(settings).length) form.set('settings', JSON.stringify(settings))
      if (Object.keys(metadata).length) form.set('metadata', JSON.stringify(metadata))
      const r = await fetch('/api/knowledge', { method: 'POST', body: form }).then((x) => x.json()).catch((e) => ({ ok: false, reason: String(e) }))
      if (!r.ok) errors.push(`${f.name}: ${r.reason}`)
    }
    setBusy(false)
    onDone(errors)
  }

  return (
    <Dialog title={`Add to ${kb.name}`} onClose={() => !busy && onClose()}>
      <DropZone accept=".pdf,application/pdf" multiple title="Drop PDFs here" hint="PDF · up to 50 MB each"
        onFiles={(f) => { setSkipped(tooBig(f)); pick(f) }} />
      {skipped.length > 0 && <span className="db-hint is-err">Over 50 MB, left out: {skipped.join(', ')}</span>}
      {files.length > 0 && (
        <div className="db-sources db-pickedfiles">
          {files.map((f) => (
            <div key={f.name} className="db-source">
              <span className="db-source-icon"><Icon name="book" size={17} /></span>
              <span className="db-source-text"><b>{f.name}</b><span>{(f.size / 1024 / 1024).toFixed(1)} MB</span></span>
              {!busy && <button className="db-iconbtn" aria-label={`Remove ${f.name}`} onClick={() => setFiles(files.filter((x) => x !== f))}><Icon name="close" size={16} /></button>}
            </div>
          ))}
        </div>
      )}

      <Advanced>
            <div className="db-field">
              <ChunkFields value={chunks} base={kb.settings} onChange={setChunks} />
              {err && <span className="db-hint is-err">{err}</span>}
            </div>
            <div className="db-field">
              <Label info="Your own labels, kept with these PDFs, e.g. branch = Rambagh. A “Look up knowledge” step can use them to search only some PDFs.">Labels</Label>
              {meta.map((m, i) => (
                <div key={i} className="db-fgroup db-metarow">
                  <label className="db-fcell"><input className="db-in" placeholder="key" value={m.k} onChange={(e) => setMeta(meta.map((x, j) => (j === i ? { ...x, k: e.target.value } : x)))} /></label>
                  <label className="db-fcell"><input className="db-in" placeholder="value" value={m.v} onChange={(e) => setMeta(meta.map((x, j) => (j === i ? { ...x, v: e.target.value } : x)))} /></label>
                  <span className="db-fcell is-narrow"><button type="button" className="db-iconbtn" aria-label="Remove" onClick={() => setMeta(meta.filter((_, j) => j !== i))}><Icon name="close" size={16} /></button></span>
                </div>
              ))}
              <button type="button" className="db-btn db-btn-sm db-btn-icon db-addmeta" onClick={() => setMeta([...meta, { k: '', v: '' }])}><Icon name="plus" size={15} />Add a label</button>
            </div>
      </Advanced>

      <DialogActions onCancel={onClose} busy={busy} disabled={!files.length || !!err} onAction={add} action={busy ? 'Uploading…' : 'Add'} />
    </Dialog>
  )
}
