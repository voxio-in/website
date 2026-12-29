// Website helper: the working form demo stands on a desk like a screen, then the one key it leaves to
// the person, then the same thing live.

import { useRef } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import FormDemo, { type DemoHandle } from '#/components/FormDemo'
import WebActionRoom from '#/components/WebActionRoom'
import PriceAnchor from '#/components/site/Anchor'
import BigScreen from '#/components/site/BigScreen'
import ButtonGroup from '#/components/site/ButtonGroup'
import { Button, ButtonAnchor, ButtonLink } from '#/components/site/Button'
import Ending from '#/components/site/Ending'
import Opening from '#/components/site/Opening'
import Fit, { type FitItem } from '#/components/site/Fit'
import Moments, { type Moment } from '#/components/site/Moments'
import Steps from '#/components/site/Steps'
import SiteLink from '#/components/site/SiteLink'
import Stage from '#/components/site/Stage'
import TryIt from '#/components/site/TryIt'
import { pageHead } from '#/components/site/head'
import { ACTION } from '#/components/site/places'
import { asset } from '#/lib/asset'
import { draft } from '#/lib/draft'
import { WEBNAV_FROM } from '#/lib/price'
import { WEBSITE_VIDEO } from '#/lib/recordings'
import { NEW_PATIENT, NEW_PATIENTS } from '#/lib/samples'
import { useDemo } from '#/lib/useDemo'

import '#/styles/avatar.css'
import '#/styles/demo.css'
import '#/styles/sites.css'
import '#/styles/surfaces.css'
import '#/styles/webnav.css'

export const Route = createFileRoute('/webnav')({
  head: () =>
    pageHead({
      path: '/webnav',
      title: 'AI Website Helper That Fills Forms: VoxioAgents',
      description: 'People say or type what they need. It finds the page, fills the form while they watch and stops before sending. They press the last button.',
    }),
  component: Webnav,
})

const LIVE = {
  surface: 'clinic' as const,
  tasks: [
    { label: 'Book an eye check-up', ask: 'I want to book an eye check-up for myself, the earliest appointment please.' },
    { label: 'Book a skin appointment', ask: 'I have had a rash for two weeks. Please book me the earliest appointment.' },
  ],
}

const LIMITS = [
  { title: 'You choose the pages', text: 'It uses only the pages and buttons you allow.' },
  { title: 'It stops before sending', text: 'The person checks the form and presses the last button.' },
  { title: 'It leaves secrets alone', text: 'Passwords and one-time codes are for the person to type.' },
] as const

/** What else can happen (docs: web-actions-map, steps-guide-on-website, web-actions-safety). */
const MOMENTS: Moment[] = [
  { title: 'They can’t find a page', said: [{ who: 'me', text: 'Where do I change my address?' }, { who: 'them', text: 'In your account, under Delivery. Shall I open it?' }] },
  { title: 'Something is missing', said: [{ who: 'me', text: 'Book me a cleaning on Monday.' }, { who: 'them', text: 'I’ve chosen Cleaning and Monday. What is your name?' }] },
  { title: 'It needs a password', said: [{ who: 'them', text: 'Please type your password yourself. I’ll wait.' }, { who: 'me', text: 'Done.' }] },
]

const FIT: FitItem[] = [
  { file: 'daughter', said: 'Families give up halfway through our form', answer: 'They say it once, and it fills the form.', alt: 'A woman sits at a laptop with her mother standing behind her' },
  { file: 'colleague', said: 'Our staff do it twice a year and forget how', answer: 'It does the steps with them.', alt: 'A man in a work jacket stands beside a desk with an open laptop' },
  { file: 'visitor', said: 'Older visitors can’t find the right page', answer: 'They ask, and it opens the page.', alt: 'An older man in an armchair holds a tablet on his knees' },
]

const STEPS = [
  { who: 'You', title: 'Show us where they get stuck', text: 'A long form, a hidden page, or a job nobody remembers.' },
  { who: 'Your developer', title: 'Adds one line', text: 'Your pages stay as they are.' },
  { who: 'We', title: 'Set it up with you', text: 'And try it on your own pages before anyone else does.' },
  { who: 'Your visitors', title: 'Say what they need', text: 'They can talk or type.' },
] as const

function Webnav() {
  const live = useDemo('site')
  const demo = useRef<DemoHandle>(null)
  return (
    <div className="vx-site">
      <main>
        <Opening
          title={<>People say what they need. <br />Your website does it.</>}
          lead="Nine boxes from one request, filled while they watch. It stops before sending."
          go={
            <ButtonGroup>
              <Button tone="gold" onClick={() => demo.current?.start()}>Watch it fill a form</Button>
              {live ? <ButtonAnchor tone="soft" href="#live">Try it</ButtonAnchor> : <ButtonLink tone="soft" to="/contact">{ACTION.talk}</ButtonLink>}
            </ButtonGroup>
          }
        >
          <div className="wn-screen">
            <BigScreen><FormDemo ref={demo} form={NEW_PATIENT} samples={NEW_PATIENTS} tried="I watched it fill the long form on the sample hospital website." /></BigScreen>
          </div>
        </Opening>

        <section className="fr wn-key">
          <img src={asset('/assets/products/last-button.webp')} width={2000} height={1116} alt="A young woman smiles and presses the one big gold button on the table in front of her." loading="lazy" />
          <h2>They press the last button</h2>
          <ul className="trio">{LIMITS.map((x) => <li key={x.title}><h3>{x.title}</h3><p>{x.text}</p></li>)}</ul>
        </section>

        <Moments title="What else can they ask?" items={MOMENTS} />

        {live ? (
          <TryIt id="live" title="Try it with your own words" lead="Type what you need, the way you’d say it.">
            <WebActionRoom fixed={LIVE} />
          </TryIt>
        ) : null}
        {WEBSITE_VIDEO || draft ? <section className="fr"><h2>Watch it on a real website</h2><Stage video={WEBSITE_VIDEO} soon="Placeholder: the helper filling a form on a real website" /></section> : null}

        <Fit items={FIT} />

        <Steps title="One line on your site, and it helps" items={STEPS}>
          <PriceAnchor text={WEBNAV_FROM} what="the Website helper" />
          <SiteLink className="vx-link" to="/docs">See how a developer adds it</SiteLink>
        </Steps>
      </main>
      <Ending scene="web" title="Where do people get stuck on your site?" button={ACTION.talk} />
    </div>
  )
}
