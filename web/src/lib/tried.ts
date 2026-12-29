// What a visitor did on this visit, so the contact form can start with it: what they tried or worked out, and the
// product they looked at last. Kept in this browser tab only, and sent only if they press Send.

import { TOPICS, type Topic } from '#/lib/topics'

const TRIED = 'voxio-tried'
const LOOKED = 'voxio-looked-at'

// Private windows can refuse storage: the form just starts empty.
const read = (key: string) => { try { return sessionStorage.getItem(key) } catch { return null } }
const write = (key: string, value: string) => { try { sessionStorage.setItem(key, value) } catch { /* see above */ } }

export function noteTried(line: string) {
  write(TRIED, JSON.stringify([...readTried().filter((x) => x !== line), line].slice(-4)))
}

export function readTried(): string[] {
  try {
    const v = JSON.parse(read(TRIED) ?? '[]')
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

/** Called for every public page; only a product's own page counts. */
export function noteLookedAt(path: string) {
  const topic = TOPICS.find((t) => t.from && (path === t.from || path.startsWith(`${t.from}/`)))
  if (topic) write(LOOKED, topic.id)
}

export const readLookedAt = (): Topic | null => TOPICS.find((t) => t.id === read(LOOKED))?.id ?? null
