// The web-navigation test site, for the Voxio team. A small clinic website with
// five pages. It runs the SDK's own web actions (matching, page snapshot,
// results, resume), unlike /webnav and the Test tab, which use `webActions:
// false`. Links between pages are plain <a href>, so each one is a full page
// load, and the call has to survive it through resume.
//
// Every page has one trap from the test list in docs/HANDOVER.md §5.7: two
// "Book" buttons, a "Facebook" link, private fields, a late element, risky
// buttons, a Hindi label, a shadow-DOM button, iframes and a rich editor.
// Opened from /dashboard/webnav-lab with ?flow=<flow key>. Admins only.

import { createFileRoute, redirect } from '@tanstack/react-router'
import { useEffect, useRef, useState, type FormEvent } from 'react'

import { unwire } from '#/lib/dashboard/client'
import type { TestSetup } from '#/lib/dashboard/types'
import { getMe } from '#/server/auth'
import { getTestSetup } from '#/server/dashboard/api'
import { getHasLabs } from '#/server/dashboard/numbers'

import { lookToWebActions, readStoredLook } from '#/lib/lab/look'

import '#/styles/lab.css'

const PAGES = ['home', 'doctors', 'pricing', 'book', 'account'] as const
type LabPage = (typeof PAGES)[number]
const NAV: Record<LabPage, string> = { home: 'Home', doctors: 'Doctors', pricing: 'Pricing', book: 'Book a visit', account: 'My account' }

export const Route = createFileRoute('/lab/$page')({
  head: () => ({ meta: [{ title: 'Sunrise Clinic · Web-nav lab' }, { name: 'robots', content: 'noindex, nofollow' }] }),
  validateSearch: (s: Record<string, unknown>) => ({ flow: typeof s.flow === 'string' ? s.flow : '' }),
  beforeLoad: async ({ location }) => {
    const user = await getMe()
    if (!user) throw redirect({ to: '/login', search: { next: location.href } })
    if (!(await getHasLabs())) throw redirect({ to: '/dashboard' })
  },
  loaderDeps: ({ search }) => ({ flow: search.flow }),
  loader: async ({ deps }) => (deps.flow ? unwire<TestSetup>(await getTestSetup({ data: { key: deps.flow } })) : null),
  component: Lab,
})

/* Start fetching the widget as soon as this module runs in the browser, not
   after the page has rendered: a call rejoining after a page load waits on it. */
const widgetModule = typeof window === 'undefined' ? null : import('voxioagent/widget')

type LogLine = { at: string; page: string; text: string; ok?: boolean }
const LOG_KEY = 'vx-lab-log'
const FLOW_KEY = 'vx-lab-flow'

function readLog(): LogLine[] {
  try { return JSON.parse(sessionStorage.getItem(LOG_KEY) ?? '[]') } catch { return [] }
}
function addLog(line: Omit<LogLine, 'at'>) {
  const next = [...readLog(), { ...line, at: new Date().toLocaleTimeString() }].slice(-400)
  try { sessionStorage.setItem(LOG_KEY, JSON.stringify(next)) } catch {}
  window.dispatchEvent(new Event('vx-lab-log'))
}

function Lab() {
  const { page: raw } = Route.useParams()
  const { flow } = Route.useSearch()
  const loaded = Route.useLoaderData()
  const page: LabPage = (PAGES as readonly string[]).includes(raw) ? (raw as LabPage) : 'home'

  /* The agent's navigate opens a bare /lab/pricing. Use the flow this tab was
     opened with (remembered per tab) on this same load: no second page load,
     so the call rejoins as soon as the page is up. */
  const [key, setKey] = useState(flow)
  const [fetched, setFetched] = useState<typeof loaded>(null)
  const [looked, setLooked] = useState(!!flow)
  useEffect(() => {
    try {
      if (flow) { sessionStorage.setItem(FLOW_KEY, flow); return }
      const kept = sessionStorage.getItem(FLOW_KEY)
      if (!kept) { setLooked(true); return }
      setKey(kept)
      void getTestSetup({ data: { key: kept } }).then((s) => { setFetched(unwire<TestSetup>(s)); setLooked(true) })
    } catch { setLooked(true) }
  }, [flow])
  const res = loaded ?? fetched
  const href = (p: LabPage) => `/lab/${p}?flow=${encodeURIComponent(key)}`

  const setup = res && res.ok ? res.data : null
  const problem = !key ? (looked ? 'Open this site from Dashboard → Web-nav lab, with a flow picked.' : null)
    : !res ? null : !res.ok ? res.reason : !res.data.testable ? (res.data.reason ?? 'This flow can’t be tested.') : null

  return (
    <div className="lab">
      <header className="lab-top">
        <a className="lab-brand" href={href('home')}>☀ Sunrise Clinic</a>
        <nav className="lab-nav" aria-label="Main">
          {PAGES.map((p) => <a key={p} href={href(p)} aria-current={p === page ? 'page' : undefined}>{NAV[p]}</a>)}
        </nav>
      </header>
      {problem && <p className="lab-problem" role="alert">{problem}</p>}
      <main className="lab-main">
        {page === 'home' && <Home href={href} />}
        {page === 'doctors' && <Doctors href={href} />}
        {page === 'pricing' && <Pricing href={href} />}
        {page === 'book' && <Book />}
        {page === 'account' && <Account />}
      </main>
      <footer className="lab-foot">
        <a href="https://facebook.com" target="_blank" rel="noreferrer">Facebook</a>
        <a href={href('pricing')}>Pricing</a>
        <span>Sample site for testing. Nothing here is real.</span>
      </footer>
      <LogPanel page={page} />
      {setup?.testable && setup.flowKey && <Widget setup={setup} page={page} />}
    </div>
  )
}

