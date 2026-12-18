// Which VAvo scenes each person has seen. Settings shows those; the rest stay "?".

import { createServerFn } from '@tanstack/react-start'

import { BY_ID } from '#/lib/vavo/catalog'
import { db, withDb } from '#/server/db'
import { currentUser } from '#/server/session.server'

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
