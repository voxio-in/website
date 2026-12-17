// What a visitor tried or worked out on this visit, so the contact form can start with it.
// Kept in this browser tab only, and sent only if they press Send.

const KEY = 'voxio-tried'

export function noteTried(line: string) {
  try {
    const all = readTried().filter((x) => x !== line)
    sessionStorage.setItem(KEY, JSON.stringify([...all, line].slice(-4)))
  } catch { /* private windows can refuse storage: the form just starts empty */ }
}

export function readTried(): string[] {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) ?? '[]')
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}
