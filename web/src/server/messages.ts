// What people sent from the website's contact form (server/contact.ts), for the VoxioAgents team only.

import { createServerFn } from '@tanstack/react-start'

import type { Result } from '#/lib/dashboard/types'
import { isAbout, type About } from '#/lib/topics'
import { isAdmin } from '#/server/dashboard/store.server'
import { db, withDb } from '#/server/db'
import { currentUser } from '#/server/session.server'

export type Message = { id: string; at: string; name?: string; org?: string; email?: string; phone?: string; text: string; about?: About }
/** `stuck`: how many of them are about a password. */
export type NewMessages = { count: number; stuck: number }
export type Messages = { rows: Message[]; more: boolean; total: number }

const PAGE = 30

/** Newest first. `after` is the last one already shown. */
export const getMessages = createServerFn({ method: 'GET' })
  .inputValidator((d: { after?: string }) => ({ after: typeof d?.after === 'string' ? d.after : undefined }))
  .handler(async ({ data }): Promise<Result<Messages>> => {
    const me = await currentUser()
    if (!me || !isAdmin(me)) return { ok: false, reason: 'Only the VoxioAgents team can read these.' }
    const [found, total] = await withDb(() => Promise.all([
      db.contactSubmission.findMany({
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: PAGE + 1,
        ...(data.after ? { cursor: { id: data.after }, skip: 1 } : {}),
        select: { id: true, createdAt: true, name: true, org: true, email: true, message: true, surface: true },
      }),
      db.contactSubmission.count(),
    ]))
    const rows = found.slice(0, PAGE).map((r): Message => {
      // Someone who left only a number: the form puts it on the message's first line.
      const phone = r.email ? undefined : r.message?.match(/^Phone: (.+)/)?.[1]?.trim()
      return {
        id: r.id, at: r.createdAt.toISOString(), org: r.org ?? undefined, email: r.email || undefined, phone, about: isAbout(r.surface) ? r.surface : undefined,
        name: r.name && r.name !== r.email && r.name !== phone ? r.name : undefined,
        text: (phone ? r.message!.replace(/^Phone: .+\n*/, '') : r.message ?? '').trim(),
      }
    })
    return { ok: true, data: { rows, more: found.length > PAGE, total } }
  })

/** How many came after `since`. Nobody outside the team is told anything, not even that there are messages. */
export const countNew = createServerFn({ method: 'GET' })
  .inputValidator((d: { since?: string }) => ({ since: typeof d?.since === 'string' ? new Date(d.since) : null }))
  .handler(async ({ data }): Promise<NewMessages> => {
    const me = await currentUser()
    if (!me || !isAdmin(me)) return { count: 0, stuck: 0 }
    const where = data.since && !Number.isNaN(data.since.getTime()) ? { createdAt: { gt: data.since } } : {}
    const [count, stuck] = await withDb(() => Promise.all([
      db.contactSubmission.count({ where }),
      db.contactSubmission.count({ where: { ...where, surface: 'password' } }),
    ]))
    return { count, stuck }
  })
