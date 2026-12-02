// Web-nav lab, for the Voxio team: pick a flow and open the sample clinic site
// (/lab/$page) with the voice button on it. That site runs the SDK's own web
// actions, so this is where web navigation is tested end to end. Admins only
// (the rail hides it and /lab checks again).

import { createFileRoute, redirect } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'

import { Dropdown, Label, NumberUnit } from '#/components/dashboard/controls'
import { SegmentTabs } from '#/components/dashboard/kit/SegmentTabs'
import { Card, Notice, Page, Toggle } from '#/components/dashboard/ui'
import { unwire } from '#/lib/dashboard/client'
import type { FlowSummary } from '#/lib/dashboard/types'
import { listFlows } from '#/server/dashboard/api'
import { LOOK_COLOURS, LOOK_KEY, readStoredLook } from '#/lib/lab/look'
import { createDemoLink, listDemoSites, revokeDemoLink, type DemoLinkView, type DemoSite } from '#/server/demo-sites/api'
import { lookToWebActions } from '#/lib/lab/look'
import { closeWebsite, listOpenWebsites, openWebsite, sessionLogOf } from '#/server/demo/api'

export const Route = createFileRoute('/dashboard/webnav-lab')({
  beforeLoad: ({ context }) => { if (!context.labs) throw redirect({ to: '/dashboard' }) },
  staleTime: 30_000,
  pendingMs: 800,
  loader: async () => unwire<FlowSummary[]>(await listFlows()),
  component: WebNavLab,
})


/** How the agent's overlay looks on the sample site. The site reads the same key (same origin). */
type Look = {
  indicator: 'pill' | 'island' | 'glow' | 'none'
  position: 'bottom' | 'top' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  drag: 'on' | 'off'
  captions: 'on' | 'off'
  typing: 'on' | 'off'
  suggestions: string
  theme: 'dark' | 'light' | 'auto'
  cursor: 'on' | 'off'
  present: string
  guiding: string
  color: string
  cursorColor: string
  presentColor: string
  guidingColor: string
  askingColor: string
  onInput: 'wait' | 'ask' | 'ignore' | 'stop' | 'focused' | 'hard-focused' | 'isolated' | 'full-control'
  waitMs: number
  maxWaitMs: number
  home: 'bar' | 'widget' | 'logo' | 'point'
  homeX: string
  homeY: string
  rest: 'stay' | 'home'
  gate: 'native' | 'tap' | 'helper'
  explore: 'flow' | 'together' | 'narrate' | 'quiet' | 'off' | 'map'
  siteData: 'use' | 'none'
}
const DEFAULT_LOOK: Look = {
  indicator: 'island', position: 'bottom', drag: 'on', captions: 'on', typing: 'on', suggestions: 'B.Tech fees, Hostel fees, How do I apply?', theme: 'dark', cursor: 'on', present: 'Assistant is with you', guiding: 'Assistant is guiding you',
  ...LOOK_COLOURS,
  onInput: 'wait', waitMs: 1500, maxWaitMs: 0,
  home: 'bar', homeX: '50%', homeY: '-80', rest: 'stay', gate: 'native', explore: 'map', siteData: 'use',
}
function readLook(): Look {
  return { ...DEFAULT_LOOK, ...readStoredLook() } as Look
}