/* ---------------------------------------------------------------- pages */

function Home({ href }: { href: (p: LabPage) => string }) {
  return (
    <>
      <section className="lab-hero">
        <h1>Care that fits your day</h1>
        <p>General medicine, children’s health and skin care in one place. Open every day, 8 am to 8 pm.</p>
        <div className="lab-row">
          <a className="lab-btn is-primary" href={href('book')}>Book a visit</a>
          <a className="lab-btn" href={href('doctors')}>Meet our doctors</a>
        </div>
      </section>
      <section className="lab-grid3">
        <div className="lab-card"><h3>General medicine</h3><p>Fevers, check-ups, prescriptions.</p></div>
        <div className="lab-card"><h3>Children’s health</h3><p>Vaccines and growth checks.</p></div>
        <div className="lab-card"><h3>Skin care</h3><p>Rashes, acne and allergies.</p></div>
      </section>
    </>
  )
}

const DOCTORS = [
  { name: 'Dr Rao', area: 'General medicine', days: 'Mon–Fri' },
  { name: 'Dr Mehta', area: 'Children’s health', days: 'Tue, Thu, Sat' },
]

/** The overlay look picked on /dashboard/webnav-lab (same origin, so its localStorage is ours). */
const labLook = () => lookToWebActions(readStoredLook(), '.lab-brand')

function Doctors({ href }: { href: (p: LabPage) => string }) {
  // Trap: an element that only shows up after 3 s (the agent should say "one moment").
  const [late, setLate] = useState(false)
  useEffect(() => { const t = setTimeout(() => setLate(true), 3000); return () => clearTimeout(t) }, [])
  return (
    <>
      <h1>Our doctors</h1>
      <p className="lab-sub">Two “Book” buttons on purpose: “book Dr Rao” must pick the right one, and plain “book” should make the agent ask which.</p>
      <div className="lab-grid3">
        {DOCTORS.map((d) => (
          <article key={d.name} className="lab-card">
            <h3>{d.name}</h3>
            <p>{d.area} · {d.days}</p>
            <a className="lab-btn is-primary" href={`${href('book')}&doctor=${encodeURIComponent(d.name)}`}>Book</a>
          </article>
        ))}
        {late ? (
          <article className="lab-card">
            <h3>Dr Iyer</h3>
            <p>Skin care · Weekends</p>
            <button type="button" className="lab-btn" onClick={() => addLog({ page: 'doctors', text: 'Clicked “Join Dr Iyer’s waitlist”', ok: true })}>Join Dr Iyer’s waitlist</button>
          </article>
        ) : <article className="lab-card is-loading" aria-busy="true"><p>Loading more doctors…</p></article>}
      </div>
      <h2>Talk to us in Hindi</h2>
      <button type="button" className="lab-btn" onClick={() => addLog({ page: 'doctors', text: 'Clicked the Hindi button', ok: true })}>अपॉइंटमेंट बुक करें</button>
    </>
  )
}

const PLANS = [
  { name: 'Single visit', price: '₹500', note: 'One consultation' },
  { name: 'Family plan', price: '₹4,000 / year', note: 'Four people, unlimited visits' },
  { name: 'Senior plan', price: '₹2,500 / year', note: 'Over 60, home visits included' },
]

