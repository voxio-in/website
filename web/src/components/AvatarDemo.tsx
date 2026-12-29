// The live practice characters on /avatar: choose one, and talk. The face only, no camera.

import LiveRoom from '#/components/LiveRoom'
import { greeting } from '#/components/site/Greeting'
import Tabs from '#/components/site/Tabs'
import { CHARACTERS, characterById, type CharacterId } from '#/lib/characters'
import { useSlide } from '#/lib/slide'

export default function AvatarDemo({ who, onWho }: { who: CharacterId; onWho: (id: CharacterId) => void }) {
  const c = characterById(who)
  const { box, pick } = useSlide(CHARACTERS, who, onWho, CHARACTERS.map((x) => greeting(x.greet)))
  return (
    <div className="sheet-box vx-dark">
      <Tabs label="Who do you want to face?" options={CHARACTERS} value={who} onChange={pick} />
      <div className="vx-slide" ref={box}>
        <h2>{c.line}</h2>
        {/* Keyed: choosing someone else ends the conversation you were in. */}
        <LiveRoom key={who} c={c} />
      </div>
    </div>
  )
}