function WebNavLab() {
  const res = Route.useLoaderData()
  const [look, setLookState] = useState<Look>(readLook)
  const setLook = (patch: Partial<Look>) => {
    const next = { ...look, ...patch }
    setLookState(next)
    try { localStorage.setItem(LOOK_KEY, JSON.stringify(next)) } catch {}
  }

  return (
    <Page title="Web-nav lab">
      {!res.ok && <Notice kind="err">{res.reason}</Notice>}
      <DemoLinks look={look} />
      <OpenWebsite />
      <div className="db-lab-grid">
      </div>
      <div className="db-lab-grid">
        <Section title="State marker">
          <Row stack label="Style" info="Pill: a small bar. Island: her words, each step and the Yes button; it can be dragged or moved. Glow: the window's edge. None: only the cursor and ring.">
            <SegmentTabs label="Style" value={look.indicator} onChange={(v) => setLook({ indicator: v })}
              options={[{ value: 'pill', label: 'Pill' }, { value: 'island', label: 'Island' }, { value: 'glow', label: 'Glow' }, { value: 'none', label: 'None' }]} />
          </Row>
          <Row stack label="Position" info="The pill sits at the top or bottom. The island can also start in a corner.">
            <Dropdown aria-label="Position" value={look.position} onChange={(v) => setLook({ position: v as Look['position'] })}
              options={[
                { value: 'bottom', label: 'Bottom' }, { value: 'top', label: 'Top' },
                { value: 'bottom-right', label: 'Bottom right' }, { value: 'bottom-left', label: 'Bottom left' },
                { value: 'top-right', label: 'Top right' }, { value: 'top-left', label: 'Top left' },
              ]} />
          </Row>
          {look.indicator !== 'none' && <>
            <Row label="Drag to move" info="Drop it anywhere; it stays there on this browser. The Move button steps through six set spots.">
              <Toggle on={look.drag === 'on'} onChange={(on) => setLook({ drag: on ? 'on' : 'off' })} />
            </Row>
            <Row label="Show her words" info="Off shows only the state: Listening, Speaking, or the step she is on.">
              <Toggle on={look.captions === 'on'} onChange={(on) => setLook({ captions: on ? 'on' : 'off' })} />
            </Row>
            <Row label="Let them type" info="A Type instead button in the opened island sends a typed question as their turn.">
              <Toggle on={look.typing === 'on'} onChange={(on) => setLook({ typing: on ? 'on' : 'off' })} />
            </Row>
            <Row stack label="Suggestions when quiet" info="After 8 seconds of quiet, the island offers one of these to tap, in turn. Comma separated; empty for none.">
              <input className="db-in" aria-label="Suggestions when quiet" value={look.suggestions} onChange={(e) => setLook({ suggestions: e.target.value })} />
            </Row>
            <Row stack label="Theme">
              <SegmentTabs label="Theme" value={look.theme} onChange={(v) => setLook({ theme: v })}
                options={[{ value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }, { value: 'auto', label: 'Device' }]} />
            </Row>
          </>}
        </Section>

        <Section title="Cursor">
          <Row label="Show the cursor"><Toggle on={look.cursor === 'on'} onChange={(on) => setLook({ cursor: on ? 'on' : 'off' })} /></Row>
          {look.cursor === 'on' && <>
            <Row stack label="Starts from">
              <Dropdown aria-label="Starts from" value={look.home} onChange={(v) => setLook({ home: v as Look['home'] })}
                options={[
                  { value: 'bar', label: 'The state marker' },
                  { value: 'widget', label: 'The “Ask the clinic” button' },
                  { value: 'logo', label: 'The site logo' },
                  { value: 'point', label: 'A point on screen' },
                ]} />
            </Row>
            {look.home === 'point' && (
              <Row label="Point x, y" info="Pixels or %. A negative number counts from the right or bottom edge.">
                <span className="db-lab-pair">
                  <input className="db-in" aria-label="Point x" value={look.homeX} onChange={(e) => setLook({ homeX: e.target.value })} />
                  <input className="db-in" aria-label="Point y" value={look.homeY} onChange={(e) => setLook({ homeY: e.target.value })} />
                </span>
              </Row>
            )}
            <Row stack label="After acting">
              <SegmentTabs label="After acting" value={look.rest} onChange={(v) => setLook({ rest: v })}
                options={[{ value: 'stay', label: 'Stays' }, { value: 'home', label: 'Goes back' }]} />
            </Row>
          </>}
        </Section>

        <Section title="Colours">
          <div className="db-lab-swatches">
          {([
            ['color', 'Main colour'],
            ['cursorColor', 'Cursor'],
            ['presentColor', 'On the call'],
            ['guidingColor', 'Acting'],
            ['askingColor', 'Asking'],
          ] as const).map(([k, label]) => (
            <label key={k} className="db-lab-swatch">
              <input type="color" className="db-color" value={look[k]} onChange={(e) => setLook({ [k]: e.target.value })} />
              <span>{label}</span>
            </label>
          ))}
          </div>
        </Section>

        <Section title="When you touch the page">
          <Row stack label="She">
            <Dropdown aria-label="When you touch the page" value={look.onInput} onChange={(v) => setLook({ onInput: v as Look['onInput'] })}
              options={[
                { value: 'wait', label: 'Waits for you', hint: 'carries on when you’re still' },
                { value: 'focused', label: 'Stays focused', hint: 'carries on while her target is on screen' },
                { value: 'hard-focused', label: 'Hard-focused', hint: 'carries on anywhere; Stop to end' },
                { value: 'isolated', label: 'Isolated', hint: 'you can’t touch what she’s using' },
                { value: 'full-control', label: 'Isolated, full control', hint: 'page locked while she acts; Esc stops' },
                { value: 'ask', label: 'Asks “Carry on?”' },
                { value: 'ignore', label: 'Ignores you' },
                { value: 'stop', label: 'Stops' },
              ]} />
          </Row>
          {(look.onInput === 'wait' || look.onInput === 'focused') && <>
            <Row label="Still for" info="How long you must be still before she carries on.">
              <NumberUnit value={look.waitMs} unit="ms" min={0} step={100} onChange={(v) => setLook({ waitMs: Math.max(0, v || 0) })} />
            </Row>
            <Row label="Carry on anyway after" info="0 means she waits for as long as you keep moving.">
              <NumberUnit value={look.maxWaitMs} unit="ms" min={0} step={500} onChange={(v) => setLook({ maxWaitMs: Math.max(0, v || 0) })} />
            </Row>
          </>}
        </Section>

        <Section title="How she acts">
          <Row stack label="Safety gate" info="Where the Yes for risky steps comes from. Extension: behaves like the browser extension; payments and passwords are always yours.">
            <SegmentTabs label="Safety gate" value={look.gate} onChange={(v) => setLook({ gate: v })}
              options={[{ value: 'native', label: 'Spoken yes' }, { value: 'tap', label: 'Press Yes' }, { value: 'helper', label: 'Extension' }]} />
          </Row>
          <Row stack label="On a site she doesn’t know">
            <Dropdown aria-label="On a site she doesn’t know" value={look.explore} onChange={(v) => setLook({ explore: v as Look['explore'] })}
              options={[
                { value: 'flow', label: 'The flow’s setting' },
                { value: 'together', label: 'Walks through it with you', hint: 'asks each step' },
                { value: 'narrate', label: 'Looks, saying each step' },
                { value: 'quiet', label: 'Looks quietly', hint: 'speaks when found' },
                { value: 'off', label: 'Doesn’t look around' },
                { value: 'map', label: 'Maps the whole site first', hint: '2–3 min' },
              ]} />
          </Row>
          <Row label="Use what Voxio knows about the site" info="Off: she acts as if she has never seen the site. The map is still recorded.">
            <Toggle on={look.siteData === 'use'} onChange={(on) => setLook({ siteData: on ? 'use' : 'none' })} />
          </Row>
        </Section>
      </div>
      <div><button type="button" className="db-btn" onClick={() => setLook(DEFAULT_LOOK)}>Reset the look to default</button></div>
    </Page>
  )
}

