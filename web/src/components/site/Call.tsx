// A call through the browser, once the receiver is at your ear: what is said stands on the wall, and the
// controls lie under it. When the line is off or will not connect, the written example call plays instead, so
// picking up always gets you a call. The Phone agent page (PickUp) and the phone in the house on Home share it.

import { useCallback, useEffect, useState, type Ref } from 'react'

import Messages from '#/components/Messages'
import AfterTalk from '#/components/site/AfterTalk'
import { Button, ButtonLink } from '#/components/site/Button'
import TalkBar from '#/components/site/TalkBar'
import { ACTION } from '#/components/site/places'
import type { Guest } from '#/lib/meet'
import { calm } from '#/lib/motion'
import { SAMPLE_CALL } from '#/lib/sampleCall'
import type { Room } from '#/lib/useRoom'

export default function Call({ room, live, guest, onLeave, ref }: { room: Room; /** They came through a link a colleague sent. */ guest?: Guest; /** Talks through the browser are switched on. */ live: boolean; onLeave: () => void; ref?: Ref<HTMLDivElement> }) {
  // A refused microphone is the visitor's to fix, so it is said and not covered by the example.
  const example = !live || (room.phase === 'failed' && !room.micDenied && !room.spent)
  const over = live && (room.phase === 'ended' || room.spent)
  const sample = useSample(example, 0)
  const on = room.busy || room.live
  return (
    <>
      <div className="sd-wall" hidden={over}><Messages lines={example ? sample.lines : room.lines} next={example ? sample.next : room.busy ? 'them' : null} label={example ? 'An example call' : 'Your call'} live={!example} /></div>
      <div className="sd-panel vx-dark" data-over={over || undefined} ref={ref} tabIndex={-1} role="group" aria-label="Your call">
        {over ? <AfterTalk room={room} who="clinic" guest={guest} leave="Put it down" onLeave={onLeave} /> : on ? <TalkBar room={room} name="the clinic" /> : (
          <>
            <p>{example ? (live ? 'The line would not connect just now, so here is an example call to a clinic.' : 'An example call to a clinic.') : room.error}</p>
            <div className="sd-row">
              <ButtonLink tone="gold" to="/contact">{ACTION.talk}</ButtonLink>
              {live ? <Button tone="soft" onClick={() => void room.start()}>Try again</Button> : <Button tone="soft" onClick={sample.again}>Play it again</Button>}
              {room.micDenied ? <Button tone="soft" onClick={() => void room.start({ typed: true })}>Type instead</Button> : null}
              <Button tone="soft" onClick={onLeave}>Put it down</Button>
            </div>
          </>
        )}
      </div>
    </>
  )
}

/** Plays the written call line by line: dots while someone starts to speak, then their words. `from`: the
 *  lines that stand there already, so the wall is never empty. */
export function useSample(on: boolean, from: number) {
  const [n, setN] = useState(from)
  const [dots, setDots] = useState(true)
  const again = useCallback(() => { setN(calm() ? SAMPLE_CALL.length : from); setDots(true) }, [from])
  useEffect(() => { if (on) again() }, [on, again])
  useEffect(() => {
    if (!on || n >= SAMPLE_CALL.length) return
    // As long as the line before takes to say, then a short breath of dots.
    const said = SAMPLE_CALL[n - 1]?.text.length ?? 0
    const t = window.setTimeout(() => { if (dots) { setN(n + 1); setDots(false) } else setDots(true) }, dots ? 750 : 450 + said * 30)
    return () => window.clearTimeout(t)
  }, [on, n, dots])
  return { lines: SAMPLE_CALL.slice(0, n), next: on && dots && n < SAMPLE_CALL.length ? SAMPLE_CALL[n]!.who : null, again }
}

/** The quiet double ring in the receiver until the other side answers. */
export function useRinging(on: boolean) {
  useEffect(() => {
    if (!on) return
    const ctx = new AudioContext()
    const loud = ctx.createGain()
    loud.gain.value = 0
    loud.connect(ctx.destination)
    for (const hz of [400, 450]) {
      const tone = ctx.createOscillator()
      tone.frequency.value = hz
      tone.connect(loud)
      tone.start()
    }
    for (let ring = 0; ring < 12; ring++) {
      for (const at of [0.3, 0.9]) {
        const t = ctx.currentTime + ring * 3 + at
        loud.gain.setTargetAtTime(0.025, t, 0.01)
        loud.gain.setTargetAtTime(0, t + 0.4, 0.01)
      }
    }
    return () => void ctx.close()
  }, [on])
}
