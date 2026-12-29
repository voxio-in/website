// How many messages from the website this browser has not seen yet, for the VoxioAgents team. The dashboard asks
// once a minute while it is on the screen; opening Messages sets it back to nothing.

import { useSyncExternalStore } from 'react'

import { countNew, type NewMessages } from '#/server/messages'

const SEEN = 'vx-messages-seen'
const EVERY_MS = 60_000
const NONE: NewMessages = { count: 0, stuck: 0 }

let now = NONE
let asked = 0
const listeners = new Set<() => void>()
const put = (v: NewMessages) => { if (v.count === now.count && v.stuck === now.stuck) return; now = v; for (const f of listeners) f() }

/** When the newest message this browser has seen was sent. */
export const lastSeen = () => { try { return localStorage.getItem(SEEN) ?? '' } catch { return '' } }

export function markSeen(at: string) {
  // An answer that is still on its way is about before this.
  asked++
  try { if (at > lastSeen()) localStorage.setItem(SEEN, at) } catch { /* private window: they are new again next time */ }
  put(NONE)
}

async function look() {
  if (document.hidden) return
  const mine = ++asked
  try {
    const r = await countNew({ data: { since: lastSeen() } })
    if (mine === asked) put(r)
  } catch { /* the next look is in a minute */ }
}

/** Starts asking; returns how to stop. */
export function watchMessages() {
  void look()
  const every = setInterval(() => void look(), EVERY_MS)
  document.addEventListener('visibilitychange', look)
  return () => { clearInterval(every); document.removeEventListener('visibilitychange', look); asked++; put(NONE) }
}

export const useNewMessages = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f) }, () => now, () => NONE)
