// Phone agent: stands on its own for people who arrive from a search and never see an avatar. One desk,
// told as a night and a morning: you pick up the phone and it answers; then the note is waiting.

import { createFileRoute } from '@tanstack/react-router'

import CallForm from '#/components/CallForm'
import Recordings from '#/components/Recordings'
import PriceAnchor from '#/components/site/Anchor'
import Ending from '#/components/site/Ending'
import Fit, { type FitItem } from '#/components/site/Fit'
import Moments, { type Moment } from '#/components/site/Moments'
import Steps from '#/components/site/Steps'
import PickUp from '#/components/site/PickUp'
import TryIt from '#/components/site/TryIt'
import { pageHead } from '#/components/site/head'
import { ACTION } from '#/components/site/places'
import { asset } from '#/lib/asset'
import { PHONE_FROM } from '#/lib/price'
import { FACTS } from '#/lib/proof'
import { ACCENT_CLIPS, CALLS } from '#/lib/recordings'
import { useDemo } from '#/lib/useDemo'

import '#/styles/demo.css'

export const Route = createFileRoute('/calling/')({
  head: () =>
    pageHead({
      path: '/calling',
      title: 'AI Phone Agent in Hindi and English: VoxioAgents',
      description: 'An AI that answers your calls in Hindi and English, books visits and stops to listen when the caller speaks. Your team gets a note. It says it is an AI.',
    }),
  component: Calling,
})

/** Calls that are not simple. Each is something the agent can do (docs: phone-transfer, phone-callback). */
const MOMENTS: Moment[] = [
  { title: 'They switch language', said: [{ who: 'me', text: 'Can I change my visit? Kal nahi aa paungi.' }, { who: 'them', text: 'Koi baat nahi. Which day is better for you?' }] },
  { title: 'They need a person', said: [{ who: 'me', text: 'I was charged twice last month.' }, { who: 'them', text: 'I’ll pass you to billing. They will know about the two charges.' }] },
  { title: 'They missed your call', said: [{ who: 'me', text: 'Somebody rang me this morning?' }, { who: 'them', text: 'Yes, it was about your visit on Saturday at 11.' }] },
]

const FIT: FitItem[] = [
  { file: 'clinic', said: 'My clinic closes at six, and the phone keeps ringing', answer: 'It answers, and leaves you a note.', alt: 'The owner of a small clinic stands behind the reception counter, next to the telephone' },
  { file: 'college', said: 'We explain the same course fees all day', answer: 'It explains them, in Hindi and English.', alt: 'A man in a college admissions office looks up from his desk' },
  { file: 'recruiter', said: 'I can’t ring every person who applies', answer: 'It rings them and asks your first questions.', alt: 'A recruiter stands in an office corridor with a phone in one hand' },
]

const STEPS = [
  { who: 'You', title: 'Tell us why people ring', text: 'And what your team wants to know from each call.' },
  { who: 'We', title: 'Build it and test it', text: 'With noisy lines, unusual names and two people talking at once.' },
  { who: 'You', title: 'Ring it yourself', text: 'Ask what your callers ask, and tell us what to change.' },
  { who: 'Your callers', title: 'Get an answer', text: 'When it doesn’t know, it says so and asks your team.' },
] as const

/** The note the agent writes from the example call (lib/sampleCall.ts). */
const NOTE = [
  ['Wanted', 'An eye check-up, and the fees'],
  ['Told', 'It takes about 20 minutes'],
  ['Didn’t know', 'The fees'],
  ['Agreed', 'We ring back after five, on the same number'],
  ['Next step', 'Find out the fee before the call'],
] as const

function Calling() {
  const live = useDemo('call')
  /* Picking up runs through the browser, so it follows the browser talks' switch, not the one for real calls. */
  const talk = useDemo('avatar')
  const real = CALLS.filter((c) => c.url)
  return (
    <div className="vx-site">
      <main>
        <PickUp live={talk} title="It answers your calls in Hindi and English" lead="Callers say what they need, and your team gets a note. It rings people back too, at the time they ask." />

        <section className="fr ca-fast">
          <p><b>{FACTS.reply.value}</b> {FACTS.reply.text}</p>
          <p className="vx-fine">{FACTS.reply.how}</p>
        </section>

        {ACCENT_CLIPS.length ? <section className="fr"><h2>It speaks like your callers</h2><Recordings items={ACCENT_CLIPS} /></section> : null}
        {real.length ? <section className="fr" id="calls"><h2>Real calls</h2><Recordings items={real} /></section> : null}

        <Moments title="Not every call is simple" items={MOMENTS} />

        <section className="fr ca-note" id="how">
          <h2>In the morning, your team has the note</h2>
          <img src={asset('/assets/products/desk-morning.webp')} width={1600} height={893} alt="The same desk in the morning: a sheet of paper, a pen and a cup of tea." loading="lazy" />
          <dl aria-label="The note from the call above">{NOTE.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </section>

        {live ? (
          <TryIt id="call" title="Get a call from it now" lead="Type your number and it rings you.">
            <CallForm only="university" />
          </TryIt>
        ) : null}

        <Fit items={FIT} />

        <Steps title="You tell us. We test it. It picks up." items={STEPS}>
          <PriceAnchor text={PHONE_FROM} what="the Phone agent" />
        </Steps>
      </main>
      <Ending scene="phone" title="What do people ring you about?" button={ACTION.talk} />
    </div>
  )
}
