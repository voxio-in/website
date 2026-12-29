// Which scene plays next. Each place has its own pool; stories come from the shared story
// groups and only once a wait has gone on long enough. Rarer tiers fall back to commoner ones.

import { SCENES, type Group, type Scene, type Tier } from './catalog'

import type { Place } from './place'

export type { Place }

const POOLS: Record<Place, Group[]> = {
  page: ['page'],
  write: ['page', 'write', 'save'],
  read: ['page', 'read'],
  call: ['call'],
  test: ['test'],
  voice: ['page', 'voice'],
  numbers: ['page', 'numbers'],
  find: ['page', 'find'],
  empty: ['empty'],
  button: ['button'],
  face: ['habit'],
}
const STORIES: Group[] = ['uncommon', 'rare', 'epic', 'legendary']
const PLAYED = new Set<Group>([...Object.values(POOLS).flat(), ...STORIES])

/** Habits that need no props, for the small logo. */
const PROPS_HABITS = new Set(['watch-check', 'follow-the-fly', 'sneeze', 'cup-of-his-eye'])
/** Live call scenes follow the real call; chance never picks them. */
const LIVE = new Set(['listening', 'their-turn', 'my-turn', 'interrupted', 'picked-up', 'sound-level'])
/** They would say something untrue about a page that is only loading. */
const MISLEADS = new Set(['nothing-here', 'quiet-goodbye'])

/** Whether ordinary chance can pick it somewhere. */
const ordinary = (s: Scene) => s.tier !== 'M' && PLAYED.has(s.group) && !LIVE.has(s.id) && !MISLEADS.has(s.id) && !PROPS_HABITS.has(s.id)
/** The ones "All of them" waits for. */
export const isEveryday = (s: Scene) => (s.tier === 'F' || s.tier === 'C') && ordinary(s)

/** Everything ordinary chance never picks. Wherever he plays full size, one in a million goes to these. */
export const HIDDEN: Scene[] = SCENES.filter((s) => !ordinary(s))
export const HIDDEN_ODDS = 1 / 1_000_000
export const drawsHidden = () => Math.random() < HIDDEN_ODDS

/** One of the hidden scenes that is true for this person now. Nothing about a live call where a real one may be on. */
export const pickHidden = (place: Place, ok: (id: string) => boolean) =>
  any(HIDDEN.filter((s) => ok(s.id) && !((place === 'call' || place === 'test') && LIVE.has(s.id))))

/** A click on him: one this person hasn't seen, while there is any. The long ones are only in the list of scenes. */
export function pickClicked(ok: (id: string) => boolean, seen: Set<string>, last?: string) {
  const all = SCENES.filter((s) => s.group !== 'idle' && s.id !== last && ok(s.id))
  return any(all.filter((s) => !seen.has(s.id))) ?? any(all)
}

const ODDS: [Tier, number][] = [['L', 1 / 1000], ['E', 1 / 200], ['R', 1 / 50], ['U', 1 / 15], ['C', 1 / 5]]
const DOWN: Tier[] = ['L', 'E', 'R', 'U', 'C', 'F', 'T']

/**
 * The next scene for a place. `waited` is how long this wait has run, in seconds:
 * stories need 2 s, epic and legendary 5 s.
 */
export function pickScene(place: Place, waited: number, last?: string): Scene | null {
  const long = waited >= 5
  const story = waited >= 2
  const groups = new Set<Group>(POOLS[place])
  if (story && place !== 'button' && place !== 'face' && place !== 'empty') for (const g of STORIES) groups.add(g)
  const fits = (s: Scene) => groups.has(s.group) && s.id !== last && !LIVE.has(s.id) && !MISLEADS.has(s.id) && !(place === 'face' && PROPS_HABITS.has(s.id))

  const r = Math.random()
  let tier: Tier = 'F'
  for (const [t, p] of ODDS) if (r < p) { tier = t; break }
  if (!story && tier !== 'C') tier = r < 1 / 5 ? 'C' : 'F'
  if (!long && (tier === 'L' || tier === 'E')) tier = 'R'
  for (const t of DOWN.slice(DOWN.indexOf(tier))) {
    const s = any(SCENES.filter((x) => x.tier === t && fits(x)))
    if (s) return s
  }
  return any(SCENES.filter(fits))
}

const any = <T,>(xs: T[]): T | null => (xs.length ? xs[Math.floor(Math.random() * xs.length)]! : null)

