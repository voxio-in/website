// Edits one listening or speaking setup. What people choose comes first and in plain words:
// the language, the voice (cards you can play) and its speed; or the languages it listens for and
// the words it must not miss. The company, the model and the timings are folded under "Exact
// settings". Keys the form doesn't list are kept as they are.

import { ChevronDownIcon, LayoutGridIcon, PauseIcon, PlayIcon } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import { PROVIDER_NOTES, STT_PROVIDERS, TTS_PROVIDERS, activeFields, providerFor, voiceFieldOf, type Option, type ProviderField } from '#/lib/dashboard/providers'
import type { ProviderConfig } from '#/lib/dashboard/types'
import SAMPLES from '#/lib/dashboard/voice-samples.json'
import { Dropdown, Label, NumberUnit, Slider, Tags } from './controls'
import { TableSearch } from './TableCard'
import { Toggle } from './ui'

const SPEED = new Set(['speed', 'pace', 'speaking-rate'])
const PLAIN: Record<string, string> = { language: 'People speak to it in', keyterm: 'Words it must never mishear' }

export default function ProviderEditor({ kind, value, onChange, children }: {
  kind: 'stt' | 'tts'
  value: ProviderConfig | null
  onChange: (v: ProviderConfig) => void
  /** More exact settings, shown inside the fold. */
  children?: ReactNode
}) {
  const list = kind === 'stt' ? STT_PROVIDERS : TTS_PROVIDERS
  // Nothing set yet: nothing is shown as chosen, and the companies are open to pick from.
  const unset = !value?.service
  const cfg = value ?? { service: list[0]!.service, ...list[0]!.defaults }
  const prov = providerFor(kind, cfg.service)
  const [more, setMore] = useState(unset || !prov)

  const set = (k: string, v: unknown) => {
    const next = { ...cfg }
    if (v === '' || v === undefined || (Array.isArray(v) && !v.length)) delete next[k]
    else next[k] = v
    // Turning speaker labels on starts with one speaker: the agent listens only to the first voice.
    if (k === 'enable-speaker-diarization' && cfg.service === 'soniox') {
      if (v === true) next['max-speakers'] ??= 1
      else delete next['max-speakers']
    }
    onChange(next)
  }

  const fields = prov && !unset ? activeFields(prov, cfg) : []
  const voice = kind === 'tts' && prov && !unset ? voiceFieldOf(prov, cfg) : undefined
  const language = fields.find((f) => f.key === 'language')
  const main = kind === 'tts' ? [voice, language, ...fields.filter((f) => SPEED.has(f.key))] : [language, fields.find((f) => f.key === 'keyterm')]
  const rest = fields.filter((f) => !main.includes(f))
  const speeds = kind === 'tts' ? fields.filter((f) => SPEED.has(f.key)) : []

  return (
    <div className="db-provider">
      {kind === 'tts' && language?.options && <LanguageTabs f={language} value={String(cfg.language ?? language.default ?? '')} onChange={(v) => set('language', v)} />}
      {voice?.options && <VoiceCards service={cfg.service} f={voice} value={String(cfg[voice.key] ?? voice.default ?? '')} onChange={(v) => set(voice.key, v)} />}
      {voice && !voice.options && <FieldCtl f={voice} value={cfg[voice.key]} onChange={(v) => set(voice.key, v)} />}
      {kind === 'tts' && language && !language.options && <FieldCtl f={language} value={cfg.language} onChange={(v) => set('language', v)} />}
      {speeds.map((f) => <FieldCtl key={f.key} f={f} value={cfg[f.key]} onChange={(v) => set(f.key, v)} row />)}
      {kind === 'stt' && main.map((f) => f && <FieldCtl key={f.key} f={{ ...f, label: PLAIN[f.key] ?? f.label }} value={cfg[f.key]} onChange={(v) => set(f.key, v)} />)}

      <div className={`db-exact${more ? ' is-open' : ''}`}>
        <button type="button" className="db-exact-btn" onClick={() => setMore(!more)} aria-expanded={more}>
          <span><b>Exact settings</b><small>{unset ? `Not set up yet. Pick a company to ${kind === 'stt' ? 'let your agent hear people' : 'give your agent a voice'}.` : `${prov?.label ?? cfg.service}. The company, the model and the timings.`}</small></span>
          <ChevronDownIcon size={22} />
        </button>
        {more && (
          <div className="db-exact-body">
            <div className="db-provtiles" role="radiogroup" aria-label="Company">
              {list.map((p) => {
                const on = !unset && p.service === cfg.service
                const note = PROVIDER_NOTES[kind][p.service]
                return (
                  <button key={p.service} type="button" role="radio" aria-checked={on} className={`db-provtile${on ? ' is-on' : ''}`}
                    onClick={() => !on && onChange({ service: p.service, ...p.defaults })}>
                    {/* The reason to pick it, then where it handles the audio. */}
                    <b>{p.label}</b>{note && <em>{note.best}</em>}
                    <span>{p.blurb}</span>
                    {note && <small>Audio processed in {note.region}</small>}
                  </button>
                )
              })}
              {!unset && !prov && <div className="db-provtile is-on"><b>{cfg.service}</b><span>Custom company</span></div>}
            </div>
            {rest.length > 0 && <FieldGroup fields={rest} cfg={cfg} set={set} />}
            {children}
          </div>
        )}
      </div>
    </div>
  )
}

