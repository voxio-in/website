// The Script view of the workflow editor (mindsets/voxio-users.md, Workflow editor): the agent's
// script read as a conversation, top to bottom. What the agent says sits on the left, the caller on
// the right, and what the AI is told is a page between them. It edits the same steps as the map,
// through the editor's own updateParams, so Undo, the checks and Save all work the same.

import type { Edge } from '@xyflow/react'
import { CornerLeftUpIcon, MicIcon, PhoneOffIcon, PlusIcon, SplitIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { Tags } from '#/components/dashboard/controls'
import Icon from '#/components/dashboard/Icon'
import { NEXT_HANDLE, handleRoute } from '#/lib/workflow/convert'
import { friendlyVar, specFor } from '#/lib/workflow/registry'
import type { Issue } from '#/lib/workflow/validate'
import { GrowArea } from './GrowArea'
import type { CardNode } from './NodeCard'

const AI_TYPES = new Set(['llm', 'llm-streaming', 'llm_webnavigation', 'llm_shopify', 'shopify_llm', 'rag_shopify'])
const answer = (m: string) => (m === 'true' ? 'yes' : m === 'false' ? 'no' : m)

/** Steps in conversation order: depth first from the first step, along each step's paths in order. */
function order(nodes: CardNode[], edges: Edge[]) {
  const out = new Map<string, Edge[]>()
  for (const e of edges) out.set(e.source, [...(out.get(e.source) ?? []), e])
  const seen = new Set<string>()
  const list: { node: CardNode; back: string[] }[] = []
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const visit = (id: string) => {
    const node = byId.get(id)
    if (!node || seen.has(id)) return
    seen.add(id)
    const item = { node, back: [] as string[] }
    list.push(item)
    for (const e of out.get(id) ?? []) {
      // A line to a step already shown is where the conversation loops back.
      if (seen.has(e.target)) item.back.push(e.target)
      else visit(e.target)
    }
  }
  if (nodes[0]) visit(nodes[0].id)
  return { list, unreached: nodes.filter((n) => !seen.has(n.id)) }
}

type Shared = {
  edges: Edge[]
  /** A step's name on screen. */
  titleOf: (id: string) => string
  /** Open this step's settings, on the map. */
  onShow: (id: string) => void
}

export function ScriptView({ nodes, edges, issues, onParams, onShow, onAdd, titleOf }: Shared & {
  nodes: CardNode[]
  issues: Map<string, Issue[]>
  onParams: (id: string, params: Record<string, unknown>) => void
  onAdd: () => void
}) {
  if (!nodes.length) return null
  const { list, unreached } = order(nodes, edges)
  const listens = new Set(nodes.filter((n) => n.data.type === 'input').map((n) => n.id))
  const item = (n: CardNode, back: string[] = []) => (
    <ScriptItem key={n.id} n={n} edges={edges} back={back} listens={listens} issues={issues.get(n.id) ?? []} onParams={(p) => onParams(n.id, p)} onShow={onShow} titleOf={titleOf} />
  )
  return (
    <div className="wf-script">
      <ol className="wf-lines">{list.map(({ node, back }) => item(node, back))}</ol>
      {unreached.length > 0 && (
        <section className="wf-loose">
          <h2 className="db-h2">Not connected yet</h2>
          <p className="db-muted">Nothing leads to these steps, so they never run. Connect them on the map, or delete them there.</p>
          <ol className="wf-lines">{unreached.map((n) => item(n))}</ol>
        </section>
      )}
      <button type="button" className="db-btn wf-addstep" onClick={onAdd}><PlusIcon size={20} />Add a step on the map</button>
    </div>
  )
}

/** A Say that speaks nothing of its own: what it passes on, in words; null when it is only plumbing. */
function passedOn(vars: string[]): string | null {
  if (vars.includes('speak')) return `The agent says the AI’s answer${vars.includes('hangup') ? ', and hangs up once the AI says it’s over' : ''}`
  if (vars.length === 1 && vars[0] === 'user_input') return null
  return `Sends ${vars.map((v) => friendlyVar(v).toLowerCase()).join(', ')} without speaking`
}

function ScriptItem({ n, edges, back, listens, issues, onParams, onShow, titleOf }: Shared & {
  n: CardNode
  back: string[]
  listens: Set<string>
  issues: Issue[]
  onParams: (p: Record<string, unknown>) => void
}) {
  const spec = specFor(n.data.type)
  const p = n.data.parameters
  const set = (k: string, v: unknown) => onParams({ ...p, [k]: v })
  const title = titleOf(n.id)
  // A name of its own is worth showing; "Say 2" is not.
  const named = title.startsWith(spec.label) ? '' : title
  const loop = back.length > 0 && (
    <p className="wf-loop"><CornerLeftUpIcon size={20} />{back.every((b) => listens.has(b)) ? 'Then it listens again' : `Then back to ${back.map(titleOf).join(', ')}`}</p>
  )
  const problems = issues.length > 0 && (
    <ul className="wf-script-issues">{issues.map((i, k) => <li key={k} className={`is-${i.level}`}>{i.message}</li>)}</ul>
  )
  const line = (kind: string, body: ReactNode) => (
    <li id={`step-${n.id}`} className={`wf-line is-${kind}${issues.some((i) => i.level === 'error') ? ' has-err' : ''}`} style={{ '--c': spec.color } as React.CSSProperties}>
      {body}{problems}{loop}
    </li>
  )
  const settings = <button type="button" className="wf-open" onClick={() => onShow(n.id)} aria-label={`Settings for ${title}`}>Settings</button>
  const quiet = (icon: ReactNode, text: ReactNode) => line('quiet', <div className="wf-quiet">{icon}<span>{text}</span>{settings}</div>)

  if (n.data.type === 'input') return line('caller', <button type="button" className="wf-caller" title="Settings" onClick={() => onShow(n.id)}><MicIcon size={20} />The caller speaks</button>)

  if (n.data.type === 'conditional') {
    const on = Object.keys((p.input_variables as object) ?? {})[0]
    const paths = edges.filter((e) => e.source === n.id)
    const to = (h: string) => paths.filter((e) => handleRoute(e.sourceHandle) === h).map((e) => titleOf(e.target)).join(', ') || 'Nowhere yet'
    const maps = Object.keys((p.mappings as object) ?? {})
    return line('choice', (
      <div className="wf-choice">
        <header className="wf-say-head"><SplitIcon size={20} /><b>{on ? `It depends on: ${friendlyVar(on).toLowerCase()}` : 'It chooses a path'}</b>{settings}</header>
        <dl>
          {maps.map((m) => <div key={m}><dt>If it is {answer(m)}</dt><dd>{to(`m:${m}`)}</dd></div>)}
          <div><dt>Otherwise</dt><dd>{to(NEXT_HANDLE)}</dd></div>
        </dl>
      </div>
    ))
  }

  const outDict = p.out_dict as Record<string, unknown> | undefined
  const speak = n.data.type === 'out' ? outDict?.speak : undefined
  if (n.data.type === 'out' && typeof speak !== 'string' && !Object.keys(outDict ?? {}).length && (p.variables as unknown[] | undefined)?.length) {
    const text = passedOn(p.variables as string[])
    // Only writes the caller's words into the transcript: nothing to read here, unless something is wrong with it.
    if (!text) return issues.length || loop ? quiet(<Icon name="list" size={20} />, 'Writes down what the caller said') : null
    return quiet(<Icon name={spec.icon} size={20} />, text)
  }

  if (AI_TYPES.has(n.data.type)) return line('ai', (
    <section className="wf-ai">
      <header className="wf-say-head">
        <Icon name={spec.icon} size={20} />
        <b>{n.data.type === 'llm' ? 'The AI decides, following this' : 'The AI answers, following this'}</b>
        {named && <span className="wf-named">{named}</span>}
        {settings}
      </header>
      <GrowArea title={named ? `Instructions for ${named}` : 'Instructions for the AI'} minRows={6} className="wf-prompt" value={String(p.system_prompt ?? '')}
        placeholder="Tell the agent who it is, what to do and how to talk." onChange={(v) => set('system_prompt', v)} />
    </section>
  ))

  if (n.data.type === 'random-speak-out') return line('agent', (
    <div className="wf-say">
      <header className="wf-say-head"><b>One of these, while it works</b>{named && <span className="wf-named">{named}</span>}{settings}</header>
      <Tags value={Array.isArray(p.phrases) ? p.phrases.map(String) : []} placeholder="Type a phrase and press Enter" onChange={(v) => set('phrases', v)} />
    </div>
  ))

  if (n.data.type !== 'out') return quiet(<Icon name={spec.icon} size={20} />, <>{spec.label}: {spec.summary(p)}</>)

  return line('agent', (
    <>
      <div className="wf-say">
        <header className="wf-say-head"><b>The agent says</b>{named && <span className="wf-named">{named}</span>}{settings}</header>
        <GrowArea title={named ? `What it says: ${named}` : 'What it says'} bare minRows={1} value={typeof speak === 'string' ? speak : ''} placeholder="Nothing yet. Type what it says here."
          onChange={(t) => { const { speak: _s, ...rest } = outDict ?? {}; set('out_dict', t ? { ...rest, speak: t } : rest) }} />
      </div>
      {!!outDict?.hangup && <p className="wf-loop"><PhoneOffIcon size={20} />Then it hangs up</p>}
    </>
  ))
}
