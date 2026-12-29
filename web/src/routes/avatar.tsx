// 3D avatars, the main product. An applicant waits across an empty chair. Then, each section answering the one
// before: can I meet others, can I choose who sits there, how are they made, what is left after a talk.
// Pictures: docs/home-concept.

import { useEffect, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import AvatarDemo from '#/components/AvatarDemo'
import Ending from '#/components/site/Ending'
import SitDown from '#/components/site/SitDown'
import ReviewCard from '#/components/site/ReviewCard'
import ReviewShot from '#/components/site/ReviewShot'
import Stage from '#/components/site/Stage'
import Tabs from '#/components/site/Tabs'
import TryIt from '#/components/site/TryIt'
import { pageHead } from '#/components/site/head'
import { ACTION } from '#/components/site/places'
import { asset } from '#/lib/asset'
import { DESCRIBED } from '#/lib/avatars'
import { isCharacter, type CharacterId } from '#/lib/characters'
import { draft } from '#/lib/draft'
import { PRICES_SHOWN } from '#/lib/price'
import { CONVERSATION } from '#/lib/recordings'
import { useSlide } from '#/lib/slide'
import { useDemo } from '#/lib/useDemo'

import '#/styles/avatar.css'
import '#/styles/demo.css'

export const Route = createFileRoute('/avatar')({
  head: () =>
    pageHead({
      path: '/avatar',
      title: '3D Talking Avatars, Made From Your Description: VoxioAgents',
      description: `You choose their age, temper, language and what they keep to themselves. People talk to them out loud, then see what they missed.${PRICES_SHOWN ? ' ₹9.50 a minute.' : ''}`,
    }),
  component: Avatar,
})

const STEPS = [
  { title: 'Tell us who you need', text: 'Two sentences are enough: who they are, and what they keep to themselves.', src: asset('/assets/products/write.webp'), alt: 'A notebook with two pencil lines on a table, an empty gold chair behind it.' },
  { title: 'We build them, and you try them', text: 'You talk to them yourself and tell us what to change, before your people see them.', src: asset('/assets/people/guest.webp'), alt: 'An AI hotel guest waits at a reception counter, across from an empty chair.' },
  { title: 'Your people open a link and start talking', text: 'In a web browser. Afterwards each person sees what they asked and what they missed.', src: asset('/assets/products/link.webp'), alt: 'An open laptop with an empty teal chair in front of it.' },
] as const

type DescribedId = (typeof DESCRIBED)[number]['id']

/** Change who sits there: the sentence a buyer writes, and the four settings we make from it. */
function Described() {
  const [id, setId] = useState<DescribedId>(DESCRIBED[0].id)
  const { box, pick } = useSlide(DESCRIBED, id, setId, DESCRIBED.map((d) => d.still))
  const one = DESCRIBED.find((d) => d.id === id) ?? DESCRIBED[0]
  return (
    <section className="fr av-who">
      <h2>You decide who sits there</h2>
      <Tabs label="Avatar" options={DESCRIBED} value={id} onChange={pick} />
      <div className="vx-slide" ref={box}>
        <img key={id} src={one.still} width={1376} height={768} alt={one.alt} />
        <div>
          <p className="vx-fine">You write</p>
          <blockquote>&ldquo;{one.said}&rdquo;</blockquote>
          <p className="vx-fine">We build</p>
          <dl>{one.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </div>
      </div>
    </section>
  )
}

function Avatar() {
  const live = useDemo('avatar')
  const [who, setWho] = useState<CharacterId>('mm')
  // A link from a colleague names who to meet (Share in components/LiveRoom.tsx).
  useEffect(() => {
    const talk = new URLSearchParams(window.location.search).get('talk')
    if (isCharacter(talk)) setWho(talk)
  }, [])

  return (
    <div className="vx-site">
      <main>
        <SitDown who="sr" live={live} title="3D avatars your people practise with" lead="You choose their age, temper, language and what they keep to themselves." />

        {live ? (
          <TryIt title="Talk to someone else" lead="Your browser will ask to use the microphone.">
            <AvatarDemo who={who} onWho={setWho} />
          </TryIt>
        ) : null}

        <Described />

        <section className="fr">
          <h2>Two sentences, then a person</h2>
          <ol className="trio">
            {STEPS.map((x) => <li key={x.title}><img src={x.src} width={1280} height={720} alt={x.alt} loading="lazy" /><h3>{x.title}</h3><p>{x.text}</p></li>)}
          </ol>
        </section>

        <section className="fr av-review" id="review">
          <h2>Afterwards, people see what they missed</h2>
          <div><ReviewShot /><ReviewCard /></div>
        </section>

        {CONVERSATION || draft ? <section className="fr"><h2>Watch a whole conversation</h2><Stage loop video={CONVERSATION} soon="Placeholder: one full conversation with an avatar, with sound" /></section> : null}
      </main>
      <Ending scene="avatar" title="Who do you need?" button={ACTION.describe} />
    </div>
  )
}
