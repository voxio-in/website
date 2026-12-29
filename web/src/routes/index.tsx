// Home. A customer waits across an empty chair; sitting down starts a live talk with her
// (components/site/SitDown). Every section answers the question the one before it raises: can I meet one
// (components/site/House), is it for my people, will it teach them, what do they take away, can you make ours,
// what do I have to do, what could go wrong. Keep that chain when you add or move one. SIT is a small line in two places, never a
// section of its own. Why this order: docs/SITE_ARGUMENT.md. Pictures and prompts: docs/home-concept.

import { createFileRoute } from '@tanstack/react-router'

import Fit from '#/components/site/Fit'
import House, { goIntoRoom } from '#/components/site/House'
import SitDown from '#/components/site/SitDown'
import Ending from '#/components/site/Ending'
import Questions from '#/components/site/Questions'
import Steps from '#/components/site/Steps'
import SiteLink from '#/components/site/SiteLink'
import { pageHead } from '#/components/site/head'
import { asset } from '#/lib/asset'
import { INR_PER_MINUTE, PRICES_SHOWN } from '#/lib/price'
import { useDemo } from '#/lib/useDemo'

export const Route = createFileRoute('/')({
  head: () =>
    pageHead({
      path: '/',
      title: 'VoxioAgents: 3D Avatars for Practising Hard Conversations',
      description: `Students and staff talk out loud to a 3D avatar patient, customer or applicant, then see what they missed. Used at Singapore Institute of Technology.${PRICES_SHOWN ? ` From ₹${INR_PER_MINUTE.toFixed(2)} a minute.` : ''}`,
    }),
  component: Home,
})

/** What a buyer has to answer inside their own organisation. The same facts as the avatar page's questions. */
const QUESTIONS = [
  ...(PRICES_SHOWN ? [{ q: 'What does it cost?', a: `₹${INR_PER_MINUTE * 60} for one person’s hour of practice, before tax.` }] : []),
  { q: 'Where does it run?', a: 'In a web browser, from a link. Or on your own servers, as at SIT.' },
  { q: 'Do you train on our conversations?', a: 'No. How long they are kept is written into the agreement.' },
  { q: 'Does it replace our trainers?', a: 'No. They approve every case and how it is scored.' },
  { q: 'Do people know it is an AI?', a: 'Yes. We tell them.' },
]

/** The same person and the same question, asked in two ways. */
const ASKED = [
  { how: 'Asked in a hurry', file: 'ask-closed', alt: 'An AI patient, an older woman at her kitchen table, smiles politely with her hands folded', you: 'Are you taking your tablets?', she: 'Yes, yes. All fine.' },
  { how: 'Asked with care', file: 'ask-open', alt: 'The same woman leans forward, one hand on a pill box that is still full', you: 'Many people find them hard to take. How is it for you?', she: 'They make me dizzy. I stopped last week.' },
]

/** Whose people it is for, in the buyer's own words, and the room of the house that answers it. */
const FIT = [
  { file: 'student', said: 'My students freeze in front of a patient', answer: 'Practise with Mrs\u00a0Koga', onGo: () => goIntoRoom('koga'), alt: 'A young health student in a teal tunic is about to open a ward curtain' },
  { file: 'staff', said: 'My new staff meet someone angry in their first week', answer: 'Practise with Mr\u00a0Muthu', onGo: () => goIntoRoom('muthu'), alt: 'A young woman in an apron stands behind a shop counter in her first week' },
  { file: 'jobseeker', said: 'Our job seekers have never had an interview', answer: 'Ask for an interviewer', onGo: () => goIntoRoom('yours'), alt: 'A man in a teal jacket waits outside an interview room with a folder on his knees' },
  { file: 'officer', said: 'My supervisors find it hard to say no', answer: 'Practise with Mr\u00a0Rahim', onGo: () => goIntoRoom('rahim'), alt: 'A supervisor stands beside a meeting table with a sheet of paper in her hand' },
] as const

/** Who does what, from the first message to the first talk. */
const STEPS = [
  { who: 'You', title: 'Tell us who they should meet', text: 'And what you want your people to learn.' },
  { who: 'We', title: 'Build the person', text: 'The face, the voice, the temper, and what they keep to themselves.' },
  { who: 'You', title: 'Try them first', text: 'Talk to them, and tell us what to change.' },
  { who: 'Your people', title: 'Open a link and talk', text: 'In a web browser. There is nothing to install.' },
] as const

/** What a buyer writes, and who we make from it. Nobody here is anywhere else on the site. */
const MADE = [
  { file: 'interviewer', said: 'She is interviewing you for a job. She does not smile, and she asks “why?” until you give a real answer.', alt: 'An AI interviewer in a dark jacket waits with a pen in her hand' },
  { file: 'landlord', said: 'He is owed two months of rent and has heard every excuse. He listens if you are honest first.', alt: 'An AI landlord leans on a table beside a closed folder, one eyebrow raised' },
]

const SIT = <img className="sit" src={asset('/assets/SIT.png')} width={1200} height={549} alt="Singapore Institute of Technology" />

function Home() {
  const live = useDemo('avatar')
  return (
    <div className="vx-site">
      <main>
        <SitDown
          who="pr" live={live} title="Practise the hard conversation before the real one"
          note={<SiteLink to="/work" hash="sit">Hundreds of students at {SIT} already do</SiteLink>}
        />

        <House live={live} title="Who will you talk to first?">
          <p className="vx-lead">Students at {SIT} already practise this way. Go into a room, or <SiteLink className="vx-link" to="/contact">ask us to make yours</SiteLink>.</p>
        </House>

        <Fit items={FIT} />

        <section className="fr fr-ask">
          <h2>She only opens up if you ask well</h2>
          <div>
            {ASKED.map((x) => (
              <figure key={x.how}>
                <figcaption>{x.how}</figcaption>
                <img src={asset(`/assets/people/${x.file}.webp`)} width={1376} height={768} alt={x.alt} loading="lazy" />
                <ul className="msg">
                  <li data-who="me" data-tail><p>{x.you}</p></li>
                  <li data-who="them" data-tail><p>{x.she}</p></li>
                </ul>
              </figure>
            ))}
          </div>
        </section>

        <section className="fr fr-review">
          <div>
            <h2>Then they see the question they missed</h2>
            <p>Your trainers approve each case and how it is scored.</p>
            <SiteLink className="vx-link" to="/avatar" hash="review">See an example review</SiteLink>
          </div>
          <ul aria-label="An example review">
            <li>Asked about diet</li>
            <li>Asked about exercise</li>
            <li>Asked about blood sugar</li>
            <li>Never asked if the tablets bother her</li>
          </ul>
        </section>

        <section className="fr fr-people">
          <h2>Tell us who you need. We make them.</h2>
          <p className="vx-lead">Two sentences are enough.</p>
          <ul>
            {MADE.map((x) => (
              <li key={x.file}>
                <span className="vx-fine">You write</span>
                <h3>“{x.said}”</h3>
                <img src={asset(`/assets/people/${x.file}.webp`)} width={1376} height={768} alt={x.alt} loading="lazy" />
              </li>
            ))}
          </ul>
        </section>

        <Steps title="You describe. We build. They talk." items={STEPS} />

        <Questions title="What your colleagues will ask you" items={QUESTIONS} />
      </main>

      <Ending scene="forest" title="Who should sit opposite your people?" button="Describe them" />
    </div>
  )
}