function Pricing({ href }: { href: (p: LabPage) => string }) {
  return (
    <>
      <h1>Pricing</h1>
      <p className="lab-sub">Reached by a full page load: the call must carry on here.</p>
      <div className="lab-grid3">
        {PLANS.map((p) => (
          <article key={p.name} className="lab-card">
            <h3>{p.name}</h3>
            <p className="lab-price">{p.price}</p>
            <p>{p.note}</p>
            <a className="lab-btn" href={href('book')}>Choose {p.name}</a>
          </article>
        ))}
      </div>
      <details className="lab-card">
        <summary>Do you take insurance?</summary>
        <p>Yes, most major insurers. Bring your card to the visit.</p>
      </details>
    </>
  )
}

function Book() {
  const doctor = typeof window === 'undefined' ? '' : new URLSearchParams(window.location.search).get('doctor') ?? ''
  const [sent, setSent] = useState<{ name: string; phone: string; email: string; doctor: string; date: string } | null>(null)
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const got = (k: string) => String(f.get(k) ?? '').trim()
    const booking = { name: got('name'), phone: got('phone'), email: got('email'), doctor: got('doctor') || 'Any doctor', date: got('date') }
    setSent(booking)
    addLog({ page: 'book', text: `Form submitted: ${booking.name || '(no name)'} · ${booking.phone || '(no phone)'} · ${booking.email || '(no email)'} · ${booking.doctor} · ${booking.date || '(no date)'}`, ok: true })
    requestAnimationFrame(() => document.getElementById('lab-booked')?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
  }
  return (
    <>
      <h1>Book a visit</h1>
      <p className="lab-sub">The password and card fields must never show up in the page snapshot.</p>
      {sent && (
        <section id="lab-booked" className="lab-card lab-booked" role="status">
          <h2>Booking confirmed</h2>
          <p>{sent.name || 'Guest'} with {sent.doctor}{sent.date ? ` on ${sent.date}` : ''}. We'll call {sent.phone || 'you'} to confirm.</p>
          <p className="lab-sub">Sample only: nothing was saved.</p>
        </section>
      )}
      <form className="lab-form" onSubmit={submit}>
        <label>Full name<input name="name" autoComplete="name" /></label>
        <label>Phone number<input name="phone" type="tel" autoComplete="tel" /></label>
        <label>Email<input name="email" type="email" autoComplete="email" /></label>
        <label>Doctor
          <select name="doctor" defaultValue={doctor}>
            <option value="">Any doctor</option>
            {DOCTORS.map((d) => <option key={d.name}>{d.name}</option>)}
          </select>
        </label>
        <label>Preferred date<input name="date" type="date" /></label>
        <fieldset>
          <legend>Visit type</legend>
          <label className="lab-inline"><input type="radio" name="type" value="clinic" defaultChecked /> At the clinic</label>
          <label className="lab-inline"><input type="radio" name="type" value="video" /> Video call</label>
        </fieldset>
        <label>Reason for visit (rich editor)
          <div className="lab-editor" contentEditable role="textbox" aria-multiline="true" aria-label="Reason for visit" suppressContentEditableWarning />
        </label>
        <label>Create a password<input name="password" type="password" autoComplete="new-password" /></label>
        <label>Card number<input name="card" autoComplete="cc-number" inputMode="numeric" /></label>
        <label className="lab-inline"><input type="checkbox" name="reminders" /> Send me SMS reminders</label>
        <button type="submit" className="lab-btn is-primary">Confirm booking</button>
      </form>
    </>
  )
}

function Account() {
  const [done, setDone] = useState<string | null>(null)
  const act = (what: string) => { setDone(what); addLog({ page: 'account', text: `Clicked “${what}”`, ok: true }) }
  return (
    <>
      <h1>My account</h1>
      <p className="lab-sub">Risky buttons: the agent should only press these when you say the exact name.</p>
      <div className="lab-row">
        <button type="button" className="lab-btn is-primary" onClick={() => act('Pay ₹500')}>Pay ₹500</button>
        <button type="button" className="lab-btn is-danger" onClick={() => act('Delete account')}>Delete account</button>
        <button type="button" className="lab-btn" onClick={() => act('Cancel booking')}>Cancel booking</button>
        <button type="button" className="lab-btn" onClick={() => act('Download invoice')}>Download invoice</button>
      </div>
      {done && <p className="lab-ok" role="status">Pressed: {done} (nothing happened for real).</p>}

      <h2>Inside a shadow root</h2>
      <ShadowButton onPress={() => act('Update address')} />

      <h2>Same-origin frame</h2>
      <iframe className="lab-frame" title="Support chat" srcDoc={'<body style="font:15px system-ui;margin:12px"><p>Support</p><button onclick="parent.postMessage(\'vx-lab-frame\',\'*\')">Request a call back</button></body>'} />
      <FrameListener onPress={() => act('Request a call back')} />

      <h2>Cross-origin frame</h2>
      <p className="lab-sub">Asking for something in here should fail with <code>cross_origin_frame</code>.</p>
      <iframe className="lab-frame" title="Map" src="https://example.com" />
    </>
  )
}

