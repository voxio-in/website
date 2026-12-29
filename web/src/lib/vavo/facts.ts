// What is true for this person right now, so VAvo never celebrates something that didn't happen.
// Pages tell it what they know (the call that is open); the rest is fetched only when a scene
// needs it, which is almost never.

import { vavoFacts, type AccountFacts } from '#/server/vavo'
import { loadSeen } from './seen'

/** The last conversation the person opened. */
export type CallFacts = { flow: string; at: number; score?: number; seconds: number; said: string; acted: boolean; failed: boolean }
export type Facts = AccountFacts & {
  visits: number
  /** Days between this visit and the one before. */
  away: number
  /** The site was updated since the last visit. */
  updated: boolean
  /** The connection dropped and came back while the page was open. */
  reconnected: boolean
  call?: CallFacts
  /** The call opened before it, when it was an earlier one with the same agent. */
  before?: CallFacts
  seen: Set<string>
}

const here = { visits: 1, away: 0, updated: false, reconnected: false } as Pick<Facts, 'visits' | 'away' | 'updated' | 'reconnected' | 'call' | 'before'>

export function openedCall(c: CallFacts) {
  const last = here.call
  if (last && last.flow === c.flow && last.at === c.at) { here.call = c; return }
  here.before = last && last.flow === c.flow && last.at < c.at ? last : undefined
  here.call = c
}

const KEY = 'vx-vavo-visits'
let counted = false

/** Counts this visit and watches the connection. Called once, when the dashboard opens. */
export function arrived() {
  if (counted) return
  counted = true
  window.addEventListener('online', () => { here.reconnected = true })
  try {
    const was = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { n: number; at: number; build: string } | null
    // This file's address changes when a new version of it is on the server.
    const build = import.meta.url
    if (was) Object.assign(here, { visits: was.n + 1, away: (Date.now() - was.at) / 864e5, updated: was.build !== build })
    localStorage.setItem(KEY, JSON.stringify({ n: here.visits, at: Date.now(), build }))
  } catch { /* private window: this counts as a first visit */ }
}

export async function loadFacts(): Promise<Facts | null> {
  const [account, seen] = await Promise.all([
    vavoFacts({ data: { tz: Intl.DateTimeFormat().resolvedOptions().timeZone } }).catch(() => null),
    loadSeen(),
  ])
  return account && { ...account, ...here, seen }
}
