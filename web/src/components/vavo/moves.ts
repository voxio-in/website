// What many stories share: going to the desk, filing the result away, being pleased, night falling.

import { C } from './props'
import type { Item, Kit } from './engine'
import type { PropName } from './props'

/** He steps aside and the work appears beside him. */
export async function desk(k: Kit, what: PropName = 'page', more: Partial<Item> = {}, x = 168, y = 92): Promise<Item> {
  const [, it] = await k.all(k.walk(78, 130), k.wait(120).then(() => k.pop(what, x, y, { s: 1.5, ...more })))
  k.watch(it as Item)
  return it as Item
}
/** The finished thing leaves to the right. */
export async function file(k: Kit, it: Item) { await k.nod(1); await k.arc(it, 280, 60, 26, 420, 20); k.drop(it) }
export async function glad(k: Kit, hops = 1) { k.watch(null); k.face('happy'); for (let i = 0; i < hops; i++) await k.hop(13); await k.wait(320); k.face('eyes') }
/** A backdrop behind everything. Night unless a colour is given. */
export async function sky(k: Kit, c: string = C.NIGHT, ms = 500): Promise<Item> { const s = k.put('sky', 120, 75, { c, z: -20 }); await k.fade(s, 1, ms); return s }
export function stars(k: Kit, n = 18, low = 80): Item[] { return Array.from({ length: n }, () => k.put('star', k.rnd(6, 234), k.rnd(6, low), { w: k.rnd(1.6, 4), z: -19 })) }
/** Steps in a row, each a moment after the one before. */
export const each = <T>(k: Kit, list: T[], gap: number, go: (one: T, i: number) => Promise<unknown>) => k.all(...list.map((one, i) => k.wait(i * gap + 1).then(() => go(one, i))))
