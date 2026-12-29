import { CopyButton } from '#/components/dashboard/kit/ExpandButton'
import { undoToast } from '#/components/ui/halo-toast'
import { SegmentTabs } from '#/components/dashboard/kit/SegmentTabs'
import { MoreMenu, MenuButton, MenuCopy } from '#/components/dashboard/MoreMenu'
import { TableSearch } from '#/components/dashboard/TableCard'
import { MoreList, matching, SEARCH_FROM } from '#/components/dashboard/MoreList'
import { plural } from '#/lib/dashboard/format'
import { createFileRoute, useRouter } from '@tanstack/react-router'
import { CopyIcon, PencilIcon, PlusIcon, Trash2Icon } from 'lucide-react'
import { useState } from 'react'

import Icon from '#/components/dashboard/Icon'
import ProviderEditor from '#/components/dashboard/ProviderEditor'
import { Dialog, DialogActions, Notice, rowLink } from '#/components/dashboard/ui'
import { unwire } from '#/lib/dashboard/client'
import { STT_PROVIDERS, TTS_PROVIDERS, describe } from '#/lib/dashboard/providers'
import type { Account, VoicePreset } from '#/lib/dashboard/types'
import { accountOp, getAccount } from '#/server/dashboard/api'

export const Route = createFileRoute('/dashboard/voices')({
  staleTime: 30_000,
  loader: async () => unwire<Account>(await getAccount()),
  component: Voices,
})

const blank = (kind: 'stt' | 'tts'): VoicePreset => {
  const p = (kind === 'stt' ? STT_PROVIDERS : TTS_PROVIDERS)[0]
  return { id: '', name: '', kind, config: { service: p.service, ...p.defaults }, used_by: [] }
}

// Ready-made setups offered when a section is empty; picking one opens it in the editor.
const EXAMPLES: Record<'stt' | 'tts', { name: string; blurb: string; config: VoicePreset['config'] }[]> = {
  tts: [
    { name: 'Simran (Hinglish)', blurb: 'Warm Indian English and Hindi', config: { service: 'sarvam', voice: 'simran', language: 'en-IN' } },
    { name: 'Thalia (US English)', blurb: 'Clear, friendly American voice', config: { service: 'deepgram', model: 'aura-2-thalia-en' } },
  ],
  stt: [
    { name: 'Nova-3 Indian English', blurb: 'Fast, tuned for Indian accents', config: { service: 'deepgram-streaming', model: 'nova-3', language: 'en-IN' } },
    { name: 'Soniox Hindi + English', blurb: 'Understands callers switching languages', config: { service: 'soniox', language: ['hi', 'en'] } },
  ],
}

const KINDS = [
  { value: 'tts' as const, label: 'Speaking', sub: 'How your agents sound.', icon: 'bolt' as const, add: 'New speaking voice', none: 'No speaking voices yet' },
  { value: 'stt' as const, label: 'Listening', sub: 'How your agents understand callers.', icon: 'voice' as const, add: 'New listening setup', none: 'No listening setups yet' },
]

