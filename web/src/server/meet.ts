// The links people send to a colleague after a talk (/meet/<code>). Anyone may make one, so each is good for a few
// talks and a few weeks, and one visitor can make only so many a day.

import { createHash } from 'node:crypto'
import { createServerFn } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'

import { GUEST_DAYS, isMeet, type Guest } from '#/lib/meet'
import { db, withDb } from '#/server/db'
import { createLink, GUEST } from '#/server/links.server'
import { guestOf, type Look } from '#/server/meet.server'

const MAX_PER_VISITOR_PER_DAY = 10

/** Who made it, without keeping their address on the link. */
function maker(): string {
  const h = getRequest().headers
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown'
  return `visitor:${createHash('sha256').update(ip).digest('hex').slice(0, 24)}`
}

export const createMeet = createServerFn({ method: 'POST' })
  .inputValidator((d: { who: string; house: boolean }) => d)
  .handler(async ({ data }): Promise<{ ok: true; code: string } | { ok: false; reason: string }> => {
    if (!isMeet(data.who)) return { ok: false, reason: 'We could not make the link. Try again in a moment.' }
    const id = maker()
    const made = await withDb(() => db.demoLink.count({ where: { createdById: id, createdAt: { gte: new Date(Date.now() - 86_400_000) } } }))
    if (made >= MAX_PER_VISITOR_PER_DAY) return { ok: false, reason: 'That is enough links for one day. Try again tomorrow.' }
    const look: Look = { who: data.who, house: data.house === true, talks: 0 }
    // `flowKey` stays empty: which flow they run on is decided when a talk starts (voice/avatarFlows).
    const link = await createLink({ id }, { site: GUEST, flowKey: '', look, ttlMinutes: GUEST_DAYS * 24 * 60 })
    return link.ok ? { ok: true, code: link.data.code } : link
  })

export const readMeet = createServerFn({ method: 'GET' })
  .inputValidator((d: { code: string }) => ({ code: String(d?.code ?? '') }))
  .handler(async ({ data }): Promise<Guest | null> => {
    const g = await guestOf(data.code)
    return g && { code: g.code, who: g.who, house: g.house }
  })
