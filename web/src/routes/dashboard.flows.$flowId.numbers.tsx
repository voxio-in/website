import { TableSearch } from '#/components/dashboard/TableCard'
import { MoreList, matching, SEARCH_FROM } from '#/components/dashboard/MoreList'
import { When } from '#/components/dashboard/When'
import { plural } from '#/lib/dashboard/format'
import { createFileRoute, useHydrated, useRouter } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

import { Dropdown, Label } from '#/components/dashboard/controls'
import Icon from '#/components/dashboard/Icon'
import { Notice, useFlow } from '#/components/dashboard/ui'
import { DEFAULT_XML } from '#/lib/dashboard/callXml'
import { unwire } from '#/lib/dashboard/client'
import type { OwnedNumber } from '#/lib/dashboard/types'
import { getNumbers, placeCall, setFlowNumber } from '#/server/dashboard/api'
import { ActionEditor } from '#/components/dashboard/RoutingEditor'
import { blank, checkAction, tidyAction, type Action } from '#/lib/dashboard/routing'
import { getHandoffFlows, getNumberRouting, setNumberRouting, type RoutingView } from '#/server/dashboard/routing'

type Owned = OwnedNumber & { flow: { key: string; name: string } | null }

export const Route = createFileRoute('/dashboard/flows/$flowId/numbers')({
  staleTime: 10_000,
  loader: async () => unwire<Owned[]>(await getNumbers()),
  component: Numbers,
})

const TZS = ['IST', 'UTC', 'GMT', 'EST', 'PST', 'CST', 'MST', 'SGT', 'JST', 'CET', 'AEST'].map((t) => ({ value: t, label: t }))

/** `2026-10-01T14:30` + IST → `01102026 1430 IST`, the format calls are scheduled with. */
function toCallTime(local: string, tz: string) {
  const [d, t] = local.split('T')
  const [y, m, day] = d.split('-')
  return `${day}${m}${y} ${t.replace(':', '')} ${tz}`
}


/** Null when it parses as XML, else the parser's complaint. Only the browser has a parser; the page checks once it is there. */
function xmlError(text: string): string | null {
  if (!text.trim() || typeof DOMParser === 'undefined') return null
  const doc = new DOMParser().parseFromString(text, 'application/xml')
  const err = doc.querySelector('parsererror')
  return err ? (err.textContent ?? 'Not valid XML.').split(/\r?\n/)[0] : null
}

function CallXml() {
  const { flow, save } = useFlow()
  const saved = String(flow.xml ?? '')
  const [text, setText] = useState(saved || DEFAULT_XML)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)
  const hydrated = useHydrated()
  const bad = hydrated ? xmlError(text) : null
  const dirty = text.trim() !== saved.trim()

  const store = async (value: string) => {
    setBusy(true)
    const err = await save({ xml: value }).then(() => null, (e: Error) => e.message)
    setBusy(false)
    setMsg(err ? { kind: 'err', text: err } : { kind: 'ok', text: 'Saved. The next call to this agent’s numbers uses it.' })
  }

  return (
    <section className="db-setcard">
      <div className="db-setcard-head">
        <div>
          <h2 className="db-h2">Call XML</h2>
          <p className="db-setcard-sub">What the phone company is told to do when a call connects: record it, and pass the sound to the agent.</p>
        </div>
      </div>
      {!saved && <Notice kind="err">This agent has no call XML saved, so calls to its numbers fail. Check the XML below and save it.</Notice>}
      {msg && <Notice kind={msg.kind}>{msg.text}</Notice>}
      <textarea className="db-in db-mono db-xml" rows={22} spellCheck={false} value={text} onChange={(e) => { setText(e.target.value); setMsg(null) }} aria-label="Call XML" />
      {bad && <p className="db-xml-err">{bad}</p>}
      <div className="db-setcard-foot">
        {text.trim() !== DEFAULT_XML && <button className="db-btn" disabled={busy} onClick={() => { setText(DEFAULT_XML); setMsg(null) }}>Start from the default</button>}
        {saved && dirty && <button className="db-btn" disabled={busy} onClick={() => { setText(saved); setMsg(null) }}>Discard changes</button>}
        <button className="db-btn db-primary" disabled={busy || !!bad || !dirty || !text.trim()} onClick={() => store(text.trim())}>{busy ? 'Saving…' : 'Save XML'}</button>
      </div>
    </section>
  )
}