function Voices() {
  const res = Route.useLoaderData()
  const router = useRouter()
  const [edit, setEdit] = useState<VoicePreset | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [kind, setKind] = useState<'tts' | 'stt'>('tts')
  const [q, setQ] = useState('')
  const sec = KINDS.find((k) => k.value === kind)!
  // Deleted with Undo still pending: hidden at once, removed when the toast closes.
  const [gone, setGone] = useState<Set<string>>(new Set())
  const list = (res.ok ? res.data.voices : []).filter((v) => v.kind === kind && !gone.has(v.id))
  const found = matching(list, q, (v) => `${v.name} ${describe(v.config)}`)

  const run = async (op: object) => {
    const r = unwire(await accountOp({ data: { op: JSON.stringify(op) } }))
    if (!r.ok) { setErr(r.reason); return false }
    setErr(null)
    await router.invalidate()
    return true
  }

  const remove = (v: VoicePreset) => {
    const back = () => setGone((g) => { const n = new Set(g); n.delete(v.id); return n })
    setGone((g) => new Set(g).add(v.id))
    undoToast(`Deleted “${v.name}”`, { undo: back, commit: async () => { await run({ op: 'voice.delete', id: v.id }); back() } })
  }

  return (
    <div className="db-page">
      <header className="db-pagehead">
        <div>
          <h1 className="db-h1">Voices</h1>
          <p className="db-sub">Set a voice up once and use it in any agent. Changing it updates every agent that uses it.</p>
        </div>
        <button type="button" className="db-btn db-primary" onClick={() => setEdit(blank(kind))}><PlusIcon size={20} />{sec.add}</button>
      </header>
      {err && <Notice kind="err">{err}</Notice>}

      {!res.ok && <Notice kind="err">{res.reason}</Notice>}
      <div className="db-headrow">
        <SegmentTabs label="Kind of voice" value={kind} options={KINDS} onChange={(k) => { setKind(k); setQ('') }} />
        <p className="db-muted">{sec.sub}</p>
      </div>
      {list.length > SEARCH_FROM && <div className="db-finder"><TableSearch value={q} onChange={setQ} placeholder={`Search ${plural(list.length, 'voice')}`} /></div>}

      {!list.length ? (
        <div className="db-emptystate is-compact">
          <b>{sec.none}</b>
          <span>Start from one of these, or make your own with the button above.</span>
          <div className="db-examples">
            {EXAMPLES[kind].map((ex) => (
              <button key={ex.name} className="db-example" onClick={() => setEdit({ ...blank(kind), name: ex.name, config: structuredClone(ex.config) })}>
                <span className="db-example-icon"><Icon name={sec.icon} size={18} /></span>
                <span><b>{ex.name}</b><small>{ex.blurb}</small></span>
                <Icon name="plus" size={16} />
              </button>
            ))}
          </div>
        </div>
      ) : !found.length ? <p className="db-muted">No voice matches. Try another word.</p> : (
        <MoreList key={kind} items={found} as="div" className="db-voicegrid">{(v) => (
          <div key={v.id} className="db-voicecard" {...rowLink(() => setEdit(structuredClone(v)))}>
            <div className="db-voicecard-top">
              <b className="db-name" title={v.name}>{v.name}</b>
              <MoreMenu label={`More for ${v.name}`} className="db-iconbtn">
                <MenuButton icon={<PencilIcon size={20} />} onClick={() => setEdit(structuredClone(v))}>Edit</MenuButton>
                <MenuCopy icon={<CopyIcon size={20} />} text={() => JSON.stringify(v.config, null, 2)}>Copy as code</MenuCopy>
                {v.used_by.length ? <span className="db-menu-note">In use, so it can’t be deleted</span>
                  : <MenuButton danger icon={<Trash2Icon size={20} />} onClick={() => remove(v)}>Delete</MenuButton>}
              </MoreMenu>
            </div>
            <span className="db-muted db-name">{describe(v.config)}</span>
            <small className="db-voicecard-use">{v.used_by.length ? `Used by ${plural(v.used_by.length, 'agent')}` : 'Not used yet'}</small>
          </div>
        )}</MoreList>
      )}

      {edit && (
        <Dialog wide title={edit.id ? edit.name || 'Edit voice' : edit.kind === 'tts' ? 'New speaking voice' : 'New listening setup'}
          sub={edit.used_by.length ? `Used by ${plural(edit.used_by.length, 'agent')}. Saving updates all of them.` : undefined}
          onClose={() => setEdit(null)}>
          <label className="db-field">
            <span className="db-flabel">Name</span>
            <input className="db-in db-in-lg" autoFocus placeholder={edit.kind === 'tts' ? 'e.g. Simran, warm Hinglish' : 'e.g. Hindi + English'} value={edit.name}
              onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
          </label>
          <ProviderEditor kind={edit.kind} value={edit.config} onChange={(config) => setEdit({ ...edit, config })} />
          <DialogActions aside={<CopyButton text={() => JSON.stringify(edit.config, null, 2)} label="Copy config" />} onCancel={() => setEdit(null)} disabled={!edit.name.trim()} action="Save voice"
            onAction={async () => { if (await run({ op: 'voice.save', voice: edit })) setEdit(null) }} />
        </Dialog>
      )}
    </div>
  )
}
