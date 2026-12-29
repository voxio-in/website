// The website demo: one press, and a gold pointer finds the page, fills the form and stops
// before the last button. It is a prepared example (lib/samples.ts), so it works with every
// live demo switched off. Every box stays editable and every filled box has an Undo.

import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'

import { Button } from '#/components/site/Button'
import { asset } from '#/lib/asset'
import { calm } from '#/lib/motion'
import { LINKS, type Field, type Form, type Sample } from '#/lib/samples'
import { noteTried } from '#/lib/tried'

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2)
type Phase = 'idle' | 'run' | 'done' | 'sent'
type Spot = { x: number; y: number }
export type DemoHandle = { start: () => void }

export default function FormDemo({ ref, form, samples, tried }: {
  /** Lets the page's own button start it. */
  ref?: Ref<DemoHandle>
  form: Form
  samples: Sample[]
  /** What the contact form should remember about this. */
  tried: string
}) {
  const [phase, setPhase] = useState<Phase>('idle')
  const [now, setNow] = useState<Sample>(samples[0]!)
  const [page, setPage] = useState<'home' | 'form'>('home')
  const [vals, setVals] = useState<Record<string, string>>({})
  const [byIt, setByIt] = useState<string[]>([])
  const [hot, setHot] = useState('')
  const [line, setLine] = useState('')

  const root = useRef<HTMLDivElement>(null)
  const top = useRef<HTMLDivElement>(null)
  const said = useRef<HTMLParagraphElement>(null)
  const cursor = useRef<SVGSVGElement>(null)
  const pos = useRef<Spot>({ x: 0, y: 0 })
  const run = useRef(0)
  const steering = useRef(false)

  const put = (p: Spot) => {
    pos.current = p
    if (cursor.current) cursor.current.style.transform = `translate(${p.x}px, ${p.y}px)`
  }
  const show = (on: boolean) => { if (cursor.current) cursor.current.style.opacity = on ? '1' : '0' }
  const fly = (to: Spot, ms: number, mine: number) =>
    new Promise<void>((done) => {
      const a = { ...pos.current }
      if (calm()) { put(to); return done() }
      const t0 = performance.now()
      const bend = Math.min(60, Math.hypot(to.x - a.x, to.y - a.y) * 0.16)
      const f = (n: number) => {
        if (run.current !== mine) return done()
        const t = Math.min(1, (n - t0) / ms)
        const k = ease(t)
        put({ x: a.x + (to.x - a.x) * k + Math.sin(Math.PI * k) * bend, y: a.y + (to.y - a.y) * k })
        if (t < 1) requestAnimationFrame(f)
        else done()
      }
      requestAnimationFrame(f)
    })
  /** Where the pointer waits: beside the sentence that says what it is doing. */
  const rest = (): Spot => {
    const r = said.current!.getBoundingClientRect()
    const b = root.current!.getBoundingClientRect()
    return { x: r.left - b.left - 26, y: r.top - b.top + 4 }
  }
  /** Moves the cursor to a box or button, bringing it on screen unless the visitor is scrolling. */
  const goTo = async (find: string, mine: number, choice = '') => {
    const box = root.current?.querySelector<HTMLElement>(`[data-at="${find}"]`)
    const el = [...(box?.querySelectorAll<HTMLElement>('.vx-demo-choices button') ?? [])].find((x) => x.textContent === choice) ?? box
    if (!el || !root.current) return
    const r = el.getBoundingClientRect()
    if (!steering.current && (r.bottom > window.innerHeight - 70 || r.top < 80)) {
      window.scrollBy({ top: r.top - window.innerHeight * 0.45, behavior: calm() ? 'auto' : 'smooth' })
    }
    const b = root.current.getBoundingClientRect()
    await fly({ x: r.left - b.left + Math.min(r.width * 0.5, 150), y: r.top - b.top + r.height * 0.62 }, 560, mine)
  }

  const halt = useCallback(() => {
    run.current++
    show(false)
    setHot('')
  }, [])
  useEffect(() => () => { run.current++ }, [])

  // The visitor's own scrolling always wins.
  useEffect(() => {
    const mine = () => { steering.current = true }
    window.addEventListener('wheel', mine, { passive: true })
    window.addEventListener('touchmove', mine, { passive: true })
    return () => {
      window.removeEventListener('wheel', mine)
      window.removeEventListener('touchmove', mine)
    }
  }, [])

  const start = async (s: Sample) => {
    halt()
    const mine = run.current
    const on = () => run.current === mine
    steering.current = false
    setNow(s)
    setVals({})
    setByIt([])
    setPage('home')
    setPhase('run')
    setLine(s.opening)
    noteTried(tried)
    const y = (top.current?.getBoundingClientRect().top ?? 92) - 92
    if (Math.abs(y) > 40) window.scrollBy({ top: y, behavior: calm() ? 'auto' : 'smooth' })
    await wait(950)
    if (!on()) return
    put(rest())
    show(true)
    await goTo(s.link, mine)
    if (!on()) return
    setHot(s.link)
    await wait(420)
    if (!on()) return
    setHot('')
    setPage('form')
    await wait(380)
    for (const st of s.steps) {
      if (!on()) return
      setLine(st.say)
      await goTo(st.field, mine, st.value)
      if (!on()) return
      setVals((v) => ({ ...v, [st.field]: st.value }))
      setByIt((b) => [...b, st.field])
      setHot(st.field)
      await wait(520)
    }
    if (!on()) return
    if (s.asks) {
      setHot(s.asks.field)
      setLine(s.asks.say)
      await goTo(s.asks.field, mine)
      await wait(1900)
      if (!on()) return
    }
    setHot('')
    setLine(s.end)
    if (s.steps.length) await goTo('send', mine)
    await wait(700)
    if (!on()) return
    await fly(rest(), 620, mine)
    if (!on()) return
    show(false)
    if (s.steps.length) setHot('send')
    setPhase('done')
  }

  const stop = () => {
    halt()
    setLine('Stopped. Nothing was sent.')
    setPhase('done')
  }
  const undo = (id: string) => {
    setVals((v) => ({ ...v, [id]: '' }))
    setByIt((b) => b.filter((x) => x !== id))
    if (phase === 'run') return
    setLine('Taken out. You can fill it in yourself.')
  }
  const edit = (id: string, v: string) => {
    setVals((x) => ({ ...x, [id]: v }))
    setByIt((b) => b.filter((x) => x !== id))
  }
  const send = () => {
    const missing = form.fields.find((f) => f.must && !vals[f.id]?.trim())
    if (missing) {
      setHot(missing.id)
      setLine(`“${missing.label}” is still empty.`)
      root.current?.querySelector<HTMLElement>(`[data-at="${missing.id}"] :is(input, select, .vx-demo-choices button:enabled)`)?.focus()
      return
    }
    setHot('')
    setLine(form.sent)
    setPhase('sent')
  }
  // Someone who opens the page by hand, without the demo.
  const openByHand = (l: string) => {
    if (phase === 'run') return
    if (l === form.title) return setPage('form')
    setLine(`“${l}” isn’t part of this example. “${form.title}” is.`)
  }

  const control = (f: Field) => {
    const v = vals[f.id] ?? ''
    if (f.choices) {
      return (
        <div className="vx-demo-choices">
          {f.choices.map((c) => {
            const full = f.full?.includes(c)
            return <button key={c} type="button" aria-pressed={v === c} disabled={full} onClick={() => edit(f.id, c)}>{c}{full ? ' (full)' : ''}</button>
          })}
        </div>
      )
    }
    if (f.options) {
      return (
        <select aria-label={f.label} value={v} onChange={(e) => edit(f.id, e.target.value)}>
          <option value="">Choose</option>
          {f.options.map((o) => <option key={o}>{o}</option>)}
        </select>
      )
    }
    return <input aria-label={f.label} value={v} placeholder={f.placeholder} autoComplete="off" maxLength={80} onChange={(e) => edit(f.id, e.target.value)} />
  }

  useImperativeHandle(ref, () => ({ start: () => { if (phase !== 'run') void start(now) } }))

  return (
    <div className="vx-demo" ref={root}>
      {/* Before it starts there is nothing to report: the request and the running line appear with the run. */}
      <div className="vx-demo-say" ref={top} data-idle={phase === 'idle' || undefined}>
        <div>
          {phase === 'idle' ? null : <p className="vx-demo-ask"><span>What the person said</span>&ldquo;{now.ask}&rdquo;</p>}
          <p className="vx-demo-line" ref={said} role="status" aria-live="polite">{line}</p>
        </div>
        {phase === 'run'
          ? <Button tone="line" small onClick={stop}>Stop</Button>
          : phase === 'idle' ? null /* the page's own button starts it; one button per action */
          : <Button tone="line" small onClick={() => void start(now)}>Show me again</Button>}
      </div>

      <div className="vx-demo-page">
        <div className="vx-demo-bar"><strong>Sample hospital</strong><span>Made up for this page</span></div>
        {page === 'home' ? (
          <div className="vx-demo-in">
            <h3>How can we help you today?</h3>
            <ul className="vx-demo-links">
              {LINKS.map((l) => (
                <li key={l}><button type="button" data-at={l} data-hot={hot === l || undefined} data-start={(phase === 'idle' && l === form.title) || undefined} onClick={() => (phase === 'idle' && l === form.title ? void start(now) : openByHand(l))}>{l}</button></li>
              ))}
            </ul>
          </div>
        ) : (
          <form className="vx-demo-in vx-fade" onSubmit={(e) => { e.preventDefault(); if (phase !== 'run') send() }}>
            <h3>{form.title}</h3>
            <div className="vx-demo-fields">
              {form.fields.map((f) => {
                const mark = byIt.includes(f.id)
                return (
                  <div key={f.id} data-at={f.id} role="group" aria-label={f.label} className="vx-demo-field" data-filled={mark || undefined} data-hot={hot === f.id || undefined}>
                    <div>
                      <span>{f.label}</span>
                      {mark ? <button type="button" aria-label={`Undo ${f.label}`} onClick={() => undo(f.id)}>Undo</button> : null}
                    </div>
                    {control(f)}
                  </div>
                )
              })}
            </div>
            {phase === 'sent'
              ? <p className="vx-demo-line vx-swap">{form.sent}</p>
              : <Button type="submit" data-at="send" disabled={phase === 'run'} tone={hot === 'send' ? 'ink' : 'line'}>{form.send}</Button>}
          </form>
        )}
      </div>

      {/* The page above is the screen; this is the desk it stands on. */}
      <img className="vx-demo-desk" src={asset('/assets/products/stand.webp')} width={2200} height={1228} alt="" />

      {samples.length > 1 ? (
        <div className="vx-demo-more">
          <h3>Give it something harder</h3>
          {samples.slice(1).map((s) => <Button key={s.id} tone="line" small onClick={() => void start(s)}>{s.ask}</Button>)}
        </div>
      ) : null}

      <svg ref={cursor} className="vx-demo-pointer" viewBox="0 0 24 28" width="30" height="35" aria-hidden="true">
        <path d="M2 2l20 12-9 2.4L8 26z" fill="#f2bd4f" stroke="#071f24" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    </div>
  )
}
