// Website helper: a form that fills itself from one request, then the same thing live.

import { useRef } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import FormDemo, { type DemoHandle } from '#/components/FormDemo'
import ButtonGroup from '#/components/site/ButtonGroup'
import BigScreen from '#/components/site/BigScreen'
import { Faq } from '#/components/site/Accordion'
import { Button, ButtonAnchor, ButtonLink } from '#/components/site/Button'
import { pageHead } from '#/components/site/head'
import { Page } from '#/components/site/Page'
import { Columns } from '#/components/site/Rows'
import Scene from '#/components/site/Scene'
import Section from '#/components/site/Section'
import SiteLink from '#/components/site/SiteLink'
import Stage from '#/components/site/Stage'
import WebActionRoom from '#/components/WebActionRoom'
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
      bar: '#071f24',
      title: 'AI Website Helper That Fills Forms: Voxio',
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
  { photo: 'forestroad', title: 'You choose the pages', text: 'It uses only the pages and buttons you allow.' },
  { photo: 'smallflower', title: 'It stops before sending', text: 'The person checks the form and presses the last button.' },
  { photo: 'river', title: 'It leaves secrets alone', text: 'Passwords and one-time codes are for the person to type.' },
] as const

const FAQ = [
  { q: 'Which pages is it good for?', a: 'Long forms, pages people can’t find in the menu, and jobs your staff do twice a year and forget how to do.' },
  { q: 'Do people have to talk to it?', a: 'No. They can type or talk.' },
  { q: 'How do we add it?', a: 'Your developer adds one script tag and your pages stay as they are. Then we set up the steps with you.' },
]

function Webnav() {
  const live = useDemo('site')
  const demo = useRef<DemoHandle>(null)
  return (
    <Page
      top={
        <Scene top place="milkyway" title={<>People say what they need. <br />Your website does it.</>}>
          <ButtonGroup>
            <Button tone="gold" onClick={() => demo.current?.start()}>Watch it fill a form</Button>
            {live ? <ButtonAnchor tone="soft" href="#live">Try it</ButtonAnchor> : <ButtonLink tone="soft" to="/contact">Ask for yours</ButtonLink>}
          </ButtonGroup>
        </Scene>
      }
      closing={{ place: 'darkridge', title: 'Where do people get stuck on your site?', button: 'Show us the page' }}
    >
      <Section title="One request fills nine boxes">
        <BigScreen><FormDemo ref={demo} form={NEW_PATIENT} samples={NEW_PATIENTS} tried="I watched it fill the long form on the sample hospital website." /></BigScreen>
      </Section>

      {live ? (
        <Section id="live" title="Try it with your own words" lead="Type what you need, the way you’d say it.">
          <BigScreen><div className="vx-live"><WebActionRoom fixed={LIVE} /></div></BigScreen>
        </Section>
      ) : null}
      {WEBSITE_VIDEO ? <Section title="Watch it on a real website"><Stage video={WEBSITE_VIDEO} soon="The helper on a real website" /></Section> : null}

      <Section title="What it can touch"><Columns items={LIMITS} /></Section>

      <Section id="questions" title="Common questions">
        <Faq items={FAQ} />
        <SiteLink className="vx-link" to="/docs">See how a developer adds it</SiteLink>
      </Section>
    </Page>
  )
}
