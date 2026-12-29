// Customers: five of them, each behind a door of their own (components/site/Doors). Going in tells their story
// in short. Under the doors SIT is told in full, then what we built for the others, in words, then what is still
// being built. The people behind the doors are illustrations. Testimonials, Collaborations
// and the old calling pages redirect here, so every id below is a link target: keep them. Named clients and quotes
// pass through Cleared (written permission); each story ends with its result. Pictures: docs/home-concept/clips/customers.mjs.

import type { ReactNode } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button, ButtonLink } from '#/components/site/Button'
import Doors, { type Door } from '#/components/site/Doors'
import Ending from '#/components/site/Ending'
import Reveal from '#/components/site/Reveal'
import SiteLink from '#/components/site/SiteLink'
import { pageHead } from '#/components/site/head'
import { Cleared } from '#/components/site/Proof'
import { asset } from '#/lib/asset'
import { draft } from '#/lib/draft'
import { CLIENTS } from '#/lib/proof'
import { ACTION } from '#/components/site/places'

export const Route = createFileRoute('/work')({
  head: () =>
    pageHead({
      path: '/work',
      title: 'Who Uses VoxioAgents: Singapore Institute of Technology and More',
      description: 'Who practises with VoxioAgents avatars, what they needed, what we built and what changed, starting with the Singapore Institute of Technology.',
    }),
  component: Work,
})

type Customer = { id: string; name: string; what: string; need: string; built: string; status: string }

const USING: Customer[] = [
  { id: 'echobotics', name: 'Echobotics', what: 'First-round job interviews, by phone and on screen',
    need: 'Recruiters couldn’t ring every applicant, and candidates had nowhere to practise.',
    built: 'We built the voice inside its four hiring products. It rings candidates, asks the opening questions, follows up on thin answers and writes the result back.',
    status: 'In use.' },
  { id: 'admissions', name: 'University admissions', what: 'Course and fee calls, in Hindi mixed with English',
    need: 'Callers ask the same questions all day and switch language mid-sentence.',
    built: 'We built an agent that answers course, fee and eligibility questions, takes the caller’s name and interest, and follows them between Hindi and English.',
    status: 'In use on an incoming line.' },
  { id: 'partners', name: 'SilverWings XR', what: 'A voice agent and avatar for its own users',
    need: 'The team needed a way to answer routine questions so it could work on larger projects.',
    built: 'Our voice agent and 3D avatar now meet its users first. SilverWings XR also delivered the Singapore training work with us.',
    status: 'In use.' },
  { id: 'voxa', name: 'VOXA', what: 'Our voice inside another company’s product',
    need: 'VOXA needed a conversation engine for its own product in Singapore.',
    built: 'It uses the same engine as the avatars, without our name on it.',
    status: 'In use.' },
]

const BUILDING: Customer[] = [
  { id: 'aic', name: 'Agency for Integrated Care', what: 'Training the people who train care officers',
    need: 'Trainers have to judge officers the same way across every group.',
    built: 'We are building a shared practice case, so each trainer starts from the same standard.',
    status: 'Not live yet.' },
  { id: 'college', name: 'College', what: 'A course on voice AI in shops and hotels',
    need: 'Students are entering a trade where the first voice a guest hears may not be a person.',
    built: 'We are writing the course with the college. Students also build their own voice agent.',
    status: 'Not live yet.' },
]

/** What is told behind a door. */
const told = (name: string, what: string, text: string) => (back: () => void) => (
  <>
    <h2>{name}</h2>
    <p className="dr-what">{what}</p>
    <p className="vx-words">{text}</p>
    <div className="sd-row"><ButtonLink tone="gold" to="/contact">{ACTION.talk}</ButtonLink><Button tone="soft" onClick={back}>Go back out</Button></div>
  </>
)

/** Their short names on the wall, in the order of USING. SIT comes first. */
const SIGNS = [
  { file: 'recruiter', name: 'Echobotics', line: 'First job interviews' },
  { file: 'admissions', seen: 0.545, name: 'University admissions', line: 'Course and fee calls' },
  { file: 'studio', name: 'SilverWings XR', line: 'A voice agent and avatar' },
  { file: 'cafe', seen: 0.5, name: 'VOXA', line: 'Our voice in their product' },
] as const

const DOORS: Door[] = [
  { id: 'sit', file: 'student', name: 'Singapore Institute of Technology', line: 'Hundreds of students practise',
    story: told('Singapore Institute of Technology', 'Hundreds of students practise with an avatar patient', 'Students could name the disease, then freeze in front of a real patient. Now they get that conversation wrong here first, and see what they missed.') },
  ...USING.map((c, i) => ({ ...SIGNS[i]!, id: c.id, story: told(c.name, c.what, `${c.need} ${c.built}`) })),
]

