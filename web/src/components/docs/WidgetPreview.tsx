// The real voice button from the SDK, shown on a docs page without a call: a stand-in session
// holds the state the reader picked, so nothing connects and nothing is recorded.
// The widget is a browser element, so it is loaded in the effect and never on the server.

import { useEffect, useRef, useState } from 'react'
import type { VoiceButtonOptions } from 'voxioagent/widget'

type Session = NonNullable<VoiceButtonOptions['session']>

const STATES = { idle: 'Waiting', connecting: 'Connecting', listening: 'Listening', speaking: 'Speaking', muted: 'Muted', error: 'Error' }
const SHAPES = { pill: 'Pill', circle: 'Circle', rounded: 'Rounded', square: 'Square' }
const THEMES = { light: 'Light', dark: 'Dark' }

/** Answers every question the button asks a session, and does nothing. */
function standIn(state: keyof typeof STATES): Session {
  const known: Record<string, unknown> = { state: state === 'muted' ? 'listening' : state, muted: state === 'muted', sessionId: 'preview', pushToTalk: false, on: () => () => {} }
  return new Proxy(known, { get: (t, k) => (k in t ? t[k as string] : () => () => {}) }) as unknown as Session
}

function Choice<T extends string>({ label, options, value, onPick }: { label: string; options: Record<T, string>; value: T; onPick: (v: T) => void }) {
  return (
    <div className="vx-group" role="group" aria-label={label}>
      {(Object.keys(options) as T[]).map((k) => (
        <button key={k} type="button" className="vx-btn vx-btn--soft" aria-pressed={k === value} onClick={() => onPick(k)}>{options[k]}</button>
      ))}
    </div>
  )
}

/** `what` is `button` (states only) or `looks` (shapes and light or dark as well). */
export default function WidgetPreview({ what }: { what: string }) {
  const stage = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<keyof typeof STATES>('speaking')
  const [shape, setShape] = useState<keyof typeof SHAPES>('pill')
  const [theme, setTheme] = useState<keyof typeof THEMES>('light')

  useEffect(() => {
    let button: HTMLElement | undefined
    let gone = false
    void import('voxioagent/widget').then(({ mountVoiceButton }) => {
      if (gone) return
      button = mountVoiceButton({
        flowKey: 'preview',
        session: standIn(state),
        placement: 'inline',
        launcher: 'button',
        shape,
        theme,
        size: 88,
        label: 'Talk to us',
        colors: { primary: theme === 'dark' ? '#f0b323' : '#072a31', onPrimary: theme === 'dark' ? '#072a31' : '#ffffff' },
        container: stage.current!,
      })
    })
    return () => { gone = true; button?.remove() }
  }, [state, shape, theme])

  return (
    <div className="dx-preview">
      <div ref={stage} className="dx-stage" data-dark={theme === 'dark' || undefined} inert />
      <div className="dx-preview-opts">
        <Choice label="What is happening" options={STATES} value={state} onPick={setState} />
        {what === 'looks' ? (
          <>
            <Choice label="Shape" options={SHAPES} value={shape} onPick={setShape} />
            <Choice label="Background" options={THEMES} value={theme} onPick={setTheme} />
          </>
        ) : null}
      </div>
    </div>
  )
}
