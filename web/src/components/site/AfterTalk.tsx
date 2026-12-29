// What stands there once a talk is over. On the site a talk lasts a minute, and then there are two ways on: send the
// person to a colleague, who gets five minutes with them, or ask us for one like them. Somebody who came through such a
// link gets one form of their own, about the person they just met.

import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Check, Copy } from 'lucide-react'

import Messages from '#/components/Messages'
import { Button } from '#/components/site/Button'
import Combo from '#/components/site/Combo'
import Field from '#/components/site/Field'
import { useSending } from '#/components/site/Sending'
import { copyText } from '#/lib/copy'
import { messageFor, personaOf, type Guest, type MeetId, type Persona } from '#/lib/meet'
import { reachProblem } from '#/lib/reach'
import { readReview } from '#/lib/review'
import { TOPICS } from '#/lib/topics'
import type { Room } from '#/lib/useRoom'
import type { ContactInput } from '#/server/contact'
import { createMeet } from '#/server/meet'

const PHONE = TOPICS.find((t) => t.id === 'phone')!

export default function AfterTalk({ room, who, house = false, guest, leave, onLeave }: {
  room: Room
  who: MeetId
  house?: boolean
  guest?: Guest
  /** The way out, in words: "Get up", "Put it down". */
  leave: string
  onLeave: () => void
}) {
  const p = personaOf(who)
  const [sending, setSending] = useState(false)
  const pass = usePassOn(p.id, house)
  return (
    <div className="af vx-light" data-step={guest ? 'guest' : sending ? 'send' : 'choose'}>
      {guest ? <Invited p={p} room={room} /> : (
        <>
          <h2 className="af-head">{room.spent ? room.error : room.timeUp ? `That was your minute with ${p.name}` : `You have met ${p.name}`}</h2>
          {sending ? <SendOn pass={pass} onBack={() => setSending(false)} /> : (
            <div className="af-two">
              <section className="af-send vx-dark">
                <h3>Who else should meet {p.them}?</h3>
                <p>A colleague gets five minutes, not one.</p>
                <Button tone="gold" onClick={() => { setSending(true); void pass.copy() }}>Send {p.them} to a colleague</Button>
              </section>
              <LikeThem p={p} />
            </div>
          )}
        </>
      )}
      {room.review ? <Review text={room.review} /> : null}
      <button type="button" className="vx-link af-leave" onClick={onLeave}>{leave}</button>
    </div>
  )
}

/** Asks us for someone like them: one box, because they have just seen what they are asking for. */
function LikeThem({ p }: { p: Persona }) {
  const phone = p.id === 'clinic'
  return (
    <Ask about="talked" send="Ask us" message={`Talked to ${p.name} on the website.`}>
      <h3>{phone ? 'Want one on your phone line?' : `Need someone like ${p.them}?`}</h3>
      <p>{phone ? 'We set it up to answer your calls.' : 'We make them for your people.'}</p>
    </Ask>
  )
}

/** They came through a link. The person they met says goodbye, and the example in the form is somebody like that person. */
function Invited({ p, room }: { p: Persona; room: Room }) {
  const [words, setWords] = useState('')
  const phone = p.id === 'clinic'
  return (
    <>
      <div className="af-said"><Messages lines={[{ who: 'them', text: room.spent ? 'You are back. Good to see you again.' : p.bye }]} label={`${p.name} to you`} /></div>
      <Ask
        about="invited" send="Send"
        message={[words.trim(), `Met ${p.name} through a link.`].filter(Boolean).join('\n\n')}
        first={(
          <Field label={phone ? PHONE.ask : 'Who does your team find it hard to talk to?'}>
            <textarea name="message" rows={2} maxLength={3000} placeholder={phone ? PHONE.example : `For example: ${p.like}`} value={words} onChange={(e) => setWords(e.target.value)} />
          </Field>
        )}
      >
        <h2>{phone ? 'Want this on your phone line?' : `Want your own ${p.name}?`}</h2>
        <p>{phone ? 'We set it up to answer your calls.' : 'We make people for your team to practise with.'}</p>
      </Ask>
    </>
  )
}