/** What a call to one number does: this flow straight away, or a key-press menu / transfer / another flow. */
function NumberRouting({ number, flowKey }: { number: string; flowKey: string }) {
  const [view, setView] = useState<RoutingView | null>(null)
  const [draft, setDraft] = useState<Action | null>(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)

  useEffect(() => {
    getNumberRouting({ data: { number } }).then((raw) => {
      const r = unwire<RoutingView>(raw)
      if (!r.ok) return setMsg({ kind: 'err', text: r.reason })
      setView(r.data)
      setDraft(r.data.routing?.inbound ?? null)
    })
  }, [number])

  const saved = JSON.stringify(view?.routing?.inbound ?? null)
  const dirty = JSON.stringify(draft) !== saved
  const problem = draft ? checkAction(draft, 'Calls to this number', new Set()) : null
  const starter: Action = { do: 'menu', menu: { prompt: '', wait_seconds: 8, max_loops: 2, keys: { '1': { do: 'flow', flow: { flow_uuid: view?.flows.find((f) => f.key === flowKey)?.id ?? '' } } } } }

  const store = async () => {
    setBusy(true)
    const clean = draft ? tidyAction(draft) : null
    const r = unwire(await setNumberRouting({ data: { number, inbound: clean ? JSON.stringify(clean) : null } }))
    setBusy(false)
    if (!r.ok) return setMsg({ kind: 'err', text: r.reason })
    setView((v) => v && { ...v, routing: { ...(v.routing ?? {}), inbound: clean } })
    setDraft(clean)
    setMsg({ kind: 'ok', text: 'Saved. The next call to this number uses it.' })
  }

  if (!view) return msg ? <Notice kind={msg.kind}>{msg.text}</Notice> : <p className="db-muted">Loading…</p>

  return (
    <div className="db-route-card">
      <div className="db-knob-row">
        <Label info="A key-press menu can send callers to this agent, another agent or a person.">When someone calls</Label>
        <div className="db-knob-ctl">
          <div className="db-pills">
            <button className={!draft ? 'is-on' : ''} onClick={() => { setDraft(null); setMsg(null) }}>This agent answers</button>
            <button className={draft ? 'is-on' : ''} onClick={() => { setDraft(draft ?? starter); setMsg(null) }}>Custom</button>
          </div>
        </div>
      </div>
      {draft && <ActionEditor value={draft} flows={view.flows} onChange={(a) => { setDraft(a); setMsg(null) }} />}
      {msg && <Notice kind={msg.kind}>{msg.text}</Notice>}
      {dirty && problem && <p className="db-xml-err">{problem}</p>}
      <div className="db-setcard-foot">
        {dirty && <button className="db-btn" disabled={busy} onClick={() => { setDraft(view.routing?.inbound ?? null); setMsg(null) }}>Discard changes</button>}
        <button className="db-btn db-primary" disabled={busy || !dirty || !!problem} onClick={store}>{busy ? 'Saving…' : 'Save'}</button>
      </div>
    </div>
  )
}

const KEY_OPTIONS = [{ value: '', label: 'No key' }, ...'0123456789*#'.split('').map((k) => ({ value: k, label: `Key ${k}` }))]

type HandoffRow = { name: string; action: Action; key: string }

