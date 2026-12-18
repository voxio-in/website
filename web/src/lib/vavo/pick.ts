// Which scene plays next. Each place has its own pool; stories come from the shared story
// groups and only once a wait has gone on long enough. Rarer tiers fall back to commoner ones.

import { SCENES, type Group, type Scene, type Tier } from './catalog'

import type { Place } from './place'

export type { Place }

const POOLS: Record<Place, Group[]> = {
  page: ['page'],
  write: ['page', 'write'],
  read: ['page', 'read'],
  call: ['call'],
  test: ['test'],
  voice: ['page', 'voice'],
  save: ['save'],
  numbers: ['page', 'numbers'],
  find: ['page', 'find'],
  empty: ['empty'],
  button: ['button'],
  face: ['habit'],
  home: ['numbers', 'habit'],
  idle: ['idle'],
}
const STORIES: Group[] = ['uncommon', 'rare', 'epic', 'legendary']

/** Habits that need no props, for the small logo. */
const PROPS_HABITS = new Set(['watch-check', 'follow-the-fly', 'sneeze', 'cup-of-his-eye'])
/** Live call scenes follow the real call; chance never picks them. */
const LIVE = new Set(['listening', 'their-turn', 'my-turn', 'interrupted', 'picked-up', 'sound-level'])

const ODDS: [Tier, number][] = [['L', 1 / 1000], ['E', 1 / 200], ['R', 1 / 50], ['U', 1 / 15], ['C', 1 / 5]]
const DOWN: Tier[] = ['L', 'E', 'R', 'U', 'C', 'F', 'T']

/**
 * The next scene for a place. `waited` is how long this wait has run, in seconds:
 * stories need 2 s, epic and legendary 5 s (the Home card counts as long).
 */
export function pickScene(place: Place, waited: number, last?: string): Scene | null {
  if (place === 'idle') {
    const lx = Math.random() < 1 / 20
    return any(SCENES.filter((s) => s.group === 'idle' && s.tier === (lx ? 'LX' : 'LO') && s.id !== last))
  }
  const long = place === 'home' || waited >= 5
  const story = place === 'home' || waited >= 2
  const groups = new Set<Group>(POOLS[place])
  if (story && place !== 'button' && place !== 'face' && place !== 'empty' && place !== 'save') for (const g of STORIES) groups.add(g)
  const fits = (s: Scene) => groups.has(s.group) && s.id !== last && !LIVE.has(s.id) && !(place === 'face' && PROPS_HABITS.has(s.id))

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

