// Sharing an agent: an admin or a reseller makes a link that ends by itself, and anyone with it
// can talk to that agent in the browser (/talk/<code>). Links follow server/links.server.ts.

import { createServerFn } from '@tanstack/react-start'
import type { ParticipantsGraph } from 'voxioagent/client'

import { showsData } from '#/lib/dashboard/client'
import { faceIdsOf } from '#/lib/dashboard/faces'
import { canTalk } from '#/lib/dashboard/testCall'
import { tileOf } from '#/lib/dashboard/tiles'
import type { AgentFace } from '#/lib/dashboard/types'
import { facesOf } from '#/server/dashboard/faces.server'
import { hasLabs, loadFlow } from '#/server/dashboard/store.server'
import { AGENT, createLink, endLink, liveLinks, type Link } from '#/server/links.server'
import { siteOrigin } from '#/server/origin.server'
import { currentUser } from '#/server/session.server'
import { graphOf, originOf, sharedAgent } from './share.server'

type Res<T> = { ok: true; data: T } | { ok: false; reason: string }
export type AgentLink = { code: string; url: string; expiresAt: string }
/** What the public page gets. No keys, and nothing about how the agent is built. */
export type SharedAgent = { name: string; face?: AgentFace; tile: string; expiresAt: string; origin: string; participants?: string; camera: boolean; showData: boolean }

const NOT_ALLOWED = 'Only admins and resellers can share an agent.'
const view = (l: Link): AgentLink => ({ code: l.code, url: `${siteOrigin()}/talk/${l.code}`, expiresAt: l.expiresAt.toISOString() })

async function sharer() {
  const me = await currentUser()
  return me && (await hasLabs(me)) ? me : null
}

export const listAgentLinks = createServerFn({ method: 'GET' })
  .inputValidator((d: { key: string }) => d)
  .handler(async ({ data }): Promise<Res<AgentLink[]>> => {
    const me = await sharer()
    if (!me) return { ok: false, reason: NOT_ALLOWED }
    if (!(await loadFlow(me, data.key))) return { ok: false, reason: 'Agent not found.' }
    return { ok: true, data: (await liveLinks(me, { site: AGENT, flowKey: data.key })).map(view) }
  })

export const createAgentLink = createServerFn({ method: 'POST' })
  .inputValidator((d: { key: string; ttlMinutes: number }) => d)
  .handler(async ({ data }): Promise<Res<AgentLink>> => {
    const me = await sharer()
    if (!me) return { ok: false, reason: NOT_ALLOWED }
    const found = await loadFlow(me, data.key)
    if (!found) return { ok: false, reason: 'Agent not found.' }
    if (!canTalk(found.doc)) return { ok: false, reason: 'This agent can’t talk yet. Set up its voice and what it says first.' }
    const made = await createLink(me, { site: AGENT, flowKey: data.key, ttlMinutes: data.ttlMinutes })
    return made.ok ? { ok: true, data: view(made.data) } : made
  })

export const endAgentLink = createServerFn({ method: 'POST' })
  .inputValidator((d: { code: string }) => d)
  .handler(async ({ data }): Promise<Res<null>> => {
    const me = await sharer()
    if (!me) return { ok: false, reason: NOT_ALLOWED }
    return (await endLink(me, data.code)) ? { ok: true, data: null } : { ok: false, reason: 'No such link.' }
  })

/** Public: the agent a link opens, or null when the link has ended. */
export const openSharedAgent = createServerFn({ method: 'GET' })
  .inputValidator((d: { code: string }) => d)
  .handler(async ({ data }): Promise<SharedAgent | null> => {
    const s = await sharedAgent(data.code)
    if (!s) return null
    const face = (await facesOf([s.flow])).get(faceIdsOf(s.flow.faces)[0] ?? '')
    const graph: ParticipantsGraph | undefined = graphOf(s.flow)
    return {
      name: s.flow.flow_name, face, tile: tileOf(s.flow.key), expiresAt: s.link.expiresAt.toISOString(), origin: originOf(s.flow),
      participants: graph && JSON.stringify(graph),
      camera: !!(s.flow.running_vision_id || s.flow.vision_id), showData: showsData(s.flow),
    }
  })
