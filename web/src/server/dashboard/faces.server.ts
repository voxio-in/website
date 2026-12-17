import { faceIdsOf } from '#/lib/dashboard/faces'
import type { AgentFace } from '#/lib/dashboard/types'
import { db, withDb } from '#/server/db'
import { playableUrl } from '#/server/r2.server'

/** Each flow's face, by face id: the first look's preview, signed. */
export async function facesOf(rows: { faces: unknown }[]) {
  const ids = [...new Set(rows.map((f) => faceIdsOf(f.faces)[0]).filter((x): x is string => !!x))]
  if (!ids.length) return new Map<string, AgentFace>()
  const found = await withDb(() => db.face.findMany({ where: { uuid: { in: ids } }, select: { uuid: true, media: true } }))
  return new Map(found.flatMap((f) => {
    const media = f.media as { preview?: string; preview_type?: 'image' | 'video' } | null
    const src = playableUrl(media?.preview)
    return src ? [[f.uuid, { src, type: media?.preview_type } satisfies AgentFace] as const] : []
  }))
}
