// What a link to /meet holds, and how many talks are left on it. Made in server/meet.ts, used when a talk starts (server/room.ts).

import { GUEST_TALKS, isMeet, type Guest } from '#/lib/meet'
import { db, withDb } from '#/server/db'
import { GUEST, liveLink } from '#/server/links.server'

export type Look = { who: string; house: boolean; talks: number }

export async function guestOf(code: string): Promise<(Guest & { talks: number }) | null> {
  const look = (await liveLink(code, GUEST))?.look as Look | null | undefined
  if (!look || !isMeet(look.who)) return null
  return { code, who: look.who, house: look.house === true, talks: Number(look.talks) || 0 }
}

/** Uses up one of the link's talks. False when none are left. */
export async function takeGuestTalk(g: Guest & { talks: number }): Promise<boolean> {
  if (g.talks >= GUEST_TALKS) return false
  const { code, talks, ...who } = g
  // Only if nobody took a talk in the meantime.
  const done = await withDb(() => db.demoLink.updateMany({ where: { code, look: { path: ['talks'], equals: talks } }, data: { look: { ...who, talks: talks + 1 } } }))
  return done.count === 1
}
