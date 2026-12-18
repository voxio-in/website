// Customers: who uses the avatars and what for. Testimonials, Collaborations and the old calling
// pages redirect here, so every id below is a link target: keep them.

import { useEffect, type ReactNode } from 'react'
import { createFileRoute, useRouterState } from '@tanstack/react-router'

import { Band } from '#/components/site/Photo'
import ButtonGroup from '#/components/site/ButtonGroup'
import Accordion, { type Item } from '#/components/site/Accordion'
import { ButtonAnchor, ButtonLink } from '#/components/site/Button'
import { pageHead } from '#/components/site/head'
import { Page } from '#/components/site/Page'
import Reveal from '#/components/site/Reveal'
import Scene from '#/components/site/Scene'
import Section from '#/components/site/Section'
import { asset } from '#/lib/asset'

export const Route = createFileRoute('/work')({
  head: () =>
    pageHead({
      path: '/work',
      bar: '#071f24',
      title: 'Who Uses Voxio: SIT, MSF, Yellow Ribbon and More',
      description: 'Who practises with Voxio avatars, what they needed and what we built: the Singapore Institute of Technology, MSF, Yellow Ribbon Singapore and more.',
    }),
  component: Work,
})

function Story({ id, name, logo, title, children }: { id: string; name: string; logo: { src: string; width: number; height: number }; title: string; children: ReactNode }) {
  return (
    <article className="vx-story" id={id}>
      <Reveal className="vx-story-who"><img {...logo} alt="" loading="lazy" />{name}</Reveal>
      <Reveal><h2>{title}</h2>{children}</Reveal>
    </article>
  )
}

const body = (need: string, built: string, status: string) => <><p>{need}</p><p>{built}</p><p>{status}</p></>

const MORE: Item[] = [
  { id: 'echobotics', title: 'Echobotics, our sister company', note: 'First-round job interviews, by phone and on screen.', body: body(
    'Recruiters couldn’t ring every applicant, and candidates had nowhere to practise.',
    'We built the voice inside its four hiring products. It rings candidates, asks the opening questions, follows up on thin answers and writes the result back.',
    'In use. We run this company too, so read it as our own example.') },
  { id: 'partners', title: 'SilverWings XR', note: 'A voice agent and avatar for its own users.', body: body(
    'The team needed a way to answer routine questions so it could work on larger projects.',
    'Our voice agent and 3D avatar now meet its users first. SilverWings XR also delivered the Singapore training work with us.',
    'In use.') },
  { id: 'admissions', title: 'University admissions', note: 'Course and fee calls, in Hindi mixed with English.', body: body(
    'Callers ask the same questions all day and switch language mid-sentence.',
    'We built an agent that answers course, fee and eligibility questions, takes the caller’s name and interest, and follows them between Hindi and English.',
    'In use on an incoming line.') },
  { id: 'voxa', title: 'VOXA', note: 'Our voice inside another company’s product.', body: body(
    'VOXA needed a conversation engine for its own product in Singapore.',
    'It uses the same engine as the avatars, without our name on it.',
    'In use.') },
]

const BUILDING: Item[] = [
  { id: 'aic', title: 'Agency for Integrated Care', note: 'Training the people who train care officers.', body: body(
    'Trainers have to judge officers the same way across every group.',
    'We are building a shared practice case, so each trainer starts from the same standard.',
    'Not live yet.') },
  { id: 'acetek', title: 'Acetek College', note: 'A course on voice AI in shops and hotels.', body: body(
    'Students are entering a trade where the first voice a guest hears may not be a person.',
    'We are writing the course with the college. Students also build their own voice agent.',
    'Not live yet.') },
]

function Work() {
  // An old link can point at a story that is closed. Open it, then go to it.
  const hash = useRouterState({ select: (s) => s.location.hash })
  useEffect(() => {
    const el = hash ? document.getElementById(hash) : null
    if (!(el instanceof HTMLDetailsElement)) return
    el.open = true
    el.scrollIntoView()
  }, [hash])

  return (
    <Page
      top={
        <Scene top place="goldmist" title="People already practising with our avatars" lead="Who they are, and what they use it for.">
          <ButtonGroup>
            <ButtonAnchor tone="gold" href="#sit">Read the stories</ButtonAnchor>
            <ButtonLink tone="soft" to="/avatar">See the avatars</ButtonLink>
          </ButtonGroup>
        </Scene>
      }
      closing={{ place: 'hill', title: 'Tell us about your team', button: 'Tell us who you need' }}
    >
      <Story id="sit" name="Singapore Institute of Technology" logo={{ src: asset('/assets/SIT.png'), width: 1200, height: 549 }} title="Students talk to a patient before they meet a real one">
        <p>Students could name the disease, then freeze in front of a real patient. They needed somewhere to get the conversation wrong first.</p>
        <p>We built the patient. He says little, drifts off the point and gets uneasy when pushed too fast. The student runs the consultation.</p>
        <p>When it ends, he becomes the teacher. He goes through what they asked, and what they never asked. It runs on SIT’s own servers.</p>
      </Story>
      <Story id="singapore" name="Ministry of Social and Family Development, Singapore" logo={{ src: asset('/assets/MSF.png'), width: 250, height: 123 }} title="Officers practise with a resident who has already decided the answer is no">
        <p>Role-play with a polite colleague doesn’t prepare them for that meeting.</p>
        <p>We built an angry resident who gets louder when talked over, and calms down only when the officer does what would calm a person.</p>
      </Story>
      <Story id="yellow-ribbon" name="Yellow Ribbon Singapore" logo={{ src: asset('/assets/yellow-ribbon.png'), width: 661, height: 320 }} title="People practise for work before they’re released">
        <p>They are preparing for shop jobs, where an upset customer is part of the day.</p>
        <p>We built a customer demanding a refund. The trainee has to acknowledge the complaint, check the receipt, explain the policy and offer a remedy, in the right order.</p>
      </Story>

      <Section title="Also using our voice"><Accordion items={MORE} /></Section>

      <section className="vx-sec" id="quotes">
        <Reveal>
          <figure className="vx-quote">
            <blockquote>
              &ldquo;Adopting Voxio AI&rsquo;s voicebot and 3D avatar has fundamentally transformed our user engagement at
              SilverWings XR. It has empowered our team to shift focus from routine inquiries to high-value, complex
              projects, knowing our users are in capable hands.&rdquo;
            </blockquote>
            <figcaption>Kapil Chabria, CEO and founder, SilverWings XR</figcaption>
          </figure>
        </Reveal>
      </section>

      <Band name="sunflowers" />

      <Section id="building" title="Being built now"><Accordion items={BUILDING} /></Section>
    </Page>
  )
}
