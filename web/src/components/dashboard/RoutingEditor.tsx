import { Dropdown, Label } from '#/components/dashboard/controls'
import Icon from '#/components/dashboard/Icon'
import { KINDS, MAX_LOOPS_CEILING, MENU_KEYS, REASONS, blank, isFallbackMap, type Action, type Kind } from '#/lib/dashboard/routing'

type Flows = { id: string; name: string }[]

/** "Back to the menu": `{do: 'menu'}` with no settings, only offered as a fallback. */
const BACK = 'back'

function kindOf(a: Action): string {
  return a.do === 'menu' && !a.menu ? BACK : a.do
}

/**
 * One routing step: what happens, its settings, and what happens if it doesn't work out.
 * Recursive: a menu's keys and every fallback are steps too.
 */
export function ActionEditor({ value, onChange, flows, inFallback = false, depth = 0 }: {
  value: Action
  onChange: (a: Action) => void
  flows: Flows
  inFallback?: boolean
  depth?: number
}) {
  const kinds = [...KINDS, ...(inFallback ? [{ value: BACK, label: 'Back to the menu', hint: 'Plays the last menu again' }] : [])]
  const setKind = (k: string) => onChange(k === BACK ? { do: 'menu' } : { ...blank(k as Kind), ...(value.fallback ? { fallback: value.fallback } : {}) })

  return (
    <div className={`db-route${depth ? ' is-nested' : ''}`}>
      <div className="db-knob-row">
        <Label>Then</Label>
        <div className="db-knob-ctl">
          <Dropdown value={kindOf(value)} options={kinds} onChange={setKind} aria-label="What happens" />
        </div>
      </div>

      {value.do === 'flow' && (
        <div className="db-knob-row">
          <Label info="The AI on this agent takes the call.">Agent</Label>
          <div className="db-knob-ctl">
            <Dropdown value={value.flow?.flow_uuid ?? ''} placeholder="Choose an agent" aria-label="Agent"
              options={flows.map((f) => ({ value: f.id, label: f.name }))}
              onChange={(id) => onChange({ ...value, flow: { flow_uuid: id } })} />
          </div>
        </div>
      )}

      {value.do === 'transfer' && value.transfer && (
        <>
          <div className="db-knob-row">
            <Label info="Indian mobile numbers only. Their phone shows our number.">Ring</Label>
            <div className="db-knob-ctl">
              <input className="db-in" placeholder="+91 98765 43210" value={value.transfer.number}
                onChange={(e) => onChange({ ...value, transfer: { ...value.transfer!, number: e.target.value } })} />
            </div>
          </div>
          <div className="db-knob-row">
            <Label>Ring for</Label>
            <div className="db-knob-ctl db-route-num">
              <input className="db-in" type="number" min={5} max={60} value={value.transfer.ring_seconds ?? 25}
                onChange={(e) => onChange({ ...value, transfer: { ...value.transfer!, ring_seconds: Number(e.target.value) || 25 } })} />
              <span className="db-muted">seconds</span>
            </div>
          </div>
        </>
      )}

      {value.do === 'say' && (
        <div className="db-knob-row">
          <Label info="Spoken, then the call ends.">Say</Label>
          <div className="db-knob-ctl">
            <textarea className="db-in" rows={2} value={value.say?.text ?? ''} onChange={(e) => onChange({ ...value, say: { text: e.target.value } })} />
          </div>
        </div>
      )}

      {value.do === 'menu' && value.menu && <MenuEditor value={value} onChange={onChange} flows={flows} depth={depth} />}

      {kindOf(value) !== 'say' && <FallbackEditor value={value} onChange={onChange} flows={flows} depth={depth} />}
    </div>
  )
}

