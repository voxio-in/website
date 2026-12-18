// The scenes this person has seen. Marks are kept in the browser and sent in small batches;
// the server keeps only ids it knows.

import { getSeenScenes, markScenes } from '#/server/vavo'

let seen: Set<string> | null = null
let loading: Promise<Set<string>> | null = null
const queue = new Set<string>()
let timer: ReturnType<typeof setTimeout> | null = null
const listeners = new Set<() => void>()

export function loadSeen(): Promise<Set<string>> {
  if (seen) return Promise.resolve(seen)
  loading ??= getSeenScenes()
    .then((ids) => { seen = new Set([...ids, ...queue]); return seen })
    .catch(() => { loading = null; return new Set(queue) })
  return loading
}

/** Called once a scene has been on screen for about a second. */
export function markSeen(id: string) {
  if (seen?.has(id) || queue.has(id)) return
  queue.add(id)
  seen?.add(id)
  listeners.forEach((f) => f())
  timer ??= setTimeout(flush, 4000)
}

function flush() {
  timer = null
  const ids = [...queue]
  if (!ids.length) return
  void markScenes({ data: { ids } })
    .then((r) => { if (r.ok) ids.forEach((id) => queue.delete(id)) })
    .catch(() => {})
}

if (typeof window !== 'undefined') window.addEventListener('pagehide', flush)

export function onSeen(f: () => void): () => void {
  listeners.add(f)
  return () => { listeners.delete(f) }
}
