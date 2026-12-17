// The live practice avatars on /avatar: three characters, the face only, no camera.

import VoiceRoom from '#/components/VoiceRoom'
import type { DemoId } from '#/lib/demos'

export const CHARACTERS = [
  { id: 'vps', name: 'Mr Nair', line: 'A patient who avoids the question.', brief: 'You are his doctor. He says he is fine. Find out what is worrying him.', start: 'Talk to Mr Nair' },
  { id: 'mm', name: 'Mr Muthu', line: 'An applicant who arrived angry.', brief: 'You work at the help desk. His application was turned down and he wants answers.', start: 'Talk to Mr Muthu' },
  { id: 'pr', name: 'A shirt return', line: 'A customer who wants a refund.', brief: 'You work in the shop. The customer is returning a shirt and is not in the mood to wait.', start: 'Talk to the customer' },
] as const satisfies readonly { id: DemoId; name: string; line: string; brief: string; start: string }[]

export type CharacterId = (typeof CHARACTERS)[number]['id']

export default function AvatarDemo({ who, onWho }: { who: CharacterId; onWho: (id: CharacterId) => void }) {
  const c = CHARACTERS.find((x) => x.id === who)!
  return (
    <div className="sheet-box">
      <div className="who-tabs" role="group" aria-label="Who do you want to face?">
        {CHARACTERS.map((x) => (
          <button key={x.id} type="button" aria-pressed={x.id === who} onClick={() => onWho(x.id)}>{x.name}</button>
        ))}
      </div>
      <h2>{c.line}</h2>
      <p>{c.brief}</p>
      {/* Keyed: choosing someone else ends the conversation you were in. */}
      <VoiceRoom key={who} demoId={who} simple startLabel={c.start} idleFace={<span />} />
      <p className="fine">Uses your microphone, not your camera. Five minutes at most. We keep a written transcript, not your audio.</p>
    </div>
  )
}