/** Where this flow's AI can hand a call: the AI returns `transfer: "<name>"`, or the caller presses the name's key. */
function Handoffs() {
  const { flow, save } = useFlow()
  const savedHandoffs = (flow.handoffs as Record<string, Action> | null | undefined) ?? {}
  const savedKeys = (flow.handoff_keys as Record<string, string> | null | undefined) ?? {}
  const [rows, setRows] = useState<HandoffRow[]>(() => Object.entries(savedHandoffs).map(([name, action]) => ({
    name, action, key: Object.entries(savedKeys).find(([, l]) => l === name)?.[0] ?? '',
  })))
  const [flows, setFlows] = useState<{ id: string; name: string }[]>([])
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)

  useEffect(() => {
    getHandoffFlows({ data: { key: flow.key } }).then((raw) => {
      const r = unwire<{ id: string; name: string }[]>(raw)
      if (r.ok) setFlows(r.data)
    })
  }, [flow.key])

  const edit = (i: number, patch: Partial<HandoffRow>) => { setRows(rows.map((x, j) => (j === i ? { ...x, ...patch } : x))); setMsg(null) }
  const build = () => ({
    handoffs: rows.length ? Object.fromEntries(rows.map((r) => [r.name.trim(), tidyAction(r.action)])) : null,
    handoff_keys: rows.some((r) => r.key) ? Object.fromEntries(rows.filter((r) => r.key).map((r) => [r.key, r.name.trim()])) : null,
  })
  const dirty = JSON.stringify(build()) !== JSON.stringify({
    handoffs: Object.keys(savedHandoffs).length ? savedHandoffs : null,
    handoff_keys: Object.keys(savedKeys).length ? savedKeys : null,
  })
  const problem = (() => {
    const names = rows.map((r) => r.name.trim())
    if (names.some((n) => !/^[a-z0-9_-]{1,32}$/i.test(n))) return 'Give each hand-off a short name: letters, numbers, - and _.'
    if (new Set(names).size !== names.length) return 'Two hand-offs have the same name.'
    const keys = rows.map((r) => r.key).filter(Boolean)
    if (new Set(keys).size !== keys.length) return 'Two hand-offs use the same key.'
    for (const r of rows) {
      const e = checkAction(r.action, `Hand-off “${r.name}”`, new Set())
      if (e) return e
    }
    return null
  })()

  const store = async () => {
    setBusy(true)
    const err = await save(build()).then(() => null, (e: Error) => e.message)
    setBusy(false)
    setMsg(err ? { kind: 'err', text: err } : { kind: 'ok', text: 'Saved. The next call uses these hand-offs.' })
  }

  return (
    <section className="db-setcard">
      <div className="db-setcard-head">
        <div>
          <h2 className="db-h2">Hand-offs</h2>
          <p className="db-setcard-sub">
            Where the AI can send a caller: a person or another agent. The workflow returns <code>transfer</code> with a
            hand-off name (true picks the first) and can add a note in <code>transfer_info</code>. An agent that takes the
            call reads the note from its <code>transferred_info</code> variable. A key lets the caller jump there any time.
          </p>
        </div>
      </div>
      {rows.map((r, i) => (
        <div key={i} className="db-route-key">
          <div className="db-route-keyhead">
            <input className="db-in db-route-name" placeholder="staff" value={r.name} aria-label="Hand-off name" onChange={(e) => edit(i, { name: e.target.value })} />
            <Dropdown value={r.key} options={KEY_OPTIONS} aria-label="Key during the call" onChange={(k) => edit(i, { key: k })} />
            <button className="db-iconbtn is-danger" title="Remove hand-off" aria-label="Remove hand-off" onClick={() => setRows(rows.filter((_, j) => j !== i))}>
              <Icon name="close" size={16} />
            </button>
          </div>
          <ActionEditor value={r.action} flows={flows} onChange={(a) => edit(i, { action: a })} />
        </div>
      ))}
      {msg && <Notice kind={msg.kind}>{msg.text}</Notice>}
      {dirty && problem && <p className="db-xml-err">{problem}</p>}
      <div className="db-setcard-foot">
        <button className="db-btn db-btn-icon" onClick={() => setRows([...rows, { name: rows.length ? `handoff${rows.length + 1}` : 'staff', action: blank('transfer'), key: rows.length ? '' : '0' }])}>
          <Icon name="plus" size={16} />Add hand-off
        </button>
        <button className="db-btn db-primary" disabled={busy || !dirty || !!problem} onClick={store}>{busy ? 'Saving…' : 'Save hand-offs'}</button>
      </div>
    </section>
  )
}

