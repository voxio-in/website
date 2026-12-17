// Avatars: one talking, how they are described, how they are made, what people see afterwards.

import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import AvatarDemo, { type CharacterId } from '#/components/AvatarDemo'
import ButtonGroup from '#/components/site/ButtonGroup'
import BigScreen from '#/components/site/BigScreen'
import { Faq } from '#/components/site/Accordion'
import { ButtonAnchor, ButtonLink } from '#/components/site/Button'
import { pageHead } from '#/components/site/head'
import { Page } from '#/components/site/Page'
import Reveal from '#/components/site/Reveal'
import Rows, { Columns } from '#/components/site/Rows'
import Scene from '#/components/site/Scene'
import Section from '#/components/site/Section'
import SiteLink from '#/components/site/SiteLink'
import Stage from '#/components/site/Stage'
import { draft } from '#/lib/draft'
import { CONVERSATION } from '#/lib/recordings'
import { useDemo } from '#/lib/useDemo'

import '#/styles/avatar.css'
import '#/styles/demo.css'

export const Route = createFileRoute('/avatar')({
  head: () =>
    pageHead({
      path: '/avatar',
      bar: '#071f24',
      title: '3D Talking Avatars, Made From Your Description: Voxio',
      description: 'You choose their age, temper, language and what they keep to themselves. People talk to them out loud, then see what they missed. ₹9.50 a minute.',
    }),
  component: Avatar,
})

const STEPS = [
  { photo: 'frond', title: 'Tell us who you need' },
  { photo: 'yellowflower', title: 'We build them, and you try them' },
  { photo: 'goldriver', title: 'Your people open a link and start talking' },
] as const

const FAQ = [
  { q: 'Which languages do they speak?', a: 'English, including Singapore English, and Hindi mixed with English. Ask about any other language. We test it before your people hear it.' },
  { q: 'Do people know they are talking to an AI?', a: 'Yes. We tell them.' },
  { q: 'Does it replace our trainers?', a: 'No. Your trainers approve each case and how it is scored.' },
  { q: 'Where does it run?', a: 'In a web browser, from a link. It can also run on your own servers, as it does at SIT.' },
  { q: 'What happens to the conversations?', a: 'We do not train models on them. How they are kept, and for how long, is written into the agreement we sign.' },
]

function Avatar() {
  const live = useDemo('avatar')
  const [who, setWho] = useState<CharacterId>('vps')
  const watch = CONVERSATION !== null || draft

  return (
    <Page
      top={
        <Scene top place="monstera" title="Anyone you can describe" lead="Their age, temper, language and what they keep to themselves.">
          <ButtonGroup>
            {watch ? <ButtonAnchor tone="gold" href="#watch">Watch one talk</ButtonAnchor> : null}
            {live ? <ButtonAnchor tone={watch ? 'soft' : 'gold'} href="#try">Talk to one</ButtonAnchor> : null}
            {watch && live ? null : <ButtonLink tone={watch || live ? 'soft' : 'gold'} to="/contact">Describe yours</ButtonLink>}
          </ButtonGroup>
        </Scene>
      }
      closing={{ place: 'fern', title: 'Who do you need?', lead: 'Describe them in two sentences. We’ll build them, and you try them live.', button: 'Describe them to us' }}
    >
      {watch ? (
        <Section id="watch" title="One whole conversation">
          <Stage video={CONVERSATION} alt="A conversation with an avatar" soon="Placeholder: one full conversation, with sound, goes here" />
        </Section>
      ) : null}

      <Section title="You decide who they are">
        <div className="vx-split">
          <Reveal><blockquote>&ldquo;A 60-year-old who is scared of needles and won&rsquo;t say so unless you ask.&rdquo;</blockquote></Reveal>
          <Rows
            rows={[
              ['Age', '60'],
              ['Temper', 'Polite, and changes the subject'],
              ['Language', 'Hindi mixed with English'],
              ['Keeps back', 'The needles frighten them'],
            ]}
          />
        </div>
      </Section>

      <Section title="From your description to a live conversation"><Columns numbered items={STEPS} /></Section>

      <Section title="Afterwards, people see what they missed">
        <Rows
          note="An example review, written for this page"
          rows={[
            ['Went well', 'Opened warmly and let him finish.'],
            ['Asked about', 'Diet, exercise and blood sugar readings.'],
            ['Never asked', 'Whether the tablets bother him.'],
            ['Turning point', 'He changed the subject when tablets came up, and the student moved on.'],
            ['Try next time', <>&ldquo;Many people find these hard to take every day. How has it been for you?&rdquo;</>],
          ]}
        />
      </Section>

      {live ? (
        <Section id="try" title="Talk to one now" lead="Your browser will ask to use the microphone.">
          <BigScreen><div className="vx-live"><AvatarDemo who={who} onWho={setWho} /></div></BigScreen>
        </Section>
      ) : null}

      <Section id="questions" title="Common questions">
        <Faq items={FAQ} />
        <SiteLink className="vx-link" to="/pricing">See what it costs</SiteLink>
      </Section>
    </Page>
  )
}
