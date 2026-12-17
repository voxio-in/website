// Pricing: the price in the heading, then three numbers and one big total.

import { useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import NumberFlow from '@number-flow/react'

import LocalPrice from '#/components/LocalPrice'
import Stepper from '#/components/site/Stepper'
import ButtonGroup from '#/components/site/ButtonGroup'
import { Button, ButtonAnchor, ButtonLink } from '#/components/site/Button'
import { pageHead } from '#/components/site/head'
import { Page } from '#/components/site/Page'
import { Columns } from '#/components/site/Rows'
import Scene from '#/components/site/Scene'
import Section from '#/components/site/Section'
import { INR_PER_MINUTE } from '#/lib/price'
import { noteTried } from '#/lib/tried'

export const Route = createFileRoute('/pricing')({
  head: () =>
    pageHead({
      path: '/pricing',
      bar: '#071f24',
      title: 'Pricing: ₹9.50 a Minute for a 3D Avatar | Voxio',
      description: '₹570 gives one person an hour of practice with a 3D avatar. Work out your total without giving an email.',
    }),
  component: Pricing,
})

const rupees = (n: number) => `₹${n.toLocaleString('en-IN', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`
const whole = (v: string, max: number) => Math.min(max, Math.max(0, Math.floor(Number(v) || 0)))

const MAX = { people: 100000, sessions: 1000, minutes: 240 }

function Pricing() {
  const navigate = useNavigate()
  const [people, setPeople] = useState('100')
  const [sessions, setSessions] = useState('4')
  const [minutes, setMinutes] = useState('15')
  const [copied, setCopied] = useState<'no' | 'yes' | 'byHand'>('no')

  const p = whole(people, MAX.people)
  const s = whole(sessions, MAX.sessions)
  const m = whole(minutes, MAX.minutes)
  const total = p * s * m * INR_PER_MINUTE
  const sum = `${p.toLocaleString('en-IN')} people, ${s} sessions each, ${m} minutes a session: ${rupees(total)}`

  const page = [
    'Voxio avatars: what they cost',
    '',
    `${sum}.`,
    `That is ${rupees(INR_PER_MINUTE)} a minute. Speech, the AI, the face, the recording and the transcript are included.`,
    'Tax, setup and building a new avatar are extra and are shown in the written quote.',
    '',
    'What to know before deciding',
    '- It can make mistakes. Your trainers approve each case and how it is scored.',
    '- It does not replace trainers.',
    '- It tells people that it is an AI.',
    '- Students at the Singapore Institute of Technology practise with it.',
    '',
    'Change the numbers: https://voxio.in/pricing',
    'Ask a question: https://voxio.in/contact',
  ].join('\n')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(page)
      setCopied('yes')
    } catch {
      setCopied('byHand')
    }
  }
  const send = () => {
    noteTried(`I worked out a price for avatars. ${sum}.`)
    void navigate({ to: '/contact' })
  }

  const box = (label: string, value: string, set: (v: string) => void, step: number, max: number) => (
    <Stepper label={label} value={value} step={step} max={max} onChange={(v) => { set(v); setCopied('no') }} />
  )

  return (
    <Page
      top={
        <Scene top place="wheat" title={`${rupees(INR_PER_MINUTE * 60)} gives one person an hour of practice`} lead={<>{rupees(INR_PER_MINUTE)} a minute<LocalPrice />, before tax.</>}>
          <ButtonGroup>
            <ButtonAnchor tone="gold" href="#avatars">Work out your total</ButtonAnchor>
            <ButtonLink tone="soft" to="/contact">Ask for a quote</ButtonLink>
          </ButtonGroup>
        </Scene>
      }
      closing={{ place: 'goldroad', title: 'Want an exact number?', lead: 'Tell us how many people and how often.', button: 'Ask for a quote' }}
    >
      <Section id="avatars" title={<>How many people? <br />How many minutes each?</>}>
        <div className="vx-sum">
          <div className="vx-nums">
            {box('People', people, setPeople, 10, MAX.people)}<i aria-hidden="true">&times;</i>
            {box('Sessions each', sessions, setSessions, 1, MAX.sessions)}<i aria-hidden="true">&times;</i>
            {box('Minutes', minutes, setMinutes, 5, MAX.minutes)}
          </div>
          <output className="vx-total" aria-live="polite"><NumberFlow value={total} locales="en-IN" prefix="₹" format={{ maximumFractionDigits: 2 }} /></output>
          <div className="vx-two">
            <ButtonGroup>
              <Button onClick={send}>Send this to Voxio</Button>
              <Button tone="soft" onClick={() => void copy()}>{copied === 'yes' ? 'Copied' : 'Copy for my manager'}</Button>
            </ButtonGroup>
          </div>
          <p className="vx-fine" role="status">
            {copied === 'yes' ? 'Paste it into an email or a message.' : copied === 'byHand' ? 'Your browser blocked the copy. Select the text below instead.' : 'The copy has this sum, the limits and who uses it, on one page. This price has no countdown.'}
          </p>
          {copied === 'byHand' ? <textarea className="vx-copybox" readOnly value={page} aria-label="Text for your manager" onFocus={(e) => e.currentTarget.select()} /> : null}
        </div>
      </Section>

      <Section title="What the price includes">
        <Columns
          items={[
            { photo: 'dahlia', title: 'Included', text: 'Speech, the AI, the face, the recording and the transcript.' },
            { photo: 'darkleaves', title: 'Quoted separately', text: 'Building a new avatar, setup and tax. If your setup costs more or less, we tell you before you start.' },
            { photo: 'rose', title: 'Other currencies', text: 'The rupee price is the price. Anything else shown here is a guide at today’s rate.' },
          ]}
        />
      </Section>

      <Section title="Phone agent and Website helper" lead="These depend on your setup, so we quote them.">
        <Columns
          items={[
            { id: 'calling', title: 'Phone agent', text: 'It depends on how many calls you get. Your quote shows the agent and the phone line separately.' },
            { id: 'website', title: 'Website helper', text: 'It depends on how long the form is and how many pages it crosses. Send us the page and we’ll tell you.' },
          ]}
        />
      </Section>
    </Page>
  )
}