function Numbers() {
  const res = Route.useLoaderData()
  const router = useRouter()
  const { flow, reload } = useFlow()
  const owned = res.ok ? res.data : []
  const mine = owned.filter((n) => n.flow?.key === flow.key)
  const others = owned.filter((n) => n.flow?.key !== flow.key)
  const [pick, setPick] = useState('')
  const [q, setQ] = useState('')
  const found = matching(mine, q.replace(/[\s-]/g, ''), (n) => n.phone_number.replace(/[\s-]/g, ''))
  // One number's routing is open at a time.
  const [route, setRoute] = useState('')
  const routed = mine.some((n) => n.phone_number === route) ? route : mine[0]?.phone_number
  const [to, setTo] = useState('')
  const [from, setFrom] = useState('')
  const [later, setLater] = useState(false)
  const [when, setWhen] = useState('')
  const [tz, setTz] = useState('IST')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)

  const change = async (number: string, attach: boolean) => {
    const r = unwire(await setFlowNumber({ data: { key: flow.key, number, attach } }))
    if (!r.ok) return setMsg({ kind: 'err', text: r.reason })
    setPick('')
    setMsg({ kind: 'ok', text: attach ? `${number} now answers with this agent.` : `${number} detached.` })
    await Promise.all([router.invalidate(), reload()])
  }

  const call = async () => {
    setBusy(true)
    const r = unwire<string>(await placeCall({ data: { key: flow.key, to, from, when: later && when ? toCallTime(when, tz) : undefined } }))
    setBusy(false)
    setMsg(r.ok ? { kind: 'ok', text: r.note ?? 'Calling…' } : { kind: 'err', text: r.reason })
    if (r.ok) reload()
  }

  return (
    <div className="db-page">
      <header className="db-pagehead">
        <div>
          <h1 className="db-h1">Numbers & calls</h1>
          <p className="db-sub">The phone numbers this agent answers, and calls it can make.</p>
        </div>
      </header>
      {msg && <Notice kind={msg.kind}>{msg.text}</Notice>}

      <section className="db-setcard">
        <div className="db-setcard-head"><h2 className="db-h2">Phone numbers</h2></div>
        {mine.length ? (
          <>
            {mine.length > SEARCH_FROM && <div className="db-finder db-numfind"><TableSearch value={q} onChange={setQ} placeholder={`Search ${plural(mine.length, 'number')}`} /></div>}
            {!found.length && <p className="db-muted">No number matches.</p>}
            <MoreList items={found} as="div" className="db-numlist" first={6}>{(n) => (
              <div key={n.phone_number} className="db-numrow">
                <span className="db-numicon"><Icon name="phone" size={18} /></span>
                <span className="db-numtext"><b>{n.phone_number}</b><span>Answering since <When day at={n.added_at} /></span></span>
                <button className="db-btn db-btn-sm" aria-label={`Detach ${n.phone_number}`} onClick={() => change(n.phone_number, false)}>Detach</button>
              </div>
            )}</MoreList>
          </>
        ) : (
          <p className="db-muted">No number on this agent yet.</p>
        )}

        {others.length > 0 && (
          <div className="db-attach">
            <Label info="Moves the number here. If another agent was using it, that agent stops answering it.">Attach a number</Label>
            <div className="db-attach-row">
              <Dropdown value={pick} placeholder="Choose one of your numbers" onChange={setPick} aria-label="Your numbers"
                options={others.map((n) => ({ value: n.phone_number, label: n.phone_number, hint: n.flow ? `on ${n.flow.name}` : 'Free' }))} />
              <button className="db-btn" disabled={!pick} onClick={() => change(pick, true)}>Attach</button>
            </div>
          </div>
        )}
        {!owned.length && <p className="db-muted">Your account has no phone numbers yet.</p>}
        <p className="db-fhelp db-getnumber"><Icon name="phone" size={15} /> Numbers are provided by VoxioAgents. Ask the VoxioAgents team for one and it’ll appear here.</p>
      </section>

      <section className="db-setcard">
        <div className="db-setcard-head"><h2 className="db-h2">Place a call</h2></div>
        <div className="db-knobs">
          <div className="db-knob-row">
            <Label>Call</Label>
            <div className="db-knob-ctl"><input className="db-in" placeholder="98xxx xxxxx" value={to} onChange={(e) => setTo(e.target.value)} /></div>
          </div>
          <div className="db-knob-row">
            <Label info="The number the person sees.">From</Label>
            <div className="db-knob-ctl">
              {mine.length
                ? <Dropdown value={from || mine[0].phone_number} onChange={setFrom} aria-label="From"
                    options={mine.map((n) => ({ value: n.phone_number, label: n.phone_number }))} />
                : <span className="db-muted">Attach a number above first. Calls go out from it.</span>}
            </div>
          </div>
          <div className="db-knob-row">
            <Label>When</Label>
            <div className="db-knob-ctl">
              <div className="db-pills">
                <button className={!later ? 'is-on' : ''} onClick={() => setLater(false)}>Now</button>
                <button className={later ? 'is-on' : ''} onClick={() => setLater(true)}>Schedule</button>
              </div>
            </div>
          </div>
          {later && (
            <div className="db-knob-row is-child">
              <Label>Time</Label>
              <div className="db-knob-ctl db-when">
                <input className="db-in" type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
                <Dropdown value={tz} options={TZS} onChange={setTz} aria-label="Time zone" />
              </div>
            </div>
          )}
        </div>
        <div className="db-setcard-foot">
          <button className="db-btn db-primary db-btn-icon" disabled={busy || !to || !mine.length || (later && !when)} onClick={call}>
            <Icon name="phone" size={17} />{busy ? 'Calling…' : later ? 'Schedule call' : 'Call now'}
          </button>
        </div>
      </section>

      {routed && (
        <section className="db-setcard">
          <div className="db-setcard-head">
            <div>
              <h2 className="db-h2">{mine.length > 1 ? 'What each number does' : `Calls to ${routed}`}</h2>
              <p className="db-setcard-sub">Answer with this agent, or put a key-press menu first. Each key can go to an AI agent or ring a person, and you choose what happens if nobody picks up.</p>
            </div>
          </div>
          {mine.length > 1 && (
            <div className="db-field db-routepick">
              <Label>Number</Label>
              <Dropdown value={routed} onChange={setRoute} aria-label="Number" options={mine.map((n) => ({ value: n.phone_number, label: n.phone_number }))} />
            </div>
          )}
          <NumberRouting key={routed} number={routed} flowKey={flow.key} />
        </section>
      )}

      <Handoffs />

      <CallXml />
    </div>
  )
}
