/**
 * Call routing: what a call to a number does, and where a flow's AI can hand a call.
 * Same shape the call service runs (backend callbot connection/ivr_.py, database routers/number_/routing_.py):
 *
 *   { do: kind, [kind]: settings, fallback?: Action | { [reason]: Action, '*': Action } }
 *
 * The backend trusts what is saved, so the dashboard validates here before writing.
 */

export type Kind = 'flow' | 'menu' | 'transfer' | 'say'

export type Action = {
  do: Kind
  flow?: { flow_uuid: string }
  menu?: { prompt?: string; audio_url?: string; wait_seconds?: number; max_loops?: number; keys: Record<string, Action> }
  transfer?: { number: string; ring_seconds?: number }
  say?: { text: string }
  fallback?: Action | Record<string, Action>
}

export type Routing = { inbound?: Action | null; outbound?: Action | null }

export const KINDS: { value: Kind; label: string; hint: string }[] = [
  { value: 'flow', label: 'Talk to an AI flow', hint: 'One of your flows answers' },
  { value: 'menu', label: 'Key-press menu', hint: 'Press 1 for…, press 2 for…' },
  { value: 'transfer', label: 'Ring a person', hint: 'A phone number rings; they see our number' },
  { value: 'say', label: 'Say a line and hang up', hint: 'e.g. office hours' },
]

export const REASONS: { value: string; label: string }[] = [
  { value: 'no_answer', label: 'Nobody picked up' },
  { value: 'busy', label: 'Line busy' },
  { value: 'failed', label: 'Call didn’t go through' },
  { value: 'no_key', label: 'No key pressed' },
  { value: 'wrong_key', label: 'Wrong key pressed' },
  { value: 'max_loops', label: 'Menu played too many times' },
  { value: 'flow_missing', label: 'Flow no longer exists' },
  { value: '*', label: 'Anything else' },
]

export const MENU_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '#']
export const MAX_LOOPS_CEILING = 5
const INDIA = /^\+91[6-9]\d{9}$/

export function blank(kind: Kind): Action {
  if (kind === 'flow') return { do: 'flow', flow: { flow_uuid: '' } }
  if (kind === 'menu') return { do: 'menu', menu: { prompt: '', wait_seconds: 8, max_loops: 2, keys: {} } }
  if (kind === 'transfer') return { do: 'transfer', transfer: { number: '', ring_seconds: 25 } }
  return { do: 'say', say: { text: '' } }
}

/** `+91 98765 43210`, `9876543210` → `+919876543210`; anything else unchanged. */
export function tidyNumber(raw: string): string {
  const d = raw.replace(/[^\d+]/g, '')
  if (/^[6-9]\d{9}$/.test(d)) return `+91${d}`
  if (/^91[6-9]\d{9}$/.test(d)) return `+${d}`
  return d
}

export function isFallbackMap(f: Action['fallback']): f is Record<string, Action> {
  return !!f && typeof f === 'object' && !('do' in f)
}

/** The first problem, or null. Collects every flow uuid into `flows`. */
export function checkAction(a: unknown, where: string, flows: Set<string>, depth = 0): string | null {
  if (depth > 6) return `${where}: nested too deep`
  if (!a || typeof a !== 'object') return `${where}: choose what happens`
  const act = a as Action
  if (!KINDS.some((k) => k.value === act.do)) return `${where}: choose what happens`
  if (act.do === 'flow') {
    if (!act.flow?.flow_uuid) return `${where}: choose a flow`
    flows.add(act.flow.flow_uuid)
  } else if (act.do === 'transfer') {
    if (!INDIA.test(tidyNumber(act.transfer?.number ?? ''))) return `${where}: an Indian mobile number, like +91 98765 43210`
  } else if (act.do === 'say') {
    if (!act.say?.text?.trim()) return `${where}: write the line to say`
  } else if (act.do === 'menu' && act.menu) {
    if (!act.menu.prompt?.trim() && !act.menu.audio_url?.trim()) return `${where}: write the menu prompt`
    const keys = Object.entries(act.menu.keys ?? {})
    if (!keys.length) return `${where}: add at least one key`
    const loops = act.menu.max_loops ?? 2
    if (!Number.isInteger(loops) || loops < 1 || loops > MAX_LOOPS_CEILING) return `${where}: plays per call is 1 to ${MAX_LOOPS_CEILING}`
    for (const [k, child] of keys) {
      if (!MENU_KEYS.includes(k)) return `${where}: “${k}” isn’t a key`
      const e = checkAction(child, `${where} › key ${k}`, flows, depth + 1)
      if (e) return e
    }
  }
  const f = act.fallback
  if (!f) return null
  if (isFallbackMap(f)) {
    for (const [r, child] of Object.entries(f)) {
      const e = checkAction(child, `${where} › if ${REASONS.find((x) => x.value === r)?.label.toLowerCase() ?? r}`, flows, depth + 1)
      if (e) return e
    }
    return null
  }
  return checkAction(f, `${where} › if it doesn’t work`, flows, depth + 1)
}

/** Numbers tidied to +91…, empty fallbacks dropped: what gets saved. */
export function tidyAction(a: Action): Action {
  const out: Action = { ...a }
  if (out.transfer) out.transfer = { ...out.transfer, number: tidyNumber(out.transfer.number) }
  if (out.menu) out.menu = { ...out.menu, keys: Object.fromEntries(Object.entries(out.menu.keys).map(([k, v]) => [k, tidyAction(v)])) }
  if (out.fallback) {
    out.fallback = isFallbackMap(out.fallback)
      ? Object.fromEntries(Object.entries(out.fallback).map(([k, v]) => [k, tidyAction(v)]))
      : tidyAction(out.fallback)
    if (isFallbackMap(out.fallback) && !Object.keys(out.fallback).length) delete out.fallback
  }
  for (const k of ['flow', 'menu', 'transfer', 'say'] as const) if (k !== out.do) delete out[k]
  return out
}
