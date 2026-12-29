// Contact: who do you need, and where do we reply. Everything else is optional. The choice at the top changes
// the question, and starts on the product they looked at last. It posts to the server and is stored (server/contact.ts).

import { useEffect, useRef, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button, ButtonAnchor } from '#/components/site/Button'
import Choices from '#/components/site/Choices'
import Combo from '#/components/site/Combo'
import Field from '#/components/site/Field'
import { pageHead } from '#/components/site/head'
import { Page } from '#/components/site/Page'
import Scene from '#/components/site/Scene'
import { Received, useSending } from '#/components/site/Sending'
import SiteLink from '#/components/site/SiteLink'
import { reachProblem } from '#/lib/reach'
import { TOPICS, type Topic } from '#/lib/topics'
import { readLookedAt, readTried } from '#/lib/tried'
import { draft } from '#/lib/draft'
import { BOOKING_URL, CONTACT_EMAIL, REPLY_TIME } from '#/lib/contact'

export const Route = createFileRoute('/contact')({
  head: () =>
    pageHead({
      path: '/contact',
      bar: '#071f24',
      title: 'Contact | VoxioAgents',
      description: 'Tell us who you need in a sentence or two, and where to reply. A person reads it.',
    }),
  component: Contact,
})

const EMPTY = { message: '', reach: '', name: '', org: '' }

function Contact() {
  const [values, setValues] = useState(EMPTY)
  const [topic, setTopic] = useState<Topic | null>(null)
  const [tried, setTried] = useState<string[]>([])
  const [wrong, setWrong] = useState<string | null>(null)
  const reach = useRef<HTMLInputElement>(null)
  const about = TOPICS.find((t) => t.id === topic)

  // What they did on this visit goes along with the message, and they can see it and drop it.
  useEffect(() => { setTried(readTried()); setTopic((t) => t ?? readLookedAt()) }, [])

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((v) => ({ ...v, [key]: e.target.value }))
    if (key === 'reach') setWrong(null)
  }
  const { phase, send, change, failed } = useSending(() => ({
    ...values,
    about: topic,
    message: [values.message.trim(), tried.length ? `On the website:\n${tried.map((t) => `- ${t}`).join('\n')}` : ''].filter(Boolean).join('\n\n'),
  }))

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const no = reachProblem(values.reach)
    setWrong(no)
    if (no) reach.current?.focus()
    else void send()
  }

  if (phase === 'sent') {
    return (
      <Received
        onChange={change}
        rows={[['You need', about?.name ?? ''], [about && about.id !== 'other' ? about.ask : 'You asked for', values.message], ['The reply goes to', values.reach], ['Your name', values.name], ['Your organisation', values.org]]}
      >
        {BOOKING_URL ? <ButtonAnchor href={BOOKING_URL}>Choose a meeting time</ButtonAnchor> : null}
        <SiteLink className="vx-link" to="/work">See who already uses it</SiteLink>
      </Received>
    )
  }

  return (
    <Page
      top={
        <Scene top form place="leaves" title="What do you need?">
          <form className="vx-form" onSubmit={onSubmit} noValidate>
            <Combo>
              <Choices label="What do you need?" name="about" options={TOPICS} value={topic} onChange={setTopic} />
              <Field label={about?.ask ?? 'In two sentences'}><textarea name="message" rows={2} maxLength={3400} placeholder={about?.example ?? 'For example: a nervous first-time patient, or a phone line for course questions'} value={values.message} onChange={set('message')} /></Field>
              {/* One box: the optional fields come before Send, so nobody presses Send without seeing them. */}
              <details className="vx-rest">
                <summary className="vx-link">Add your name and team (optional)</summary>
                <Combo>
                  <Field label="Your name"><input name="name" autoComplete="name" maxLength={120} value={values.name} onChange={set('name')} /></Field>
                  <Field label="Your organisation"><input name="org" autoComplete="organization" maxLength={160} value={values.org} onChange={set('org')} /></Field>
                </Combo>
              </details>
              <div className="vx-combo-send">
                <Field label="Your phone or email" error={wrong ?? undefined}>
                  <input ref={reach} name="reach" autoComplete="email" maxLength={200} aria-invalid={wrong ? true : undefined} value={values.reach} onChange={set('reach')} />
                </Field>
                {/* data-voxio-ignore: an agent may fill this form, but only the visitor sends it. */}
                <Button tone="gold" type="submit" disabled={phase === 'sending'} data-voxio-ignore>{phase === 'sending' ? 'Sending' : 'Send'}</Button>
              </div>
            </Combo>
            {failed}
            <p className="vx-fine">A person reads this and replies{REPLY_TIME ? ` ${REPLY_TIME}` : ''}. We use it only for that. <SiteLink className="vx-link" to="/privacy">Privacy</SiteLink></p>
            <p className="vx-fine">Can’t log in? <SiteLink className="vx-link" to="/access">Get help with your account</SiteLink></p>
            {CONTACT_EMAIL ? <p className="vx-fine">Or write to <a className="vx-link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
              : draft ? <p className="vx-soon">Placeholder: an email address and how soon you reply (lib/contact.ts)</p> : null}
            {tried.length ? (
              <p className="vx-fine">So we can start where you left off, we add what you tried here: {tried.join(' ')} <button className="vx-link" type="button" onClick={() => setTried([])}>Leave that out</button></p>
            ) : null}
          </form>
        </Scene>
      }
    />
  )
}
