// Pricing: the price in the heading, then the calculator. Limits are real ones; past them we quote.

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import NumberFlow from '@number-flow/react'

import LocalPrice from '#/components/LocalPrice'
import Stepper from '#/components/site/Stepper'
import ButtonGroup from '#/components/site/ButtonGroup'
import { Button, ButtonLink } from '#/components/site/Button'
import { pageHead } from '#/components/site/head'
import Ending from '#/components/site/Ending'
import { asset } from '#/lib/asset'
import { INR_PER_MINUTE, PHONE_FROM, PRICES_SHOWN, SETUP_RANGE, WEBNAV_FROM } from '#/lib/price'
import PriceAnchor from '#/components/site/Anchor'
import { noteTried } from '#/lib/tried'
import { ACTION } from '#/components/site/places'

export const Route = createFileRoute('/pricing')({
  // Old links still lead somewhere useful while prices are off the site.
  beforeLoad: () => { if (!PRICES_SHOWN) throw redirect({ to: '/contact', statusCode: 302 }) },
  head: () =>
    pageHead({
      path: '/pricing',
      title: 'Pricing: ₹9.50 a Minute for a 3D Avatar | VoxioAgents',
      description: '₹570 gives one person an hour of practice with a 3D avatar. Work out your total without giving an email.',
    }),
  component: Pricing,
})

const rupees = (n: number) => `₹${n.toLocaleString('en-IN', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`
const whole = (v: string, max: number) => Math.min(max, Math.max(0, Math.floor(Number(v) || 0)))

// Past these, the sum stops being a self-serve price and becomes a quote.
const MAX = { people: 5000, sessions: 50, minutes: 60 }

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
  // The digits roll only when the number keeps its length (a +/- step). A long jump cuts straight
  // to the new total, because rolling many digits at once reads as garbled characters.
  const len = rupees(total).length
  const lastLen = useRef(len)
  useEffect(() => { lastLen.current = len }, [len])
  const atLimit = p >= MAX.people || s >= MAX.sessions || m >= MAX.minutes
  const sum = `${p.toLocaleString('en-IN')} people, ${s} sessions each, ${m} minutes a session: ${rupees(total)}`

  const page = [
    'VoxioAgents avatars: what they cost',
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
    <div className="vx-site">
      <main>
        <header className="pr-top" id="avatars">
          <h1>{rupees(INR_PER_MINUTE * 60)} gives one person an hour of practice</h1>
          <p className="vx-lead">That is {rupees(INR_PER_MINUTE)} a minute<LocalPrice />, before tax.</p>
          <div className="vx-nums">
            {box('People', people, setPeople, 10, MAX.people)}<i aria-hidden="true">&times;</i>
            {box('Sessions per person', sessions, setSessions, 1, MAX.sessions)}<i aria-hidden="true">&times;</i>
            {box('Minutes', minutes, setMinutes, 5, MAX.minutes)}
          </div>
          <output className="vx-total" aria-live="polite" style={{ '--len': len } as CSSProperties}><NumberFlow animated={len === lastLen.current} value={total} locales="en-IN" prefix="₹" format={{ maximumFractionDigits: 2 }} /></output>
          {/* What the total covers, in words, so nobody reads it as a monthly fee. */}
          <p className="vx-fine">For {p.toLocaleString('en-IN')} {p === 1 ? 'person' : 'people'} &times; {s} {s === 1 ? 'session' : 'sessions'} of {m} minutes.</p>
          {atLimit ? <p className="vx-fine vx-limit">More than this? <ButtonLink tone="soft" small to="/contact">{ACTION.quote}</ButtonLink></p> : null}
          <div className="vx-two">
            <ButtonGroup>
              <Button tone="gold" onClick={send}>{ACTION.quote}</Button>
              <Button tone="soft" onClick={() => void copy()}>{copied === 'yes' ? 'Copied' : 'Copy for my manager'}</Button>
            </ButtonGroup>
          </div>
          <p className="vx-fine" role="status">
            {copied === 'yes' ? 'Paste it into an email or a message.' : copied === 'byHand' ? 'Your browser blocked the copy. Select the text below instead.' : 'The copy has the total, what it includes and the limits, on one page.'}
          </p>
          {copied === 'byHand' ? <textarea className="vx-copybox" readOnly value={page} aria-label="Text for your manager" onFocus={(e) => e.currentTarget.select()} /> : null}
          <img className="pr-hour" src={asset('/assets/home/hour.webp')} width={2200} height={1228} alt="A teal and a gold chair face each other under a round wall clock." />
        </header>

        <section className="fr fr-review">
          <div>
            <h2>What the price includes</h2>
            <p>If your setup costs more or less, we tell you before you start.</p>
            <PriceAnchor text={SETUP_RANGE} what="building an avatar and setup (a range)" />
          </div>
          <ul aria-label="What the price includes">
            <li>Speech</li>
            <li>The AI and the face</li>
            <li>The recording</li>
            <li>The transcript</li>
            <li>Quoted separately: a new avatar, setup and tax</li>
          </ul>
        </section>

        {/* These are quoted. #calling and #website are link targets from other pages. */}
        <section className="fr">
          <h2>The other two are quoted for you</h2>
          <div className="cu-rooms">
            <article id="calling">
              <img src={asset('/assets/home/caller.webp')} width={1600} height={893} alt="A man talks on his phone at a table." loading="lazy" />
              <h3>Phone agent</h3>
              <p>By how many calls you get. The phone line is shown separately.</p>
              <PriceAnchor text={PHONE_FROM} what="the Phone agent" />
            </article>
            <article id="website">
              <img src={asset('/assets/home/website.webp')} width={1600} height={893} alt="A young woman smiles and talks to her laptop while the form on its screen fills in." loading="lazy" />
              <h3>Website helper</h3>
              <p>By how long the form is and how many pages it crosses.</p>
              <PriceAnchor text={WEBNAV_FROM} what="the Website helper" />
            </article>
          </div>
        </section>
      </main>
      <Ending scene="price" title="Not sure about the numbers?" button={ACTION.talk} />
    </div>
  )
}
