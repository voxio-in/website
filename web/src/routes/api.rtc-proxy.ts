// /api/rtc-proxy — the 3D avatar's two setup requests, signed on the server.
//
// The avatars' flow keys never reach the browser. The SDK in lib/useRoom.ts sends
// its ICE-server and offer requests here (through its `env.fetch` hook) with a
// placeholder key; this drops that and adds the character's flow key
// (server/voice/avatarFlows.ts). Audio and video still flow browser <-> voice server.
//
// Only for a room session this server started: an avatar demo, under ten
// minutes old, not yet ended. Anything else is refused, so this is not an
// open relay for those keys.

import { createFileRoute } from '@tanstack/react-router'

import { demoById } from '#/lib/demos'
import { isWebnavFaceDemo } from '#/server/voice/webnavAvatar'
import { db, withDb } from '#/server/db'
import { avatarFlowKey, characterOf } from '#/server/voice/avatarFlows'
import { AVATAR_VOICEBOT } from '#/server/voice/servers'

const SESSION_TTL_MS = 10 * 60 * 1000

/** The flow key for this talk, or null when it may not start. */
async function keyFor(sessionId: string | null): Promise<string | null> {
  if (!sessionId) return null
  const row = await withDb(() =>
    db.roomSession.findUnique({ where: { id: sessionId }, select: { demo: true, createdAt: true, endedAt: true } }),
  )
  if (!row || row.endedAt) return null
  if (Date.now() - row.createdAt.getTime() > SESSION_TTL_MS) return null
  // A web-nav session started with a face (docs/WEB_NAV_AVATAR_PLAN.md)
  if (isWebnavFaceDemo(row.demo)) return avatarFlowKey(row.demo)
  try {
    return demoById(characterOf(row.demo) as Parameters<typeof demoById>[0]).video ? avatarFlowKey(row.demo) : null
  } catch {
    return null
  }
}

const refuse = (status: number, message: string) => Response.json({ detail: message }, { status })

async function forward(path: string, init: RequestInit): Promise<Response> {
  const res = await fetch(`https://${AVATAR_VOICEBOT}${path}`, { ...init, signal: AbortSignal.timeout(15_000) })
  return new Response(await res.text(), {
    status: res.status,
    headers: { 'content-type': res.headers.get('content-type') ?? 'application/json', 'cache-control': 'no-store' },
  })
}

export const Route = createFileRoute('/api/rtc-proxy')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url)
        if (url.searchParams.get('op') !== 'ice') return refuse(404, 'Unknown request.')
        const key = await keyFor(url.searchParams.get('session'))
        if (key === null) return refuse(401, 'No live avatar session.')
        if (!key) return refuse(503, 'The avatar is not connected.')
        return forward('/rtc/ice-servers', { headers: { flow_api_key: key } })
      },
      POST: async ({ request }) => {
        const url = new URL(request.url)
        if (url.searchParams.get('op') !== 'offer') return refuse(404, 'Unknown request.')
        const sessionId = url.searchParams.get('session')
        const key = await keyFor(sessionId)
        if (key === null) return refuse(401, 'No live avatar session.')
        if (!key) return refuse(503, 'The avatar is not connected.')

        let body: Record<string, unknown>
        try {
          body = (await request.json()) as Record<string, unknown>
        } catch {
          return refuse(400, 'Bad offer.')
        }
        // The offer is for the session the gate just checked, whatever the browser says.
        body.session_id = sessionId

        return forward('/rtc/offer/audio', {
          method: 'POST',
          headers: { 'content-type': 'application/json', flow_api_key: key },
          body: JSON.stringify(body),
        })
      },
    },
  },
})
