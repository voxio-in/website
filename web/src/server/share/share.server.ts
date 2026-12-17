// The server half of a shared agent: which agent a code opens, and its calls.

import { facesOn } from '#/lib/dashboard/participants'
import { canTalk, importedCustoms } from '#/lib/dashboard/testCall'
import type { FlowDoc } from '#/lib/dashboard/types'
import { hasLabs, loadFlow } from '#/server/dashboard/store.server'
import { db, withDb } from '#/server/db'
import { AGENT, liveLink, relayVoice, type Link } from '#/server/links.server'
import { AVATAR_VOICEBOT, voiceOrigin } from '#/server/voice/servers'
import type { ParticipantsGraph } from 'voxioagent/client'

export type Shared = { link: Link; flow: FlowDoc; imported: boolean; userKey: string }

export const graphOf = (flow: FlowDoc) => (flow.participants as ParticipantsGraph | null | undefined) ?? undefined
/** A face runs on the GPU voice server. */
export const originOf = (flow: FlowDoc) => (facesOn(graphOf(flow)) ? `https://${AVATAR_VOICEBOT}` : voiceOrigin())

/**
 * The agent behind a code, or null when the link has ended. It also ends when its maker may no
 * longer share this agent, or the agent was deleted or can't talk any more.
 */
export async function sharedAgent(code: string): Promise<Shared | null> {
  const link = await liveLink(code, AGENT)
  if (!link) return null
  const maker = await withDb(() => db.user.findUnique({ where: { id: link.createdById }, select: { id: true, email: true, name: true, apiKey: true } }))
  if (!maker) return null
  const [allowed, found] = await Promise.all([hasLabs(maker), loadFlow(maker, link.flowKey)])
  if (!allowed || !found || !canTalk(found.doc)) return null
  return { link, flow: found.doc, imported: found.access.imported, userKey: maker.apiKey }
}

/** A call's setup request from the public page. The agent is the saved one, whatever the browser sends. */
export async function relayShared(request: Request, code: string, path: string): Promise<Response> {
  const shared = await sharedAgent(code)
  if (!shared) return Response.json({ detail: 'This link has ended.' }, { status: 410, headers: { 'cache-control': 'no-store' } })
  const { flow, imported, userKey } = shared
  return relayVoice(request, path, {
    origin: originOf(flow), flowKey: flow.key, userKey,
    offer: (b) => ({
      sdp: b.sdp, type: b.type,
      ...(typeof b.session_id === 'string' ? { session_id: b.session_id } : {}),
      ...(b.resume === true ? { resume: true, resume_token: b.resume_token } : {}),
      ...(graphOf(flow) ? { participants: graphOf(flow) } : {}),
      customs: imported ? importedCustoms(flow) : {},
      recording: true,
    }),
  })
}
