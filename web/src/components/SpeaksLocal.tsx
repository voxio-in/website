// "Speaks like your callers": one short clip per country we have tested.
// Drop the recordings into public/audio/accents/<file>. A clip that is
// missing shows "Clip coming soon" instead of a broken player.
// Only list countries whose template has passed testing (TW and AU are held
// back until their retests are done).

import { useState } from 'react'

import '#/styles/speaks-local.css'

type Clip = { country: string; who: string; file: string }

const CLIPS: Clip[] = [
  { country: 'India', who: 'Hinglish, female, appointment booking', file: 'in-f.mp3' },
  { country: 'Singapore', who: 'Male, clinic booking', file: 'sg-m.mp3' },
  { country: 'Singapore', who: 'Female, clinic booking', file: 'sg-f.mp3' },
  { country: 'Hong Kong', who: 'Female, customer service', file: 'hk-f.mp3' },
  { country: 'Japan', who: 'Female, city office enquiry', file: 'jp-f.mp3' },
]

function ClipCard({ clip }: { clip: Clip }) {
  const [missing, setMissing] = useState(false)
  return (
    <div className="speaks-card">
      <span className="speaks-country">{clip.country}</span>
      <span className="speaks-who">{clip.who}</span>
      {missing ? (
        <span className="speaks-soon">Clip coming soon</span>
      ) : (
        <audio
          controls
          preload="none"
          src={`/audio/accents/${clip.file}`}
          onError={() => setMissing(true)}
        />
      )}
    </div>
  )
}

export default function SpeaksLocal({ lede }: { lede: string }) {
  return (
    <section className="section" id="accents">
      <div className="section-head rise">
        <span className="eyebrow">Speaks like your callers</span>
        <h2 className="section-title">
          Sounds like a local. <em>Still says it&rsquo;s an AI</em>.
        </h2>
        <p className="section-lede">{lede}</p>
      </div>
      <div className="speaks-grid rise" style={{ '--rd': '0.08s' } as React.CSSProperties}>
        {CLIPS.map((c) => (
          <ClipCard key={c.file} clip={c} />
        ))}
      </div>
      <p className="section-lede rise section-tail" style={{ '--rd': '0.12s' } as React.CSSProperties}>
        Each one is the same engine with a country template for how people there
        actually talk. Your own persona and script go on top. Your country isn&rsquo;t
        listed? Ask: we test a new one before we offer it.
      </p>
    </section>
  )
}