/** The languages most agents speak, side by side; the rest in a list. */
function LanguageTabs({ f, value, onChange }: { f: ProviderField; value: string; onChange: (v: string) => void }) {
  const all = f.options ?? []
  const usual = all.filter((o) => /^(hi|en)(-IN)?$/.test(o.value))
  const now = all.find((o) => o.value === value)
  const near = now && !usual.includes(now) ? [now, ...usual] : usual
  return (
    <div className="db-langs" role="radiogroup" aria-label="It speaks">
      {near.map((o) => <button key={o.value} type="button" role="radio" aria-checked={o.value === value} className={`db-gbtn${o.value === value ? ' is-sel' : ''}`} onClick={() => onChange(o.value)}>{o.label}</button>)}
      {all.length > near.length && <Dropdown value={undefined} placeholder="More languages" options={all.filter((o) => !near.includes(o))} onChange={onChange} aria-label="More languages" />}
    </div>
  )
}

const FEW = 5
const hasSample = (service: string, voice: string) => ((SAMPLES as Record<string, string[]>)[service] ?? []).includes(voice)

/** Voices as cards. Choosing one plays it when there is a sample, so voices are compared by ear. */
function VoiceCards({ service, f, value, onChange }: { service: string; f: ProviderField; value: string; onChange: (v: string) => void }) {
  const all = f.options ?? []
  // The chosen one leads, and stays put while others are tried.
  const [lead, setLead] = useState(value)
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [playing, setPlaying] = useState<string | null>(null)
  const audio = useRef<HTMLAudioElement | null>(null)
  const stop = () => { audio.current?.pause(); audio.current = null; setPlaying(null) }
  useEffect(() => { setLead(value); stop() }, [service, f.key])
  useEffect(() => stop, [])

  const play = (v: string) => {
    stop()
    if (!hasSample(service, v)) return
    const a = new Audio(`/api/voice-sample?service=${encodeURIComponent(service)}&voice=${encodeURIComponent(v)}`)
    audio.current = a
    a.onended = () => setPlaying(null)
    setPlaying(v)
    a.play().catch(() => setPlaying(null))
  }
  const ordered = [...all.filter((o) => o.value === lead), ...all.filter((o) => o.value !== lead)]
  const needle = q.trim().toLowerCase()
  const few = ordered.slice(0, FEW)
  const now = all.find((o) => o.value === value)
  if (now && !few.includes(now)) few[FEW - 1] = now
  const shown = open ? ordered.filter((o) => !needle || `${o.label} ${o.hint ?? ''} ${o.info ?? ''}`.toLowerCase().split(/\W+/).some((w) => w.startsWith(needle)) || `${o.label} ${o.info ?? ''}`.toLowerCase().includes(needle)) : few
  const card = (o: Option) => {
    const on = o.value === value
    return (
      <div key={o.value} className={`db-voice${on ? ' is-on' : ''}`}>
        <button type="button" role="radio" aria-checked={on} onClick={() => { onChange(o.value); play(o.value) }}>
          <b>{o.label}</b><small>{o.info ?? o.hint ?? ''}</small>
        </button>
        {hasSample(service, o.value) && (
          <button type="button" className="db-voice-play" aria-label={playing === o.value ? `Stop ${o.label}` : `Play ${o.label}`} onClick={() => (playing === o.value ? stop() : play(o.value))}>
            {playing === o.value ? <PauseIcon size={20} /> : <PlayIcon size={20} />}
          </button>
        )}
      </div>
    )
  }
  return (
    <div className="db-voices">
      {open && all.length > 12 && <TableSearch value={q} onChange={setQ} placeholder="Search by name, or female, calm, deep" count={`${shown.length} of ${all.length}`} />}
      <div className={`db-voices-grid${open ? ' is-open' : ''}`} role="radiogroup" aria-label="Voice">
        {shown.map(card)}
        {all.length > FEW && !open && <button type="button" className="db-voice is-all" onClick={() => setOpen(true)}><LayoutGridIcon size={20} />See all {all.length}</button>}
        {open && !shown.length && <p className="db-muted">No voice matches.</p>}
      </div>
      {open && <button type="button" className="db-btn db-rows-more" onClick={() => { setOpen(false); setQ('') }}>Show fewer</button>}
    </div>
  )
}

