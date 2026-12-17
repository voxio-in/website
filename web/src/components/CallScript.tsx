// A call, written out: who speaks, when, and where the agent stops because the caller started
// talking. Once a real recording exists (lib/recordings.ts) the button plays that instead.

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'

import { Button } from '#/components/site/Button'
import { calm } from '#/lib/motion'
import { CALLS } from '#/lib/recordings'
import { noteTried } from '#/lib/tried'

type Turn = { who: 'agent' | 'caller'; text: string; cut?: boolean; ms: number }
const TURNS: Turn[] = [
  { who: 'agent', text: 'Hello, this is the clinic’s AI assistant. How can I help?', ms: 2200 },
  { who: 'caller', text: 'Hi, I need an eye check-up. Kitna time lagega?', ms: 2200 },
  { who: 'agent', text: 'About 20 minutes. Shall I book you for', cut: true, ms: 1600 },
  { who: 'caller', text: 'Wait, what are the fees?', ms: 1700 },
  { who: 'agent', text: 'I don’t have that. I’ll ask and call you back. Is this number all right?', ms: 2700 },
  { who: 'caller', text: 'Haan, after five please.', ms: 1600 },
  { who: 'agent', text: 'After five, then. Thank you.', ms: 1800 },
]

export type CallHandle = { play: () => void }

export default function CallScript({ ref }: { ref?: Ref<CallHandle> }) {
  const real = CALLS.find((c) => c.url)
  /** How many turns have started; null when nothing is playing and the whole call shows. */
  const [n, setN] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  const timer = useRef(0)
  const audio = useRef<HTMLAudioElement>(null)
  const phone = useRef<HTMLDivElement>(null)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const step = (i: number) => {
    if (i > TURNS.length) return setN(null)
    setN(i)
    timer.current = window.setTimeout(() => step(i + 1), i === 0 ? 500 : TURNS[i - 1]!.ms)
  }
  const press = () => {
    noteTried('I followed the sample clinic call.')
    if (real) {
      if (playing) audio.current?.pause()
      else void audio.current?.play()
      return
    }
    window.clearTimeout(timer.current)
    if (n !== null) return setN(null)
    phone.current?.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' })
    if (!calm()) step(0)
  }
  useImperativeHandle(ref, () => ({ play: () => { if (!on) press() } }))
  const on = real ? playing : n !== null
  const started = n ?? TURNS.length
  const talker = n ? TURNS[n - 1]?.who : undefined

  return (
    <div className="vx-call">
      {real ? <audio ref={audio} src={real.url!} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} /> : null}
      <div className="vx-phone" ref={phone}>
        <div className="vx-phone-top">
          <div><strong>Sample clinic</strong><span>{n ? (talker === 'caller' ? 'Listening' : 'Speaking') : 'An AI answers, and says so'}</span></div>
          <Button tone={on ? 'line' : 'ink'} small onClick={press}>{on ? 'Stop' : real ? 'Listen' : 'Play'}</Button>
        </div>
        <ol>
          {TURNS.map((t, i) => (
            <li key={i} data-who={t.who} data-wait={i >= started || undefined}>
              <p>{t.text}{t.cut ? '…' : ''}</p>
              {t.cut ? <small>The caller speaks, so it stops.</small> : null}
            </li>
          ))}
        </ol>
      </div>
      <p className="vx-fine">{real ? `${real.title}. A real call, with personal details removed.` : 'A written example, so there is no sound yet. Real recordings will go here.'}</p>
    </div>
  )
}
