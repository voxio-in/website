// The dashboard's main menu, left to right. The menu is drawn from it (Shell.tsx), and it decides
// which way the page slides when you go from one place to another (slide.ts).

export type Place = { to: string; label: string; /** Pages that belong to this item besides its own. */ also?: string[] }

/** What agents are made from. Numbers is for the VoxioAgents team only; the server checks too. */
export const LIBRARY: Place[] = [
  { to: '/dashboard/voices', label: 'Voices' },
  { to: '/dashboard/avatars', label: 'Faces' },
  { to: '/dashboard/knowledge', label: 'Knowledge' },
  { to: '/dashboard/numbers', label: 'Numbers' },
]

export const MAIN = [
  { to: '/dashboard', label: 'Home' },
  { to: '/dashboard/flows', label: 'Agents' },
  { to: '/dashboard/conversations', label: 'Conversations' },
  { to: '/dashboard/voices', label: 'Library', also: LIBRARY.slice(1).map((n) => n.to) },
  { to: '/dashboard/developers', label: 'Developers' },
] as const satisfies Place[]

export const within = (path: string, to: string) => (to === '/dashboard' ? path === to : path === to || path.startsWith(`${to}/`))
export const isOn = (path: string, n: Place) => [n.to, ...(n.also ?? [])].some((to) => within(path, to))
export const trim = (path: string) => path.replace(/\/+$/, '') || '/'

/** Where a page is: its place in the menu, then in the Library's row, then how deep. What sits behind the name is at the far right. */
function spot(path: string) {
  const main = MAIN.findIndex((n) => isOn(path, n))
  return [main < 0 ? MAIN.length : main, LIBRARY.findIndex((n) => within(path, n.to)), path.split('/').length]
}
const agentOf = (path: string) => path.match(/^\/dashboard\/flows\/([^/]+)/)?.[1]

/** Which way the page moves. Null when it shouldn't: outside the dashboard, or inside one agent, whose own menu stays put. */
export function slide(fromPath: string, toPath: string): 'next' | 'back' | null {
  const from = trim(fromPath), to = trim(toPath)
  if (from === to || !/^\/dashboard(\/|$)/.test(from) || !/^\/dashboard(\/|$)/.test(to)) return null
  if (agentOf(from) && agentOf(from) === agentOf(to)) return null
  const a = spot(from), b = spot(to)
  const i = a.findIndex((v, k) => v !== b[k])
  return i < 0 ? null : b[i]! > a[i]! ? 'next' : 'back'
}