function MenuEditor({ value, onChange, flows, depth }: { value: Action; onChange: (a: Action) => void; flows: Flows; depth: number }) {
  const menu = value.menu!
  const set = (patch: Partial<NonNullable<Action['menu']>>) => onChange({ ...value, menu: { ...menu, ...patch } })
  const used = Object.keys(menu.keys)
  const free = MENU_KEYS.filter((k) => !used.includes(k))

  return (
    <>
      <div className="db-knob-row">
        <Label info="Read out in the menu voice. Write Hindi in Devanagari so it sounds right.">Menu says</Label>
        <div className="db-knob-ctl">
          <textarea className="db-in" rows={3} placeholder="एडमिशन के लिए एक दबाइए. स्टाफ से बात करने के लिए दो दबाइए." value={menu.prompt ?? ''} onChange={(e) => set({ prompt: e.target.value })} />
        </div>
      </div>
      <div className="db-knob-row">
        <Label info="How long the caller has to press a key.">Wait</Label>
        <div className="db-knob-ctl db-route-num">
          <input className="db-in" type="number" min={3} max={30} value={menu.wait_seconds ?? 8} onChange={(e) => set({ wait_seconds: Number(e.target.value) || 8 })} />
          <span className="db-muted">seconds</span>
        </div>
      </div>
      <div className="db-knob-row">
        <Label info={`After this many plays in one call, the menu's fallback runs (or the call ends). At most ${MAX_LOOPS_CEILING}.`}>Plays per call</Label>
        <div className="db-knob-ctl db-route-num">
          <input className="db-in" type="number" min={1} max={MAX_LOOPS_CEILING} value={menu.max_loops ?? 2} onChange={(e) => set({ max_loops: Math.min(MAX_LOOPS_CEILING, Math.max(1, Number(e.target.value) || 2)) })} />
        </div>
      </div>

      <div className="db-route-keys">
        {used.map((k) => (
          <div key={k} className="db-route-key">
            <div className="db-route-keyhead">
              <span className="db-route-keycap">{k}</span>
              <span>Press {k}</span>
              <button className="db-iconbtn is-danger" title={`Remove key ${k}`} aria-label={`Remove key ${k}`}
                onClick={() => { const keys = { ...menu.keys }; delete keys[k]; set({ keys }) }}>
                <Icon name="close" size={16} />
              </button>
            </div>
            <ActionEditor value={menu.keys[k]} flows={flows} depth={depth + 1}
              onChange={(a) => set({ keys: { ...menu.keys, [k]: a } })} />
          </div>
        ))}
        {free.length > 0 && (
          <button className="db-btn db-btn-icon" onClick={() => set({ keys: { ...menu.keys, [free[0]]: blank('flow') } })}>
            <Icon name="plus" size={16} />Add key {free[0]}
          </button>
        )}
      </div>
    </>
  )
}

/** None, one step for any failure, or a step per reason. */
function FallbackEditor({ value, onChange, flows, depth }: { value: Action; onChange: (a: Action) => void; flows: Flows; depth: number }) {
  const f = value.fallback
  const mode = !f ? 'none' : isFallbackMap(f) ? 'reasons' : 'one'
  const without = () => { const { fallback: _, ...rest } = value; return rest as Action }
  const setMode = (m: string) => {
    if (m === 'none') onChange(without())
    else if (m === 'one') onChange({ ...value, fallback: blank('say') })
    else onChange({ ...value, fallback: { '*': blank('say') } })
  }
  const defaultNote = value.do === 'menu' ? 'The menu plays again (up to its plays per call), then the call ends.' : 'The call ends.'

  return (
    <div className="db-route-fallback">
      <div className="db-knob-row">
        <Label info="Nobody picks up, the line is busy, no key is pressed, the call drops, the agent is gone…">If it doesn’t work</Label>
        <div className="db-knob-ctl">
          <div className="db-pills">
            <button className={mode === 'none' ? 'is-on' : ''} onClick={() => setMode('none')}>Default</button>
            <button className={mode === 'one' ? 'is-on' : ''} onClick={() => setMode('one')}>One step</button>
            <button className={mode === 'reasons' ? 'is-on' : ''} onClick={() => setMode('reasons')}>By reason</button>
          </div>
        </div>
      </div>
      {mode === 'none' && <p className="db-fhelp">{defaultNote}</p>}
      {mode === 'one' && f && !isFallbackMap(f) && (
        <ActionEditor value={f} flows={flows} inFallback depth={depth + 1} onChange={(a) => onChange({ ...value, fallback: a })} />
      )}
      {mode === 'reasons' && f && isFallbackMap(f) && (
        <div className="db-route-keys">
          {Object.entries(f).map(([r, a]) => (
            <div key={r} className="db-route-key">
              <div className="db-route-keyhead">
                <span>{REASONS.find((x) => x.value === r)?.label ?? r}</span>
                <button className="db-iconbtn is-danger" title="Remove" aria-label="Remove reason"
                  onClick={() => { const next = { ...f }; delete next[r]; onChange({ ...value, fallback: next }) }}>
                  <Icon name="close" size={16} />
                </button>
              </div>
              <ActionEditor value={a} flows={flows} inFallback depth={depth + 1} onChange={(x) => onChange({ ...value, fallback: { ...f, [r]: x } })} />
            </div>
          ))}
          {REASONS.some((r) => !(r.value in f)) && (
            <Dropdown value="" placeholder="Add a reason" aria-label="Add a reason"
              options={REASONS.filter((r) => !(r.value in f))}
              onChange={(r) => onChange({ ...value, fallback: { ...f, [r]: blank('say') } })} />
          )}
        </div>
      )}
    </div>
  )
}
