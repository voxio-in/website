// Loads one group of scenes when it is first needed, so pages carry only the engine.

import type { Script } from './engine'
import type { Group } from '#/lib/vavo/catalog'

type Book = Record<string, Script>

const LOADERS: Record<Group, () => Promise<Book>> = {
  habit: () => import('./scenes/habit').then((m) => m.HABIT),
  button: () => import('./scenes/button').then((m) => m.BUTTON),
  page: () => import('./scenes/page').then((m) => m.PAGE),
  write: () => import('./scenes/write').then((m) => m.WRITE),
  read: () => import('./scenes/read').then((m) => m.READ),
  call: () => import('./scenes/call').then((m) => m.CALL),
  test: () => import('./scenes/test').then((m) => m.TEST),
  voice: () => import('./scenes/voice').then((m) => m.VOICE),
  save: () => import('./scenes/save').then((m) => m.SAVE),
  numbers: () => import('./scenes/numbers').then((m) => m.NUMBERS),
  find: () => import('./scenes/find').then((m) => m.FIND),
  empty: () => import('./scenes/empty').then((m) => m.EMPTY),
  result: () => import('./scenes/result').then((m) => m.RESULT),
  moment: () => import('./scenes/moment').then((m) => m.MOMENT),
  uncommon: () => import('./scenes/uncommon').then((m) => m.UNCOMMON),
  rare: () => import('./scenes/rare').then((m) => m.RARE),
  epic: () => import('./scenes/epic').then((m) => m.EPIC),
  legendary: () => import('./scenes/legendary').then((m) => m.LEGENDARY),
  idle: () => import('./scenes/idle').then((m) => m.IDLE),
  secret: () => import('./scenes/secret').then((m) => m.SECRET),
}

const books = new Map<Group, Book>()
const pending = new Map<Group, Promise<Book>>()

export function loadGroup(g: Group): Promise<Book> {
  const have = books.get(g)
  if (have) return Promise.resolve(have)
  let p = pending.get(g)
  if (!p) {
    p = LOADERS[g]().then((b) => { books.set(g, b); pending.delete(g); return b })
    pending.set(g, p)
  }
  return p
}

/** The script, if its group is already loaded. */
export const loaded = (g: Group, id: string): Script | undefined => books.get(g)?.[id]