function Told({ list, building }: { list: Customer[]; building?: boolean }) {
  return (
    <div className="cu-told">
      {list.map((c) => (
        <Reveal key={c.id}>
          <article id={c.id}>
            <h3>{c.name}</h3>
            <p className="cu-what">{c.what}</p>
            <dl>
              <dt>The problem</dt><dd>{c.need}</dd>
              <dt>{building ? 'What we are building' : 'What we built'}</dt><dd>{c.built}</dd>
              <dt>Now</dt><dd>{c.status}</dd>
            </dl>
          </article>
        </Reveal>
      ))}
    </div>
  )
}

function Story({ id, name, logo, title, children }: { id: string; name: string; logo: { src: string; width: number; height: number }; title: string; children: ReactNode }) {
  return (
    <article className="vx-story" id={id}>
      <Reveal className="vx-story-who"><img {...logo} alt="" loading="lazy" />{name}</Reveal>
      <Reveal><h2>{title}</h2>{children}</Reveal>
    </article>
  )
}

/** What changed for the client, in their words or numbers. Never invented: missing shows only in dev. */
function Result({ text }: { text: string | null }) {
  if (text) return <p className="vx-story-result">{text}</p>
  return draft ? <p className="vx-soon">Placeholder: what changed for them, a number or a quote</p> : null
}

function Work() {
  return (
    <div className="vx-site">
      <main>
        <header className="cu-top">
          <h1>Who uses VoxioAgents</h1>
          <Doors doors={DOORS} />
        </header>

        <section className="fr cu-sit" id="sit">
          <div>
            <img src={asset('/assets/SIT.png')} width={1200} height={549} alt="Singapore Institute of Technology" />
            <h2>Hundreds of students talk to a patient before they meet a real one</h2>
          </div>
          <img src={asset('/assets/people/clinic.webp')} width={1920} height={1080} alt="A student leans towards an older patient and listens to what he says." loading="lazy" />
          <ol className="trio">
            <li><h3>They froze</h3><p>Students could name the disease, then freeze in front of a real patient. They needed somewhere to get the conversation wrong first.</p></li>
            <li><h3>We built the patient</h3><p>He says little, drifts off the point and gets uneasy when pushed too fast. The student runs the consultation.</p></li>
            <li><h3>He tells them what they missed</h3><p>When it ends, he goes through what they asked, and what they never asked. It runs on SIT’s own servers.</p></li>
          </ol>
          <Result text={CLIENTS.find((c) => c.id === 'sit')?.result ?? null} />
          <SiteLink className="vx-link" to="/avatar">How the avatars work</SiteLink>
        </section>

        <Cleared id="msf"><Story id="singapore" name="Ministry of Social and Family Development, Singapore" logo={{ src: asset('/assets/MSF.png'), width: 250, height: 123 }} title="Officers practise with a resident who has already decided the answer is no">
          <p>Role-play with a polite colleague doesn’t prepare them for that meeting.</p>
          <p>We built an angry resident who gets louder when talked over, and calms down only when the officer does what would calm a person.</p>
          <Result text={null} />
        </Story></Cleared>
        <Cleared id="yellowRibbon"><Story id="yellow-ribbon" name="Yellow Ribbon Singapore" logo={{ src: asset('/assets/yellow-ribbon.png'), width: 661, height: 320 }} title="People practise for work before they’re released">
          <p>They are preparing for shop jobs, where an upset customer is part of the day.</p>
          <p>We built a customer demanding a refund. The trainee has to acknowledge the complaint, check the receipt, explain the policy and offer a remedy, in the right order.</p>
          <Result text={null} />
        </Story></Cleared>

        <section className="fr cu-list">
          <h2>Also using our voice</h2>
          <Told list={USING} />
        </section>

        <Cleared id="silverwingsQuote"><section className="vx-sec" id="quotes">
          <Reveal>
            <figure className="vx-quote">
              <blockquote>
                &ldquo;Adopting VoxioAgents AI&rsquo;s voicebot and 3D avatar has fundamentally transformed our user engagement at
                SilverWings XR. It has empowered our team to shift focus from routine inquiries to high-value, complex
                projects, knowing our users are in capable hands.&rdquo;
              </blockquote>
              <figcaption>Kapil Chabria, CEO and founder, SilverWings XR</figcaption>
            </figure>
          </Reveal>
        </section></Cleared>

        <section className="fr cu-list" id="building">
          <h2>Being built now</h2>
          <Told list={BUILDING} building />
        </section>
      </main>
      <Ending scene="hill" title="Tell us about your team" button={ACTION.talk} />
    </div>
  )
}