/** A group of lab settings, in the dashboard's settings-card look. */
function Section({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="db-setcard">
      <div className="db-setcard-head"><div><h2 className="db-h2">{title}</h2>{sub && <p className="db-setcard-sub">{sub}</p>}</div></div>
      <div className="db-knobs">{children}</div>
    </section>
  )
}
function Row({ label, info, children }: { label: string; info?: string; children: React.ReactNode; stack?: boolean }) {
  return (
    <div className="db-knob-row db-lab-stack">
      <Label info={info}>{label}</Label>
      <div className="db-knob-ctl">{children}</div>
    </div>
  )
}

type Opened = { id: string; url: string; startedAt: string; state: 'running' | 'ended'; exitCode?: number | null; tail: string[]; log: string; sessionLog?: string }

/**
 * A window's whole log, every line with its time, as the terminal shows it. Follows new lines while you are at the
 * bottom; scroll up to read and it stays put. Copy takes all of it.
 */
/**
 * Copies text. The clipboard API exists only on secure pages (https, or localhost by name); opened by IP or another
 * host name it is missing, and Copy did nothing. The fallback copies through a hidden text box, which works anywhere.
 */
async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // denied: the fallback below
  }
  const ta = document.createElement('textarea')
  ta.value = text
  ta.setAttribute('readonly', '')
  ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none'
  document.body.appendChild(ta)
  ta.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  ta.remove()
  return ok
}

