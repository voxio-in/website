// Which VAvo scenes each person has seen. Settings shows those; the rest stay "?".

import { createServerFn } from '@tanstack/react-start'

import { BY_ID } from '#/lib/vavo/catalog'
import { db, withDb } from '#/server/db'
import { currentUser } from '#/server/session.server'

/** What the account has reached, for the scenes that celebrate it. `since`: when it was made. */
export type AccountFacts = {
  agents: number; conversations: number; minutes: number; callers: number; today: number; bestBefore: number
  documents: number; numbers: number; shared: number; viewers: number; visitors: number; since: number
}

/** Read only when a scene needs it. An admin's own agents count, not everyone's. */
export const vavoFacts = createServerFn({ method: 'GET' })
  .inputValidator((d: { tz: string }) => ({ tz: /^[\w+\-/]{1,64}$/.test(d?.tz ?? '') ? d.tz : 'UTC' }))
  .handler(async ({ data }): Promise<AccountFacts | null> => {
    const me = await currentUser()
    if (!me) return null
    const userId = me.id
    return withDb(async () => {
      const [user, agents, documents, numbers, shared, viewers, visitors, [s]] = await Promise.all([
        db.user.findUniqueOrThrow({ where: { id: userId }, select: { createdAt: true } }),
        db.flow.count({ where: { userId } }),
        db.knowledgeDocument.count({ where: { kb: { userId } } }),
        db.ownedNumber.count({ where: { assignedUserId: userId } }),
        db.dashboard.count({ where: { userId, access: { not: 'private' } } }),
        db.dashboardViewer.count({ where: { dashboard: { userId } } }),
        db.dashboardViewer.count({ where: { dashboard: { userId }, lastLoginAt: { not: null } } }),
        db.$queryRaw<{ n: number; minutes: number; callers: number; today: number; best: number }[]>`
          WITH mine AS (
            SELECT s.type, s."from", s."totalConnectedTime" AS secs, date(s."startTime" AT TIME ZONE 'UTC' AT TIME ZONE ${data.tz}) AS day
            FROM sessions s JOIN flows f ON f.id = s.flow_id WHERE f.user_id = ${userId}),
          days AS (SELECT day, count(*) AS n FROM mine GROUP BY day),
          t AS (SELECT date(now() AT TIME ZONE ${data.tz}) AS day)
          SELECT (SELECT count(*) FROM mine)::int AS n,
            (SELECT coalesce(sum(secs), 0) / 60 FROM mine)::float AS minutes,
            (SELECT count(*) FROM mine WHERE type = 'phone' AND coalesce("from", '') <> ''
              AND "from" NOT IN (SELECT phone_number FROM owned_numbers WHERE assigned_user_id = ${userId}))::int AS callers,
            coalesce((SELECT n FROM days WHERE day = (SELECT day FROM t)), 0)::int AS today,
            coalesce((SELECT max(n) FROM days WHERE day < (SELECT day FROM t)), 0)::int AS best`,
      ])
      return { agents, conversations: s!.n, minutes: s!.minutes, callers: s!.callers, today: s!.today, bestBefore: s!.best, documents, numbers, shared, viewers, visitors, since: user.createdAt.getTime() }
    })
  })

export const getSeenScenes = createServerFn({ method: 'GET' }).handler(async (): Promise<string[]> => {
  const me = await currentUser()
  if (!me) return []
  const rows = await withDb(() => db.vavoScene.findMany({ where: { userId: me.id }, select: { sceneId: true } }))
  return rows.map((r) => r.sceneId)
})

/** Records scenes as seen. Unknown ids are dropped, so the table only ever holds real scenes. */
export const markScenes = createServerFn({ method: 'POST' })
  .inputValidator((d: { ids: string[] }) => ({ ids: (Array.isArray(d?.ids) ? d.ids : []).filter((id) => typeof id === 'string' && BY_ID.has(id)).slice(0, 40) }))
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const me = await currentUser()
    if (!me || !data.ids.length) return { ok: false }
    await withDb(() => db.vavoScene.createMany({ data: data.ids.map((sceneId) => ({ userId: me.id, sceneId })), skipDuplicates: true }))
    return { ok: true }
  })
