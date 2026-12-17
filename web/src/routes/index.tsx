// Home: one thing, the avatars. What they are, a few to look at, what they are for, who uses them.

import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import ButtonGroup from '#/components/site/ButtonGroup'
import SiteLink from '#/components/site/SiteLink'
import Reveal from '#/components/site/Reveal'
import Photo from '#/components/site/Photo'
import { ButtonAnchor, ButtonLink } from '#/components/site/Button'
import { pageHead } from '#/components/site/head'
import { Page } from '#/components/site/Page'
import { Columns } from '#/components/site/Rows'
import Scene from '#/components/site/Scene'
import Section from '#/components/site/Section'
import Stage from '#/components/site/Stage'
import Tabs from '#/components/site/Tabs'
import { AVATARS } from '#/lib/avatars'
import { useSwipe } from '#/lib/useSwipe'

export const Route = createFileRoute('/')({
  head: () =>
    pageHead({
      path: '/',
      bar: '#071f24',
      title: 'Voxio: 3D Avatars People Can Talk To',
      description: '3D avatars that can be anyone you need. People talk to them out loud, and they answer like a person would.',
    }),
  component: Home,
})

const USES = [
  { photo: 'agave', title: 'Practice', text: 'Students and staff rehearse a hard conversation, then see what they missed.' },
  { photo: 'daisy', title: 'Interviews', text: 'Candidates answer an interviewer who listens and asks the next question.' },
  { photo: 'drops', title: 'Front desk', text: 'A face that greets visitors and answers their questions. We can build this with you.' },
] as const

const HALF = '(max-width: 640px) 100vw, 560px'

function Home() {
  return (
    <Page
      top={
        <Scene top tall place="cloudline" title="3D avatars that can be anyone you need" lead="People talk to them out loud, and they answer like a person would.">
          <ButtonGroup>
            <ButtonAnchor tone="gold" href="#meet">Meet the avatars</ButtonAnchor>
            <ButtonLink tone="soft" to="/contact">Describe yours</ButtonLink>
          </ButtonGroup>
        </Scene>
      }
      closing={{ place: 'goldpeaks', title: 'Who do you need?', lead: 'Describe them in two sentences. We’ll build them, and you try them live.', button: 'Describe them to us' }}
    >
      <div className="vx-names">
        <span>Singapore Institute of Technology</span>
        <span>Ministry of Social and Family Development</span>
        <span>Yellow Ribbon Singapore</span>
      </div>
      <Meet />
      <Section title="What you can use them for"><Columns items={USES} /></Section>
      <Scene place="mistforest" title="SIT students practise on a patient who isn’t real" lead="They learn what to ask before they meet a real one.">
        <ButtonLink tone="gold" to="/work" hash="sit">Read their story</ButtonLink>
      </Scene>
      <Section title="We also answer phones and fill in forms">
        <Reveal stagger className="vx-cards">
          <SiteLink to="/calling"><Photo name="ridges" sizes={HALF} /><h3>Phone agent</h3><p>It answers your calls in Hindi and English, and your team gets a note.</p></SiteLink>
          <SiteLink to="/webnav"><Photo name="greenwave" sizes={HALF} /><h3>Website helper</h3><p>People say what they need, and your website does it while they watch.</p></SiteLink>
        </Reveal>
      </Section>
    </Page>
  )
}

function Meet() {
  const [id, setId] = useState(AVATARS[0]!.id)
  const who = AVATARS.find((a) => a.id === id)!
  const swipe = useSwipe((step) => {
    const next = AVATARS[AVATARS.indexOf(who) + step]
    if (next) setId(next.id)
  })
  return (
    <Section id="meet" title="Meet a few of them">
      <p className="vx-line vx-fade" key={id}>{who.line}</p>
      <div className="vx-show" {...swipe}>
        <Stage video={who.video} still={who.still} alt={who.alt} soon={`Placeholder: ${who.name.toLowerCase()} video goes here`} />
        <Tabs label="Choose an avatar" options={AVATARS} value={id} onChange={setId} />
      </div>
    </Section>
  )
}
