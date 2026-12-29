// About: what we built, said by the company. Each step answers what the one before makes you ask: who are you, can I meet one,
// what is hard about it, what else can it do, is it quick enough, who trusts it. No founder story, name or photo.
// Never say that nobody else has an avatar that moves: others do. Pictures: docs/home-concept/clips/questions.mjs.

import { createFileRoute } from '@tanstack/react-router'

import Messages from '#/components/Messages'
import ButtonGroup from '#/components/site/ButtonGroup'
import { ButtonLink } from '#/components/site/Button'
import Ending from '#/components/site/Ending'
import Film from '#/components/site/Film'
import Moments, { type Moment } from '#/components/site/Moments'
import Scenes, { type Scene } from '#/components/site/Scenes'
import { pageHead } from '#/components/site/head'
import { ACTION } from '#/components/site/places'
import { asset } from '#/lib/asset'
import { FACTS } from '#/lib/proof'
import { NEW_PATIENTS } from '#/lib/samples'

export const Route = createFileRoute('/about')({
  head: () =>
    pageHead({
      path: '/about',
      title: 'About VoxioAgents: AI People That Listen, Move and Act',
      description: 'Others make a face. We make the person: AI people that listen, choose their own movements, use a website for you and answer the phone in 400 ms, on an engine we built ourselves.',
    }),
  component: About,
})

/** The same talk three times. What goes wrong is said in words: a gap between bubbles alone looks like a mistake on the page. */
const MOMENTS: Moment[] = [
  { title: 'Too early, and it cuts you off', said: [
    { who: 'me', text: 'My knee hurts when I, um…' }, { who: 'them', text: 'Which knee is it?', note: 'You are still thinking' }, { who: 'me', text: 'Wait, I wasn’t finished.' },
  ] },
  { title: 'Too late, and you think it has gone', said: [
    { who: 'me', text: 'My knee hurts when I climb the stairs.' }, { who: 'me', text: 'Hello? Are you there?', note: 'Nobody speaks for five seconds' },
  ] },
  { title: 'Ours waits until you finish', said: [
    { who: 'me', text: 'My knee hurts when I, um…' }, { who: 'me', text: 'climb the stairs.', note: 'It hears that you are still thinking' }, { who: 'them', text: 'How long has it hurt?' },
  ] },
]

/** Who stands beside Mrs Koga in the opening. `at`: where their face is across the picture. */
const CAST = [
  { src: '/assets/house/muthu-live.webp', at: 70, who: 'Angry applicant', name: 'Mr Muthu' },
  { src: '/assets/house/sarah-live.webp', at: 63, who: 'Upset applicant', name: 'Sarah' },
  { src: '/assets/avatars/customer.webp', at: 50, who: 'Customer', name: 'Mrs Lim' },
  { src: '/assets/house/rahim-live.webp', at: 66, who: 'Boss in a hurry', name: 'Mr Rahim' },
] as const

/** One stage for the whole opening. As you read on, the others step aside and Mrs Koga's frame opens into the
    whole screen; then it closes into the window of a website, and the window opens into a front desk at night. */
const stage = (at: number) => (
  <div className="ab-cast" data-at={at}>
    {CAST.map((c) => (
      <figure key={c.name}>
        <img src={asset(c.src)} width={1920} height={1080} style={{ objectPosition: `${c.at}% 0` }} alt={`${c.name}, an AI person we made`} />
        <figcaption>{c.who}</figcaption>
      </figure>
    ))}
    <p>Patient</p>
    <div className="ab-one">
      <div className="ab-her">
        <Film on={at < 3} src={asset('/assets/house/koga-live.mp4')} poster={asset('/assets/house/koga-live.webp')} alt="Mrs Koga, one of our AI patients, sits on a golden chair and looks at you." />
        <Film on={at === 2} once src={asset('/assets/about/koga-hand.mp4')} />
      </div>
    </div>
    <div className="ab-form"><Film on={at === 3} src={asset('/assets/about/form.mp4')} poster={asset('/assets/about/form.webp')} alt="Our website helper finds the right form on a sample hospital website and fills in nine boxes." /></div>
    <div className="ab-night"><div><Film on={at === 4} src={asset('/assets/about/phone.mp4')} poster={asset('/assets/about/phone.webp')} alt="A clinic’s front desk at night. Nobody is there, and the phone is ringing." /></div></div>
  </div>
)

const BUILT: Scene[] = [
  { id: 'people',
    words: <>
      <h1>Others make a face. <br />We make the person.</h1>
      <p className="vx-lead">AI people that listen, move and get things done.</p>
      <ButtonGroup><ButtonLink tone="gold" to="/contact">{ACTION.talk}</ButtonLink><ButtonLink tone="soft" to="/avatar">Talk to one</ButtonLink></ButtonGroup>
    </> },
  { id: 'patient',
    words: <>
      <h2>Meet Mrs Koga, one of our AI patients</h2>
      <p>She tells you it is only her shoulder. If you ask well, you find out there is more.</p>
    </> },
  { id: 'moves',
    words: <>
      <h2>She chooses her own movements</h2>
      <p>She hears what you say, her mood changes, and she picks the movement that fits.</p>
      <Messages label="A moment from a talk with Mrs Koga" lines={[{ who: 'me', text: 'Do you feel it anywhere else?' }, { who: 'them', text: 'Here, sometimes. It is nothing.' }]} />
    </> },
  { id: 'website',
    words: <>
      <p className="sc-meet">Meet the website helper</p>
      <h2><b>{FACTS.form.value}</b> {FACTS.form.text}</h2>
      <Messages label="The request" lines={[{ who: 'me', text: `${NEW_PATIENTS[0]!.ask}.` }]} />
      <p>It finds the page, fills in the form and stops. You press the last button.</p>
    </> },
  { id: 'phone', tone: 'dark',
    words: <>
      <p className="sc-meet">Meet the phone agent</p>
      <h2><b>{FACTS.reply.value}</b> {FACTS.reply.text}</h2>
      <p>Day or night, in Hindi and English.</p>
      <p className="vx-fine">{FACTS.reply.how}</p>
    </> },
]

const TRUSTED: Scene[] = [
  { id: 'sit',
    words: <>
      <img className="sit" src={asset('/assets/SIT.png')} width={1200} height={549} alt="Singapore Institute of Technology" />
      <h2>Hundreds of students practise with it</h2>
      <p>The engine is our own, so it can run on the institute’s own servers.</p>
      <ButtonLink tone="soft" to="/work">Who else uses it</ButtonLink>
    </> },
]

function About() {
  return (
    <div className="vx-site">
      <main>
        <Scenes scenes={BUILT} back={stage} className="ab" />

        <Moments title="The hard part is knowing when to speak" lead="People stop to think in the middle of a sentence. It has to know a pause from the end." items={MOMENTS} />

        <Scenes
          scenes={TRUSTED}
          back={() => <img src={asset('/assets/about/room.webp')} width={2400} height={1340} alt="Students sit at a row of desks, each talking to an older person on a large screen." loading="lazy" />}
        />
      </main>
      <Ending scene="about" title="Who do your people need to talk to?" button={ACTION.describe} />
    </div>
  )
}
