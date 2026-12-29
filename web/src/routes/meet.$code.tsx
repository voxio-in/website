// The page a colleague's link opens (components/site/AfterTalk makes them): one person, for five minutes.
// There is no menu and nothing else to read, and a click anywhere on the picture starts it. Who they meet comes from the
// link (server/meet.ts). It never says why they get more time or who sent it: that is ours to know, not theirs.

import { createFileRoute } from '@tanstack/react-router'

import Brand from '#/components/site/Brand'
import { Button, ButtonLink } from '#/components/site/Button'
import { OneRoom } from '#/components/site/House'
import { PlainTop } from '#/components/site/Page'
import PickUp from '#/components/site/PickUp'
import SitDown from '#/components/site/SitDown'
import { characterById } from '#/lib/characters'
import { personaOf, type Guest } from '#/lib/meet'
import { useDemo } from '#/lib/useDemo'
import { readMeet } from '#/server/meet'

const SITE = 'https://voxio.in'
const waiting = (g: Guest) => (g.who === 'clinic' ? 'Ring this clinic' : `${personaOf(g.who).name} is waiting for you`)

export const Route = createFileRoute('/meet/$code')({
  loader: ({ params }) => readMeet({ data: { code: params.code } }),
  head: ({ loaderData: g }) => {
    const title = g ? waiting(g) : 'This link has ended | VoxioAgents'
    const about = 'An AI person by VoxioAgents. Talk out loud for five minutes, in your browser.'
    return {
      meta: [
        { title },
        { name: 'description', content: about },
        // A link for one person: never in a search result.
        { name: 'robots', content: 'noindex' },
        { name: 'theme-color', content: '#f5ecda' },
        { name: 'disabled-adaptations', content: 'watch' },
        // What the message shows under the link.
        { property: 'og:title', content: title },
        { property: 'og:description', content: about },
        ...(g ? [{ property: 'og:image', content: `${SITE}/assets/meet/${g.who}.jpg` }, { name: 'twitter:image', content: `${SITE}/assets/meet/${g.who}.jpg` }] : []),
      ],
    }
  },
  component: Meet,
})

function Meet() {
  const g = Route.useLoaderData()
  const live = useDemo('avatar')
  return (
    <div className="vx-site mt">
      <div className="mt-brand"><Brand /></div>
      <main>{g ? <Waiting g={g} live={live} /> : (
        <PlainTop title="This link has ended" lead="A link works for 30 days. You can still meet everyone on our website.">
          <ButtonLink to="/">Meet them</ButtonLink>
          <div className="vx-end" />
        </PlainTop>
      )}</main>
    </div>
  )
}

function Waiting({ g, live }: { g: Guest; live: boolean }) {
  const title = waiting(g)
  if (g.who === 'clinic') return <PickUp live={live} guest={g} title={title} lead="Ask for an appointment, in Hindi or English. An AI answers. You have five minutes." />
  const { brief, them } = characterById(g.who)
  const note = `You have five minutes with ${them}.`
  if (!g.house && (g.who === 'pr' || g.who === 'sr')) return <SitDown who={g.who} live={live} guest={g} title={title} lead={brief} note={note} />
  const go = () => document.querySelector<HTMLButtonElement>('.hs-one button.hs-box')?.click()
  return (
    <div className="mt-room hs">
      <h1>{title}</h1>
      <p className="vx-lead">{brief}</p>
      <p className="sd-note">{note}</p>
      <Button tone="gold" onClick={go}>Sit down and talk</Button>
      <OneRoom guest={g} live={live} />
      <p className="vx-fine">Uses your microphone, never your camera. We keep a transcript, not your voice.</p>
    </div>
  )
}
