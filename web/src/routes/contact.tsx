// Contact: who do you need, and where do we reply. Everything else is optional. It posts to the
// server and the enquiry is stored (server/contact.ts). If that fails, nothing typed is lost.

import { useEffect, useRef, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button, ButtonAnchor } from '#/components/site/Button'
import Combo from '#/components/site/Combo'
import Field from '#/components/site/Field'
import { pageHead } from '#/components/site/head'
import { Page, PlainTop } from '#/components/site/Page'
import Rows from '#/components/site/Rows'
import Scene from '#/components/site/Scene'
import SiteLink from '#/components/site/SiteLink'
import { BOOKING_URL } from '#/lib/people'
import { reachProblem } from '#/lib/reach'
import { readTried } from '#/lib/tried'
import { submitContact, type ContactInput } from '#/server/contact'

export const Route = createFileRoute('/contact')({
  head: () =>
    pageHead({
      path: '/contact',
      bar: '#071f24',
      title: 'Contact | Voxio',
      description: 'Tell us who you need in a sentence or two, and where to reply. A person reads it.',
    }),
  component: Contact,
})

const EMPTY: ContactInput = { message: '', reach: '', name: '', org: '' }

function Contact() {
  const [values, setValues] = useState(EMPTY)
  const [tried, setTried] = useState<string[]>([])
  const [phase, setPhase] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [problem, setProblem] = useState<{ reach?: string; send?: string }>({})
  const [copied, setCopied] = useState(false)
  const reach = useRef<HTMLInputElement>(null)

  // What they did on this visit goes along with the message, and they can see it and drop it.
  useEffect(() => setTried(readTried()), [])

  const set = (key: keyof ContactInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((v) => ({ ...v, [key]: e.target.value }))
    if (key === 'reach') setProblem((p) => ({ ...p, reach: undefined }))
  }
  const whole = (): ContactInput => ({
    ...values,
    message: [values.message.trim(), tried.length ? `On the website:\n${tried.map((t) => `- ${t}`).join('\n')}` : ''].filter(Boolean).join('\n\n'),
  })

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (phase !== 'idle') return
    const wrong = reachProblem(values.reach)
    if (wrong) {
      setProblem({ reach: wrong })
      reach.current?.focus()
      return
    }
    setPhase('sending')
    setProblem({})
    setCopied(false)
    try {
      const res = await submitContact({ data: whole() })
      if (res.ok) {
        setPhase('sent')
        window.scrollTo({ top: 0 })
        return
      }
      setProblem({ send: res.reason })
    } catch {
      setProblem({ send: 'That didn’t send. Your words are still here. Try again, or copy them.' })
    }
    setPhase('idle')
  }

  const copy = async () => {
    const v = whole()
    try {
      await navigator.clipboard.writeText([v.message, v.reach, v.name, v.org].filter(Boolean).join('\n'))
      setCopied(true)
    } catch { /* the words are still in the boxes to select by hand */ }
  }

  if (phase === 'sent') return <Receipt values={values} onChange={() => setPhase('idle')} />

  return (
    <Page
      top={
        <Scene top form place="leaves" title="Who do you need?">
          <form className="vx-form" onSubmit={onSubmit} noValidate>
            <Combo>
              <Field label="Who they are"><textarea name="message" rows={2} maxLength={3400} placeholder="A nervous first-time patient" value={values.message} onChange={set('message')} /></Field>
              <div className="vx-combo-send">
                <Field label="Your phone or email" error={problem.reach}>
                  <input ref={reach} name="reach" autoComplete="email" maxLength={200} aria-invalid={problem.reach ? true : undefined} value={values.reach} onChange={set('reach')} />
                </Field>
                {/* data-voxio-ignore: an agent may fill this form, but only the visitor sends it. */}
                <Button type="submit" disabled={phase === 'sending'} data-voxio-ignore>{phase === 'sending' ? 'Sending' : 'Send'}</Button>
              </div>
            </Combo>
            <details className="vx-rest">
              <summary className="vx-link">Add your name and team</summary>
              <Combo>
                <Field label="Your name"><input name="name" autoComplete="name" maxLength={120} value={values.name} onChange={set('name')} /></Field>
                <Field label="Your organisation"><input name="org" autoComplete="organization" maxLength={160} value={values.org} onChange={set('org')} /></Field>
              </Combo>
            </details>
            {problem.send ? (
              <div className="vx-bad" role="alert">
                <p>{problem.send}</p>
                <button className="vx-link" type="button" onClick={() => void copy()}>{copied ? 'Copied' : 'Copy my message'}</button>
              </div>
            ) : null}
            <p className="vx-fine">A person reads this and replies. We use it only for that. <SiteLink className="vx-link" to="/privacy">Privacy</SiteLink></p>
            {tried.length ? (
              <p className="vx-fine">We’ll also send what you did here: {tried.join(' ')} <button className="vx-link" type="button" onClick={() => setTried([])}>Leave that out</button></p>
            ) : null}
          </form>
        </Scene>
      }
    />
  )
}

/** The form turns into what we received, so a wrong number is noticed straight away. */
function Receipt({ values, onChange }: { values: ContactInput; onChange: () => void }) {
  const rows: [string, string][] = [['The reply goes to', values.reach.trim()]]
  if (values.message.trim()) rows.unshift(['You asked for', values.message.trim()])
  if (values.name.trim()) rows.push(['Your name', values.name.trim()])
  if (values.org.trim()) rows.push(['Your organisation', values.org.trim()])
  return (
    <Page
      top={
        <PlainTop title="We have it">
          <div className="vx-receipt vx-swap" role="status"><Rows rows={rows} /></div>
          <div className="vx-two">
            {BOOKING_URL ? <ButtonAnchor href={BOOKING_URL}>Choose a meeting time</ButtonAnchor> : null}
            <Button tone="line" onClick={onChange}>Change it</Button>
            <SiteLink className="vx-link" to="/work">See who already uses it</SiteLink>
          </div>
          <div className="vx-end" />
        </PlainTop>
      }
    />
  )
}
