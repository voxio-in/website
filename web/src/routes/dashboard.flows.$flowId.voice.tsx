import { Link, createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'

import { CopySettingsMenu } from '#/components/dashboard/kit/CopySettingsMenu'
import { KnobList } from '#/components/dashboard/KnobInput'
import ProviderEditor from '#/components/dashboard/ProviderEditor'
import { Notice, SaveBar, useDraft } from '#/components/dashboard/ui'
import { unwire } from '#/lib/dashboard/client'
import { knobsIn } from '#/lib/dashboard/knobs'
import { describe, languageNames, languagesOf } from '#/lib/dashboard/providers'
import type { Account, FlowDoc, VoicePreset } from '#/lib/dashboard/types'
import { getAccount } from '#/server/dashboard/api'

export const Route = createFileRoute('/dashboard/flows/$flowId/voice')({
  staleTime: 30_000,
  pendingMs: 800,
  loader: async () => unwire<Account>(await getAccount()),
  component: VoiceTab,
})

// Speaking first: people decide how their agent sounds before how it hears (mindsets/voxio-users.md).
const SECTIONS = {
  tts: { title: 'How it sounds', knobs: 'Speaking', saved: 'speaking voice' },
  stt: { title: 'How it hears', knobs: 'Listening', saved: 'listening setup' },
} as const

function VoiceTab() {
  const acct = Route.useLoaderData()
  const voices = acct.ok ? acct.data.voices : []
  const audioKeys = [...knobsIn('Listening'), ...knobsIn('Speaking')].map((k) => k.key) as (keyof FlowDoc)[]
  const { draft, set, setDraft, dirty, commit, reset, status } = useDraft(['stt', 'tts', 'stt_ref', 'tts_ref', ...audioKeys])
  const values = draft as Record<string, unknown>
  const [noSaved, setNoSaved] = useState<'stt' | 'tts' | null>(null)

  // The agent speaks one language and listens for another: callers would not be understood.
  const speaks = languagesOf(draft.tts as FlowDoc['tts'])
  const hears = languagesOf(draft.stt as FlowDoc['stt'])
  const mismatch = speaks.length > 0 && hears.length > 0 && !speaks.some((l) => hears.includes(l))

  const settings = { stt: draft.stt, tts: draft.tts, stt_ref: draft.stt_ref, tts_ref: draft.tts_ref, ...Object.fromEntries(audioKeys.map((k) => [k, values[k]])) }

  return (
    <div className="db-page db-bigform db-voicepage">
      <header className="db-pagehead">
        <div>
          <h1 className="db-h1">Voice</h1>
          <p className="db-sub">How your agent sounds, and how it hears people.</p>
        </div>
        <div className="db-pagehead-side">
          <CopySettingsMenu settings={settings} />
        </div>
      </header>

      {(['tts', 'stt'] as const).map((kind) => {
        const sec = SECTIONS[kind]
        const refKey = `${kind}_ref` as const
        const ref = draft[refKey] as string | null
        const presets = voices.filter((v) => v.kind === kind)
        const preset = presets.find((p) => p.id === ref)
        const config = draft[kind] as FlowDoc['stt']
        const useSaved = () => {
          // Never a greyed-out choice: with nothing saved yet, say where to save one.
          if (!presets.length) return setNoSaved(kind)
          setDraft((d) => ({ ...d, [refKey]: ref ?? presets[0].id, [kind]: (preset ?? presets[0]).config }))
        }
        const knobs = <KnobList knobs={knobsIn(sec.knobs)} values={values} onChange={(k, v) => set(k as keyof FlowDoc, v as never)} />
        return (
          <section key={kind} className="db-voicesec">
            <div className="db-sechead">
              <h2 className="db-h2">{sec.title}</h2>
              <div className="db-btngroup" role="radiogroup" aria-label={`${sec.title}: own or saved`}>
                <button type="button" role="radio" className={`db-gbtn${!ref ? ' is-sel' : ''}`} aria-checked={!ref} onClick={() => { set(refKey, null); setNoSaved(null) }}>Set here</button>
                <button type="button" role="radio" className={`db-gbtn${ref ? ' is-sel' : ''}`} aria-checked={!!ref} onClick={useSaved}>Use a saved one</button>
              </div>
            </div>

            {noSaved === kind && !ref && (
              <Notice>No saved {sec.saved} yet. Make one in <Link to="/dashboard/voices" className="db-textlink">Voices</Link> and any agent can use it.</Notice>
            )}

            {ref ? (
              <div className="db-presets">
                {presets.map((p: VoicePreset) => (
                  <button key={p.id} className={`db-tpl${p.id === ref ? ' is-on' : ''}`}
                    onClick={() => setDraft((d) => ({ ...d, [refKey]: p.id, [kind]: p.config }))}>
                    <b>{p.name}</b><span>{describe(p.config)}</span>
                  </button>
                ))}
                {preset && <p className="db-fhelp">Change “{preset.name}” in <Link to="/dashboard/voices" className="db-textlink">Voices</Link>. Every agent using it changes too.</p>}
              </div>
            ) : (
              <ProviderEditor kind={kind} value={config} onChange={(v) => set(kind, v)}>{knobs}</ProviderEditor>
            )}

            {kind === 'stt' && mismatch && (
              <Notice kind="err">
                It speaks {languageNames(draft.tts as FlowDoc['tts'])} but listens for {languageNames(draft.stt as FlowDoc['stt'])}. Add the language it speaks above, or people who answer in it won’t be understood.
              </Notice>
            )}
            {/* A saved setup has no exact settings of its own here, but the agent still does. */}
            {ref && knobs}
          </section>
        )
      })}
      <SaveBar dirty={dirty} status={status} what="You changed the voice" onSave={commit} onReset={reset} />
    </div>
  )
}
