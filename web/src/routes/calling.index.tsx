// Phone agent: stands on its own for people who arrive from a search and never see an avatar.

import { useRef } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import CallForm from '#/components/CallForm'
import CallScript, { type CallHandle } from '#/components/CallScript'
import Recordings from '#/components/Recordings'
import ButtonGroup from '#/components/site/ButtonGroup'
import BigScreen from '#/components/site/BigScreen'
import { Faq } from '#/components/site/Accordion'
import { Button, ButtonAnchor, ButtonLink } from '#/components/site/Button'
import { pageHead } from '#/components/site/head'
import { Page } from '#/components/site/Page'
import Rows from '#/components/site/Rows'
import Scene from '#/components/site/Scene'
import Section from '#/components/site/Section'
import SiteLink from '#/components/site/SiteLink'
import { ACCENT_CLIPS, CALLS } from '#/lib/recordings'
import { useDemo } from '#/lib/useDemo'

import '#/styles/demo.css'

export const Route = createFileRoute('/calling/')({
  head: () =>
    pageHead({
      path: '/calling',
      bar: '#071f24',
      title: 'AI Phone Agent in Hindi and English: Voxio',
      description: 'An AI that answers your calls in Hindi and English, books visits and stops to listen when the caller speaks. Your team gets a note. It says it is an AI.',
    }),
  component: Calling,
})

const FAQ = [
  { q: 'Which languages does it speak?', a: 'English, including Singapore English, and Hindi mixed with English. It switches when the caller does. Ask about any other language. We test it before your customers hear it.' },
  { q: 'What if it doesn’t know the answer?', a: 'It says so, and writes the question down for your team.' },
  { q: 'What if the call drops?', a: 'If the caller rings back the same day, it carries on from where they stopped.' },
  { q: 'Can it ring people too?', a: 'Yes. Reminders and follow-ups go out at the time you set. If someone says “later”, it rings when they asked it to. If it reaches an answering machine, it hangs up.' },
  { q: 'Where does it struggle?', a: 'Very noisy lines, unusual names, and two people talking at once. If your calls have these, we test them with you first.' },
  { q: 'What does it cost?', a: 'It depends on how many calls you get and which systems it works with. We quote per minute.' },
]

function Calling() {
  const live = useDemo('call')
  const call = useRef<CallHandle>(null)
  const more = CALLS.filter((c) => c.url).slice(1)
  return (
    <Page
      top={
        <Scene top place="seasunset" title="It answers your calls" lead="Callers say what they need. Your team gets a note.">
          <ButtonGroup>
            <Button tone="gold" onClick={() => call.current?.play()}>Hear a call</Button>
            {live ? <ButtonAnchor tone="soft" href="#call">Get a call</ButtonAnchor> : <ButtonLink tone="soft" to="/contact">Ask for yours</ButtonLink>}
          </ButtonGroup>
        </Scene>
      }
      closing={{ place: 'grasses', title: 'What do people ring you about?', button: 'Tell us' }}
    >
      <Section title="One call, start to finish" lead="Cut in, and it stops to listen.">
        <CallScript ref={call} />
      </Section>

      <Scene place="slope" title="It starts to answer in 400 milliseconds" lead="The median across 1,200 real phone calls." />

      {live ? (
        <Section id="call" title="Get a call from it now" lead="Type your number and it rings you. You can hang up at any time.">
          <BigScreen><div className="vx-live"><CallForm only="university" /></div></BigScreen>
        </Section>
      ) : null}
      {more.length ? <Section id="calls" title="More real calls"><Recordings items={more} /></Section> : null}
      {ACCENT_CLIPS.length ? <Section title="It speaks like your callers"><Recordings items={ACCENT_CLIPS} /></Section> : null}

      <Section id="how" title="Your team gets a short note of each call">
        <Rows
          note="The note from the call above"
          rows={[
            ['Wanted', 'An eye check-up, and the fees'],
            ['Told', 'It takes about 20 minutes'],
            ['Didn’t know', 'The fees'],
            ['Agreed', 'We ring back after five, on the same number'],
            ['Next step', 'Find out the fee before the call'],
          ]}
        />
      </Section>

      <Section id="questions" title="Common questions">
        <Faq items={FAQ} />
        <SiteLink className="vx-link" to="/pricing" hash="calling">See pricing</SiteLink>
      </Section>
    </Page>
  )
}
