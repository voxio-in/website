// One answer to "is this agent working?", shared by Home, the Agents list and an agent's Overview
// (mindsets/voxio-users.md).

import type { Connection, FlowDoc } from './types'

const DAY = 86_400_000
export const LIVE_DAYS = 7

export type FlowStatusId = 'live' | 'quiet' | 'new'
export type FlowStatus = { id: FlowStatusId; label: string; why: string }
/** What the status is read from: real sessions and tests counted apart, and where it is connected. */
export type StatusInput = { sessions: number; lastAt?: string; connections: Connection[] }

/** "3 hours ago", "12 days ago": when something was, at a glance. */
export function ago(iso: string) {
  const ms = Date.now() - Date.parse(iso)
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
  if (ms < 3_600_000) return rtf.format(-Math.max(1, Math.round(ms / 60_000)), 'minute')
  if (ms < DAY) return rtf.format(-Math.round(ms / 3_600_000), 'hour')
  if (ms < 30 * DAY) return rtf.format(-Math.round(ms / DAY), 'day')
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}


const daysSince = (iso: string) => Math.floor((Date.now() - Date.parse(iso)) / DAY)

export function statusOf(f: StatusInput): FlowStatus {
  if (f.lastAt && Date.now() - Date.parse(f.lastAt) < LIVE_DAYS * DAY) return { id: 'live', label: 'Live', why: `Last one ${ago(f.lastAt)}` }
  if (f.sessions) return { id: 'quiet', label: 'Quiet', why: f.lastAt ? `Quiet for ${daysSince(f.lastAt)} days` : 'Quiet' }
  return { id: 'new', label: 'Not tried', why: 'Nobody has talked to it yet' }
}

/** The one step that moves an agent on: try it, see the last conversation, or open it. */
export type NextStepInfo = { to: 'test' | 'last' | ''; label: string }

export function nextStepOf(f: StatusInput): NextStepInfo {
  const st = statusOf(f)
  if (st.id === 'new') return { to: 'test', label: 'Talk to it' }
  if (st.id === 'quiet') return { to: 'last', label: 'See the last one' }
  return { to: '', label: 'Open' }
}

/** Where a flow is reachable from, as the Flows list reads it on the server. */
export function connectionsOf(f: FlowDoc): Connection[] {
  return [
    ...f.numbers.map((n) => ({ kind: 'number' as const, label: n.phone_number })),
    ...(f.integrations ?? []).map(() => ({ kind: 'integration' as const, label: 'Shop' })),
    ...(f['webhook-url'] ? [{ kind: 'webhook' as const, label: 'Webhook' }] : []),
    ...(f['web-actions']?.length ? [{ kind: 'web' as const, label: 'Website' }] : []),
  ]
}