/** A copy button that says whether it worked. `get` may fetch the text first (the session log). */
function CopyBtn({ get, label, small }: { get: () => string | Promise<string | null>; label: string; small?: boolean }) {
  const [said, setSaid] = useState('')
  const run = async () => {
    const text = await get()
    const ok = text != null && (await copyText(text))
    setSaid(ok ? 'Copied' : text == null ? 'Nothing to copy yet' : 'Copy failed')
    setTimeout(() => setSaid(''), 1500)
  }
  return (
    <button type="button" className={small ? 'db-lab-linecopy' : 'db-btn'} title={label} onClick={() => void run()}>
      {said || label}
    </button>
  )
}

function FullLog({ id, lines, log, sessionLog }: { id: string; lines: string[]; log: string; sessionLog?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const stuck = useRef(true)
  useEffect(() => {
    if (stuck.current && box.current) box.current.scrollTop = box.current.scrollHeight
  }, [lines.length])
  const session = async () => {
    const r = await sessionLogOf({ data: { id } })
    return r.ok ? r.data : null
  }
  return (
    <div className="db-lab-logwrap">
      <div className="db-lab-loghead">
        <span className="db-sub">{lines.length} lines</span>
        <CopyBtn label="Copy all" get={() => lines.join('\n')} />
        {sessionLog && <CopyBtn label="Copy session log" get={session} />}
      </div>
      <div className="db-lab-paths db-sub">
        <span>log: <code>{log}</code> <CopyBtn small label="Copy path" get={() => log} /></span>
        {sessionLog && <span>session log: <code>{sessionLog}</code> <CopyBtn small label="Copy path" get={() => sessionLog} /></span>}
      </div>
      <div
        ref={box}
        className="db-lab-log"
        onScroll={(e) => {
          const el = e.currentTarget
          stuck.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24
        }}
      >
        {lines.map((l, i) => (
          <div key={i} className="db-lab-line">
            <span>{l}</span>
            <CopyBtn small label="Copy" get={() => l} />
          </div>
        ))}
      </div>
    </div>
  )
}
const SITE_KEY = 'vx-demo-sites'

/** Type a website, press Open: a Chrome window opens on it with the agent (the visit.mts launcher, run by this server). */
function OpenWebsite() {
  const [url, setUrl] = useState('')
  const [indicator, setIndicator] = useState<'island' | 'pill' | 'glow'>('island')
  const [remap, setRemap] = useState(false)
  const [face, setFace] = useState(true)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [opened, setOpened] = useState<Opened[]>([])
  const [recent, setRecent] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(SITE_KEY) ?? '[]') } catch { return [] }
  })
  const refresh = async () => {
    const r = await listOpenWebsites()
    if (r.ok) setOpened(r.data)
  }
  // While a window is open, follow its progress (mapping, connect, what she says).
  useEffect(() => {
    void refresh()
    const t = setInterval(() => void refresh(), 3000)
    return () => clearInterval(t)
  }, [])
  const open = async (target = url) => {
    if (!target.trim()) return
    setBusy(true)
    setErr('')
    const r = await openWebsite({ data: { url: target, indicator, remap, face } })
    setBusy(false)
    if (!r.ok) return setErr(r.reason)
    const next = [target.trim(), ...recent.filter((x) => x !== target.trim())].slice(0, 8)
    setRecent(next)
    try { localStorage.setItem(SITE_KEY, JSON.stringify(next)) } catch {}
    void refresh()
  }
  return (
    <Card title="Open a real website">
      <form className="db-lab-open" onSubmit={(e) => { e.preventDefault(); void open() }}>
        <input className="db-in" aria-label="Website" placeholder="jecrcuniversity.edu.in" value={url} onChange={(e) => setUrl(e.target.value)} />
        <button type="submit" className="db-btn db-primary" disabled={busy || !url.trim()}>{busy ? 'Opening…' : 'Open website'}</button>
      </form>
      {recent.length > 0 && (
        <div className="db-lab-recent">
          {recent.map((r) => <button key={r} type="button" className="db-chip" onClick={() => { setUrl(r); void open(r) }}>{r}</button>)}
        </div>
      )}
      <details className="db-lab-more">
        <summary>Options</summary>
        <Row stack label="State marker">
          <SegmentTabs label="State marker" value={indicator} onChange={(v) => setIndicator(v as typeof indicator)}
            options={[{ value: 'island', label: 'Island' }, { value: 'pill', label: 'Pill' }, { value: 'glow', label: 'Glow' }]} />
        </Row>
        <Row label="Map the site again" info="Off reuses a map from the last 7 days."><Toggle on={remap} onChange={setRemap} /></Row>
        <Row label="Show a face" info="A talking face (wav2lip) beside the island. Runs on the GPU voicebot."><Toggle on={face} onChange={setFace} /></Row>
      </details>
      {err && <Notice kind="err">{err}</Notice>}
      {opened.length > 0 && (
        <div className="db-lab-opened">
          {opened.slice(0, 4).map((o) => (
            <div key={o.id} className="db-lab-win">
              <div className="db-lab-win-head">
                <strong>{o.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</strong>
                <span className="db-sub">{o.state === 'running' ? 'Open' : `Closed${o.exitCode ? ` (code ${o.exitCode})` : ''}`} · {new Date(o.startedAt).toLocaleTimeString()}</span>
                {o.state === 'running' && <button type="button" className="db-btn" onClick={() => void closeWebsite({ data: { id: o.id } }).then(refresh)}>Close</button>}
              </div>
              {o.tail.length > 0 && <FullLog id={o.id} lines={o.tail} log={o.log} sessionLog={o.sessionLog} />}
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}

const TTLS = [
  { value: '60', label: '1 hour' }, { value: '1440', label: '1 day' }, { value: '10080', label: '7 days' },
  { value: '43200', label: '30 days' }, { value: 'custom', label: 'Custom' },
]
const UNITS = { minutes: 1, hours: 60, days: 1440 } as const

/** How long until it expires, in words. */
function left(iso: string) {
  const m = Math.max(0, Math.round((new Date(iso).getTime() - Date.now()) / 60_000))
  return m < 60 ? `${m} min left` : m < 2880 ? `${Math.round(m / 60)} h left` : `${Math.round(m / 1440)} days left`
}

/**
 * A public short link to one of the sample sites, with the agent on it, for anyone (no login) until it expires.
 * It takes the look set below as it is now; the call runs on the chosen flow, signed with your account key on the server.
 */
function DemoLinks({ look }: { look: Look }) {
  const [sites, setSites] = useState<DemoSite[]>([])
  const [links, setLinks] = useState<DemoLinkView[]>([])
  const [site, setSite] = useState('haatbox')
  const [ttl, setTtl] = useState('1440')
  const [custom, setCustom] = useState(2)
  const [unit, setUnit] = useState<keyof typeof UNITS>('hours')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [made, setMade] = useState<DemoLinkView | null>(null)

  const refresh = async () => {
    const r = await listDemoSites()
    if (!r.ok) return setErr(r.reason)
    setSites(r.data.sites)
    setLinks(r.data.links)
  }
  useEffect(() => { void refresh() }, [])

  const minutes = ttl === 'custom' ? Math.round(custom * UNITS[unit]) : Number(ttl)
  const create = async () => {
    setBusy(true)
    setErr('')
    const r = await createDemoLink({ data: { site, ttlMinutes: minutes, look: lookToWebActions(look as unknown as Record<string, string | number>) } })
    setBusy(false)
    if (!r.ok) return setErr(r.reason)
    setMade(r.data)
    void refresh()
  }
  const revoke = async (code: string) => {
    await revokeDemoLink({ data: { code } })
    if (made?.code === code) setMade(null)
    void refresh()
  }

  return (
    <Card title="Share a demo site">
      <div className="db-knobs">
        <Row label="Site">
          <SegmentTabs label="Site" value={site} onChange={(v) => setSite(v)}
            options={(sites.length ? sites : [{ id: 'haatbox', name: 'Haatbox' }, { id: 'tripnest', name: 'TripNest' }, { id: 'jnu-jaipur', name: 'JNU Jaipur' }]).map((s) => ({ value: s.id, label: s.name }))} />
        </Row>
        <Row label="Link lasts" info="After this the link shows “expired”. You can revoke it sooner.">
          <SegmentTabs label="Link lasts" value={ttl} onChange={(v) => setTtl(v)} options={TTLS} />
        </Row>
        {ttl === 'custom' && (
          <Row label="Custom length" info="From 5 minutes to 30 days.">
            <span className="db-lab-pair">
              <NumberUnit value={custom} unit="" min={1} step={1} onChange={(v) => setCustom(Math.max(1, v || 1))} />
              <SegmentTabs label="Unit" value={unit} onChange={(v) => setUnit(v as keyof typeof UNITS)}
                options={[{ value: 'minutes', label: 'Minutes' }, { value: 'hours', label: 'Hours' }, { value: 'days', label: 'Days' }]} />
            </span>
          </Row>
        )}
      </div>
      <div className="db-lab-open">
        <button type="button" className="db-btn db-primary" disabled={busy || !(minutes >= 5 && minutes <= 43200)} onClick={() => void create()}>
          {busy ? 'Making…' : 'Make public link'}
        </button>
      </div>
      {err && <Notice kind="err">{err}</Notice>}
      {made && (
        <div className="db-lab-made">
          <code>{made.url}</code>
          <CopyBtn label="Copy link" get={() => made.url} />
          <a className="db-btn" href={made.url} target="_blank" rel="noreferrer">Open</a>
        </div>
      )}
      {links.length > 0 && (
        <div className="db-table-wrap">
          <table className="db-table">
            <thead><tr><th>Link</th><th>Site</th><th>Expires</th><th /></tr></thead>
            <tbody>
              {links.map((l) => (
                <tr key={l.code}>
                  <td><a href={l.url} target="_blank" rel="noreferrer"><code>/d/{l.code}</code></a></td>
                  <td>{l.siteName}</td>
                  <td title={new Date(l.expiresAt).toLocaleString()}>{left(l.expiresAt)}</td>
                  <td className="db-lab-acts"><CopyBtn small label="Copy" get={() => l.url} /> <button type="button" className="db-lab-linecopy" onClick={() => void revoke(l.code)}>Revoke</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