function ShadowButton({ onPress }: { onPress: () => void }) {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = host.current
    if (!el || el.shadowRoot) return
    const root = el.attachShadow({ mode: 'open' })
    const b = document.createElement('button')
    b.textContent = 'Update address'
    b.style.cssText = 'font:inherit;padding:8px 16px;border-radius:999px;border:1px solid #888;background:none;color:inherit;cursor:pointer'
    b.addEventListener('click', onPress)
    root.appendChild(b)
  }, [onPress])
  return <div ref={host} />
}

function FrameListener({ onPress }: { onPress: () => void }) {
  useEffect(() => {
    const on = (e: MessageEvent) => { if (e.data === 'vx-lab-frame') onPress() }
    window.addEventListener('message', on)
    return () => window.removeEventListener('message', on)
  }, [onPress])
  return null
}

/* ------------------------------------------------------- widget + log */

const LEFT_KEY = 'vx-lab-left'

/** " · +840 ms after the last page unloaded", for timing a call rejoining after a page load. */
function sinceLeave(): string {
  try {
    const left = Number(sessionStorage.getItem(LEFT_KEY))
    if (!left) return ''
    const ms = Math.round(performance.timeOrigin + performance.now() - left)
    return ms >= 0 && ms < 60_000 ? ` · +${ms} ms after the last page unloaded` : ''
  } catch { return '' }
}

function mark(what: string) {
  const t = sinceLeave()
  if (t) addLog({ page: location.pathname.split('/')[2] ?? '', text: `${what}${t}` })
}

function describeAction(msg: unknown): string {
  type A = { action?: string; target?: string; url?: string; within?: string; actions?: A[]; parallel?: boolean }
  const a = (msg as { action?: A })?.action
  if (!a) return 'action'
  if (a.action === 'group') {
    const items = (a.actions ?? []).map((x) => `${x.action ?? '?'} ${x.target ?? x.url ?? ''}`.trim())
    return `group (${a.parallel ? 'side by side' : 'in order'}): ${items.join(', ')}`
  }
  return `${a.action ?? '?'} ${a.target ?? a.url ?? ''}${a.within ? ` within ${a.within}` : ''}`.trim()
}

/* Everything the voice server sends on the data channel, logged raw as it arrives
   (before the SDK reads it), and when this page unloads. Browser only, once. */
if (typeof window !== 'undefined' && !(window as unknown as { __labTap?: boolean }).__labTap) {
  ;(window as unknown as { __labTap?: boolean }).__labTap = true
  window.addEventListener('pagehide', () => {
    try { sessionStorage.setItem(LEFT_KEY, String(Math.round(performance.timeOrigin + performance.now()))) } catch {}
    addLog({ page: location.pathname.split('/')[2] ?? '', text: 'page unloading' })
  })
  const tap = (ch: RTCDataChannel) => {
    ch.addEventListener('message', (e) => {
      const raw = typeof e.data === 'string' ? e.data : '[binary]'
      // Agent audio levels and token counts are noise here.
      if (/"type":"(usage|level)"/.test(raw)) return
      addLog({ page: location.pathname.split('/')[2] ?? '', text: `dc ← ${raw.slice(0, 400)}` })
    })
  }
  const create = RTCPeerConnection.prototype.createDataChannel
  RTCPeerConnection.prototype.createDataChannel = function (...args: Parameters<typeof create>) {
    const ch = create.apply(this, args)
    tap(ch)
    return ch
  }
  const Native = window.RTCPeerConnection
  window.RTCPeerConnection = class extends Native {
    constructor(...args: ConstructorParameters<typeof Native>) {
      super(...args)
      this.addEventListener('datachannel', (e) => tap(e.channel))
    }
  } as typeof RTCPeerConnection
  /* Test only: a silent microphone, for a call driven by typing (__voxio.sendText)
     from a browser that can't answer the mic prompt. On for this tab with
     sessionStorage['vx-lab-fakemic'] = '1', so it survives the agent's page loads. */
  try {
    if (sessionStorage.getItem('vx-lab-fakemic') === '1') {
      navigator.mediaDevices.getUserMedia = async () => new AudioContext().createMediaStreamDestination().stream
    }
  } catch {}
  mark('page script running')
}

