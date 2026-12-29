// Where a scene plays, without the catalogue, so a page can name its place for free.

export type Place = 'page' | 'write' | 'read' | 'call' | 'test' | 'voice' | 'numbers' | 'find' | 'empty' | 'button' | 'face'

/** The pool for a dashboard address: what the person is waiting for there. */
export function placeOf(path: string): Place {
  if (/\/(test)(\/|$)/.test(path)) return 'test'
  if (/\/(knowledge)(\/|$)/.test(path)) return 'read'
  if (/\/(numbers)(\/|$)/.test(path)) return 'call'
  if (/\/(developers|integrations|webhook)(\/|$)/.test(path)) return 'find'
  if (/\/(voices|avatars|voice|avatar)(\/|$)/.test(path)) return 'voice'
  if (/\/(conversations|dashboards)(\/|$)/.test(path) || /^\/dashboard\/?$/.test(path)) return 'numbers'
  if (/\/flows\/[^/]+/.test(path) || /\/(assistant|workflow|behaviour)(\/|$)/.test(path)) return 'write'
  return 'page'
}
