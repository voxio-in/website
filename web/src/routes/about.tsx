// About: the person who builds Voxio, in their own words. Photo and words come from lib/people.ts.
// Until they are there, the empty places show on a developer's machine only.

import { createFileRoute } from '@tanstack/react-router'

import { Band } from '#/components/site/Photo'
import { Faq } from '#/components/site/Accordion'
import { ButtonLink } from '#/components/site/Button'
import { pageHead } from '#/components/site/head'
import { Page } from '#/components/site/Page'
import Reveal from '#/components/site/Reveal'
import Section from '#/components/site/Section'
import { draft } from '#/lib/draft'
import { EPISODES, FOUNDER } from '#/lib/people'

export const Route = createFileRoute('/about')({
  head: () =>
    pageHead({
      path: '/about',
      title: 'About Voxio: Who Builds It and Why',
      description: 'Who builds Voxio, why, and what we have learned about machines that talk. We work from Singapore and India.',
    }),
  component: About,
})

const FAQ = [
  { q: 'How do we start?', a: 'Describe one person your team needs to talk to. We build that one first, and you try it before you decide.' },
  { q: 'Where does our data go?', a: 'Into your systems and the services needed to run the conversation. We do not train models on your conversations. How your data is handled is written into the agreement we sign.' },
  { q: 'Who is Echobotics?', a: 'Echobotics is our sister company. It helps people prepare for interviews, using our voice.' },
]

function Founder() {
  const { photo, name, why } = FOUNDER
  const words = why || (draft ? 'Your own words go here. Two or three short paragraphs, starting with the day you decided to do this.' : 'Voxio makes 3D avatars that people can talk to. A small team builds them, from Singapore and India.')
  return (
    <div className={`vx-founder${photo || draft ? '' : ' vx-founder--words'}`}>
      {photo ? <img src={photo} alt={name || 'The founder of Voxio'} /> : draft ? <div className="vx-portrait">Placeholder: your photo goes here</div> : null}
      <div>
        <h1>{why || draft ? 'Why I’m building Voxio' : 'Who builds Voxio'}</h1>
        <p>{words}</p>
        {name ? <p>{name}, founder</p> : null}
        <ButtonLink to="/contact">Write to us</ButtonLink>
      </div>
    </div>
  )
}

function About() {
  return (
    <Page top={<Founder />} closing={{ place: 'stars', title: 'Talk to us', lead: 'Tell us who your people need to talk to.', button: 'Write to us' }}>
      {EPISODES.length || draft ? (
        <Section title="How it started">
          {EPISODES.length
            ? EPISODES.map((e) => <p key={e.url}><a className="vx-link" href={e.url}>{e.title}</a> {e.note}</p>)
            : <p className="vx-line">Placeholder: the journey, in your own photos, goes here.</p>}
        </Section>
      ) : null}

      <Band name="pines" />

      <Section title="What we spend our time on">
        <Reveal className="vx-letter">
          <p>The voice is the easy part. The hard part is knowing when someone has finished speaking. Answer too soon and you talk over them. Wait too long and they think the line is dead.</p>
          <p>So most of our work goes into timing: when to speak, when to stop, and when to wait.</p>
          <p>You try a working avatar before you decide, and we tell you where it struggles.</p>
        </Reveal>
      </Section>

      <Section title="Questions about us"><Faq items={FAQ} /></Section>
    </Page>
  )
}