/**
 * Fields as connected rows, like the Echobotics opening form: short fields share a row
 * (up to three), sliders go two to a row, tag lists take a whole row below. Each cell
 * gets round corners only where it touches the group's outer edge.
 */
function FieldGroup({ fields, cfg, set }: { fields: ProviderField[]; cfg: ProviderConfig; set: (k: string, v: unknown) => void }) {
  const size = (f: ProviderField) => (f.kind === 'tags' ? 'wide' : f.kind === 'slider' ? 'slider' : 'short')
  const MAX = { short: 3, slider: 2, wide: 1 } as const
  const rows: ProviderField[][] = []
  for (const f of fields) {
    const last = rows[rows.length - 1]
    if (last && size(last[0]) === size(f) && last.length < MAX[size(f)]) last.push(f)
    else rows.push([f])
  }
  return (
    <div className="db-fgroup">
      {rows.map((row, r) => (
        <div className="db-fgroup-row" key={r}>
          {row.map((f, c) => {
            const corner = [
              r === 0 && c === 0 ? 'tl' : '', r === 0 && c === row.length - 1 ? 'tr' : '',
              r === rows.length - 1 && c === 0 ? 'bl' : '', r === rows.length - 1 && c === row.length - 1 ? 'br' : '',
            ].filter(Boolean).join(' ')
            return <FieldCtl key={`${f.key}-${f.label}`} f={f} value={cfg[f.key]} onChange={(v) => set(f.key, v)} corner={corner} />
          })}
        </div>
      ))}
    </div>
  )
}

function FieldCtl({ f, value, onChange, corner, row }: { f: ProviderField; value: unknown; onChange: (v: unknown) => void; corner?: string; /** Name and control on one line. */ row?: boolean }) {
  const v = value ?? f.default
  const wide = f.kind === 'tags'
  return (
    <div className={`db-field db-fcell${wide ? ' is-wide' : ''}${f.kind === 'bool' ? ' is-inline' : ''}${row ? ' is-row' : ''}`} data-corner={corner || undefined}>
      <Label info={f.help}>{f.label}</Label>
      {f.kind === 'select' && <Dropdown value={v as string} options={f.options ?? []} onChange={onChange} aria-label={f.label} />}
      {f.kind === 'bool' && <Toggle on={!!v} onChange={onChange} />}
      {f.kind === 'slider' && <Slider value={Number(v ?? f.min ?? 0)} min={f.min ?? 0} max={f.max ?? 1} step={f.step ?? 0.1} unit={f.unit} onChange={onChange} />}
      {f.kind === 'number' && <NumberUnit value={v as number | undefined} unit={f.unit} min={f.min} max={f.max} step={f.step} onChange={onChange} />}
      {f.kind === 'text' && <input className="db-in" placeholder={f.placeholder} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} />}
      {f.kind === 'tags' && <Tags value={Array.isArray(value) ? value.map(String) : typeof value === 'string' && value ? [value] : []} placeholder={f.placeholder} onChange={onChange} />}
    </div>
  )
}
