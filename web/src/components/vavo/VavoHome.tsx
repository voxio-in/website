// VAvo on the Home card. His eyes follow the mouse, and pointed at he says something. A click plays one scene this person hasn't seen, on the
// card, then he is back where he stood. Nothing on screen says so: no hand, no label.

import { useLayoutEffect, useRef, useState } from 'react'

import Vavo from './Vavo'
import { calm } from '#/lib/motion'
import { nextNote } from '#/lib/vavo/hover'
import { Scene } from './Scene'

const SIZE = 92
const MOVE_MS = 350

export function VavoHome() {
  const him = useRef<HTMLSpanElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const last = useRef<string | undefined>(undefined)
  const busy = useRef(false)
  const [id, setId] = useState<string | null>(null)
  // The words stay while the bubble fades out.
  const [note, setNote] = useState({ text: '', on: false })

  const onClick = async () => {
    if (busy.current || calm()) return
    busy.current = true
    try {
      const [{ loadFacts }, { pickClicked }, { isTrue }] = await Promise.all([import('#/lib/vavo/facts'), import('#/lib/vavo/pick'), import('#/lib/vavo/when'), import('./VavoScene')])
      const facts = await loadFacts()
      const s = facts && pickClicked((x) => isTrue(x, facts, new Date()), facts.seen, last.current)
      if (s) { last.current = s.id; setId(s.id); return }
    } catch { /* offline: he stays still */ }
    busy.current = false
  }

  /** Puts the stage where its head covers the still one, so he steps out and back without a jump. */
  const overHim = () => {
    const box = stage.current
    const still = him.current?.getBoundingClientRect()
    if (!box || !still) return
    const k = (still.width / 68) / (box.offsetWidth / 240)
    const card = box.offsetParent!.getBoundingClientRect()
    const u = (box.offsetWidth / 240) * k
    box.style.transform = `translate(${still.left + still.width / 2 - card.left - box.offsetLeft - 120 * u}px, ${still.top + still.height / 2 - card.top - box.offsetTop - 106 * u}px) scale(${k})`
  }
  useLayoutEffect(() => {
    if (!id || !stage.current) return
    overHim()
    stage.current.getBoundingClientRect()
    stage.current.style.transform = 'none'
  }, [id])

  const done = () => {
    overHim()
    setTimeout(() => { setId(null); busy.current = false }, MOVE_MS)
  }

  return (
    <>
      <div className="vv-home-row">
        <span ref={him} className="vv-home" style={id ? { visibility: 'hidden' } : undefined} onClick={() => void onClick()}
          onPointerEnter={(e) => { if (e.pointerType === 'mouse') setNote({ text: nextNote(), on: true }) }}
          onPointerLeave={() => setNote((n) => ({ ...n, on: false }))}><Vavo follow size={SIZE} restX={-0.6} restY={0.5} /></span>
        <span className={`vv-note${note.on && !id ? ' is-on' : ''}`} aria-hidden>{note.text && <span>{note.text}</span>}</span>
      </div>
      {id && <div ref={stage} className="vv-home-stage"><Scene key={id} id={id} still delay={0} label="VAvo" onDone={done} /></div>}
    </>
  )
}