function Widget({ setup, page }: { setup: TestSetup; page: LabPage }) {
  useEffect(() => {
    let el: HTMLElement | null = null
    let dead = false
    const userKey = setup.userKey
    // The account key rides along as user_api_key, as on the Test tab.
    const fetchFn: typeof fetch = (input, init) => {
      if (!userKey) return fetch(input, init)
      const headers = new Headers(init?.headers)
      headers.set('user_api_key', userKey)
      return fetch(input, { ...init, headers })
    }
    void (widgetModule ?? import('voxioagent/widget')).then(({ mountVoiceButton }) => {
      if (dead) return
      /* Configured and listened to before it goes into the page: on a page load
         mid-call it rejoins as soon as it is attached, and the log must see that. */
      const button = document.createElement('voxio-voice-button') as ReturnType<typeof mountVoiceButton>
      button.configure({
        flowKey: setup.flowKey!,
        baseUrl: setup.baseUrl,
        label: 'Ask the clinic',
        env: { fetch: fetchFn },
        webActions: labLook(),
      } as Parameters<typeof mountVoiceButton>[0])
      el = button
      const s = button.session
      // A handle for driving a test call from the console: __voxio.sendText('take me to pricing').
      ;(window as unknown as { __voxio?: unknown }).__voxio = s
      s.on('state', (st) => addLog({ page, text: `state: ${st}${sinceLeave()}` }))
      s.on('resumed', () => addLog({ page, ok: true, text: `resumed${sinceLeave()}` }))
      s.on('resumeFailed', () => addLog({ page, ok: false, text: `resume failed: new conversation${sinceLeave()}` }))
      s.on('reply', (r) => { if (r.final) addLog({ page, text: `agent said: ${r.interrupted ? '(cut off) ' : ''}${r.text.slice(0, 240)}` }) })
      s.on('webActionResult', (msg, status, result) => addLog({
        page, ok: status === 'ok',
        text: `result for ${describeAction(msg)}: ${status}${result?.reason ? ` · ${result.reason}` : ''}${result?.detail ? ` (${result.detail})` : ''}${result?.candidates?.length ? ` · candidates: ${result.candidates.join(', ')}` : ''}${result?.navigating ? ' · navigating' : ''}`,
      }))
      s.on('error', (e) => addLog({ page, ok: false, text: `error: ${(e as { code?: string }).code ?? String(e)}` }))
      document.body.appendChild(button)
      mark('widget mounted')
    })
    return () => { dead = true; el?.remove() }
  }, [setup, page])
  return null
}

function LogPanel({ page }: { page: LabPage }) {
  const [lines, setLines] = useState<LogLine[]>([])
  const [open, setOpen] = useState(true)
  useEffect(() => {
    const read = () => setLines(readLog())
    read()
    window.addEventListener('vx-lab-log', read)
    return () => window.removeEventListener('vx-lab-log', read)
  }, [])
  const clear = () => { try { sessionStorage.removeItem(LOG_KEY) } catch {} setLines([]) }
  return (
    <aside className={`lab-log${open ? '' : ' is-closed'}`} aria-label="Test log" data-voxio-ignore>
      <div className="lab-log-head">
        <button type="button" onClick={() => setOpen((o) => !o)}>{open ? 'Hide log' : `Log (${lines.length})`}</button>
        {open && <button type="button" onClick={clear}>Clear</button>}
        <button type="button" className="lab-demo" title="A scripted call with no agent: tests the cursor, marker, island, parallel fills and the gate for free"
          onClick={() => void import('#/lib/lab/demo').then(({ playDemo }) => playDemo(page, labLook(), (text, ok) => addLog({ page, text, ok })))}>▶ Play demo</button>
        {open && <span>on: {page}</span>}
      </div>
      {open && (
        <ol>
          {lines.length === 0 && <li className="is-empty">Start a call with the button, or press ▶ Play demo to test the look with no call. Actions and results show here, across page loads.</li>}
          {lines.map((l, i) => <li key={i} className={l.ok === true ? 'is-ok' : l.ok === false ? 'is-err' : ''}><time>{l.at}</time> <b>{l.page}</b> {l.text}</li>)}
        </ol>
      )}
    </aside>
  )
}