function Ask({ about, message, send: label, first, children }: { about: ContactInput['about']; message: string; send: string; /** A field above the one for the reply. */ first?: ReactNode; children: ReactNode }) {
  const [reach, setReach] = useState('')
  const [wrong, setWrong] = useState<string | null>(null)
  const box = useRef<HTMLInputElement>(null)
  const { phase, send, change, failed } = useSending(() => ({ about, name: '', org: '', reach, message }))
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const no = reachProblem(reach)
    setWrong(no)
    if (no) box.current?.focus()
    else void send()
  }
  if (phase === 'sent') {
    return (
      <section className="af-ask af-done vx-swap" role="status">
        <span className="af-tick" aria-hidden="true"><Check /></span>
        <h3>We have it</h3>
        <p>A person replies to {reach.trim()}.</p>
        <button type="button" className="vx-link" onClick={change}>Change it</button>
      </section>
    )
  }
  return (
    <section className="af-ask">
      {children}
      <form onSubmit={submit} noValidate>
        <Combo>
          {first}
          <div className="vx-combo-send">
            <Field label="Your phone or email" error={wrong ?? undefined}>
              <input ref={box} name="reach" autoComplete="email" maxLength={200} aria-invalid={wrong ? true : undefined} value={reach} onChange={(e) => { setReach(e.target.value); setWrong(null) }} />
            </Field>
            <Button tone={first ? 'gold' : 'ink'} type="submit" disabled={phase === 'sending'} data-voxio-ignore>{phase === 'sending' ? 'Sending' : label}</Button>
          </div>
        </Combo>
        {failed}
      </form>
    </section>
  )
}

/** One press makes the link and copies the whole message. The link is made once: pressing again copies the same one. */
function usePassOn(who: MeetId, house: boolean) {
  const [text, setText] = useState<string | null>(null)
  const [state, setState] = useState<'busy' | 'copied' | 'stuck' | 'failed'>('busy')
  const [problem, setProblem] = useState('')
  const copy = async () => {
    setState('busy')
    const ready = text !== null ? Promise.resolve(text) : createMeet({ data: { who, house } }).then(
      (made) => { if (made.ok) return messageFor(who, `${window.location.origin}/meet/${made.code}`); throw new Error(made.reason) },
      () => { throw new Error('We could not make the link. Try again in a moment.') },
    )
    const copied = copyText(ready)
    try {
      setText(await ready)
      setState((await copied) ? 'copied' : 'stuck')
    } catch (e) {
      setProblem((e as Error).message)
      setState('failed')
    }
  }
  return { text, state, problem, copy }
}

/** What they have just copied, and how to copy it again. */
function SendOn({ pass, onBack }: { pass: ReturnType<typeof usePassOn>; onBack: () => void }) {
  const { text, state, problem, copy } = pass
  const copied = state === 'copied'
  return (
    <section className="af-ask af-write" data-state={state}>
      <div className="af-got" role="status">
        <span className="af-tick" aria-hidden="true">{copied ? <Check /> : <Copy />}</span>
        <h3>{copied ? 'Copied' : state === 'busy' ? 'Copying' : state === 'stuck' ? 'Here is your message' : 'That did not work'}</h3>
        <p>{copied ? 'Now paste it to your colleague.' : state === 'busy' ? 'One moment.' : state === 'stuck' ? 'Press Copy, or select the text yourself.' : problem}</p>
      </div>
      {text ? <Messages lines={[{ who: 'me', text }]} label="The message" /> : null}
      <Button tone={copied ? 'ink' : 'gold'} disabled={state === 'busy'} onClick={() => void copy()}>{state === 'failed' ? 'Try again' : copied ? 'Copy again' : 'Copy'}</Button>
      <button type="button" className="vx-link" onClick={onBack}>Back</button>
    </section>
  )
}

/** The review the character's flow wrote, when the talk got that far. */
function Review({ text }: { text: string }) {
  const r = readReview(text)
  return (
    <details className="af-review">
      <summary className="vx-link">Read your review</summary>
      {r ? (
        <>
          {r.takeaway ? <p><b>{r.takeaway}</b></p> : null}
          {r.well.length ? <><h3>What went well</h3><ul>{r.well.map((l) => <li key={l}>{l}</li>)}</ul></> : null}
          {r.better.length ? <><h3>What to try next time</h3><ul>{r.better.map((l) => <li key={l}>{l}</li>)}</ul></> : null}
        </>
      ) : <p className="af-text">{text}</p>}
    </details>
  )
}
