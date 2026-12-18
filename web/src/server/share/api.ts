// Sharing: an admin or a reseller makes a link that ends by itself. Anyone with it can talk to an
// agent in the browser (/talk/<code>) or read one conversation (/session/<code>). Links follow
// server/links.server.ts.

import { createServerFn } from '@tanstack/react-start'
import type { ParticipantsGraph } from 'voxioagent/client'

import { showsData } from '#/lib/dashboard/client'
import { faceIdsOf } from '#/lib/dashboard/faces'
import { canTalk } from '#/lib/dashboard/testCall'
import { tileOf } from '#/lib/dashboard/tiles'
import type { AgentFace, Session } from '#/lib/dashboard/types'
import { facesOf } from '#/server/dashboard/faces.server'
import { hasLabs, loadFlow } from '#/server/dashboard/store.server'
import { getSession } from '#/server/sessions.server'
import { AGENT, SESSION, createLink, endLink, liveLinks, type Link } from '#/server/links.server'
import { siteOrigin } from '#/server/origin.server'
import { currentUser } from '#/server/session.server'
import { graphOf, originOf, partsOf, sharedAgent, sharedSession, type Parts } from './share.server'

type Res<T> = { ok: true; data: T } | { ok: false; reason: string }
export type { Parts }
export type ShareLink = { code: string; url: string; expiresAt: string }
/** What the public page gets. No keys, and nothing about how the agent is built. */
export type SharedAgent = { name: string; face?: AgentFace; tile: string; expiresAt: string; origin: string; participants?: string; camera: boolean; showData: boolean }

const NOT_ALLOWED = 'Only admins and resellers can share.'
const view = (l: Link): ShareLink => ({ code: l.code, url: `${siteOrigin()}/${l.site === SESSION ? 'session' : 'talk'}/${l.code}`, expiresAt: l.expiresAt.toISOString() })

async function sharer() {
  const me = await currentUser()
  return me && hasLabs(me) ? me : null
}

export const listAgentLinks = createServerFn({ method: 'GET' })
  .inputValidator((d: { key: string }) => d)
  .handler(async ({ data }): Promise<Res<ShareLink[]>> => {
    const me = await sharer()
    if (!me) return { ok: false, reason: NOT_ALLOWED }
    if (!(await loadFlow(me, data.key))) return { ok: false, reason: 'Agent not found.' }
    return { ok: true, data: (await liveLinks(me, { site: AGENT, flowKey: data.key })).map(view) }
  })

export const createAgentLink = createServerFn({ method: 'POST' })
  .inputValidator((d: { key: string; ttlMinutes: number }) => d)
  .handler(async ({ data }): Promise<Res<ShareLink>> => {
    const me = await sharer()
    if (!me) return { ok: false, reason: NOT_ALLOWED }
    const found = await loadFlow(me, data.key)
    if (!found) return { ok: false, reason: 'Agent not found.' }
    if (!canTalk(found.doc)) return { ok: false, reason: 'This agent can’t talk yet. Set up its voice and what it says first.' }
    const made = await createLink(me, { site: AGENT, flowKey: data.key, ttlMinutes: data.ttlMinutes })
    return made.ok ? { ok: true, data: view(made.data) } : made
  })

export const endShareLink = createServerFn({ method: 'POST' })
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

/** The person, if they may share this conversation. */
async function mayShare(key: string, id: string) {
  const me = await sharer()
  if (!me) return { ok: false as const, reason: NOT_ALLOWED }
  const found = await loadFlow(me, key)
  if (!found || !(await getSession(found.access.flowId, id))) return { ok: false as const, reason: 'Conversation not found.' }
  return { ok: true as const, me }
}

export const listSessionLinks = createServerFn({ method: 'GET' })
  .inputValidator((d: { key: string; id: string }) => d)
  .handler(async ({ data }): Promise<Res<ShareLink[]>> => {
    const may = await mayShare(data.key, data.id)
    if (!may.ok) return may
    return { ok: true, data: (await liveLinks(may.me, { site: SESSION, flowKey: data.key, look: { path: ['session'], equals: data.id } })).map(view) }
  })

export const createSessionLink = createServerFn({ method: 'POST' })
  .inputValidator((d: { key: string; id: string; parts: Parts; ttlMinutes: number }) => d)
  .handler(async ({ data }): Promise<Res<ShareLink>> => {
    const parts = partsOf(data.parts)
    if (!Object.values(parts).some(Boolean)) return { ok: false, reason: 'Choose at least one thing to show.' }
    const may = await mayShare(data.key, data.id)
    if (!may.ok) return may
    const made = await createLink(may.me, { site: SESSION, flowKey: data.key, look: { session: data.id, parts }, ttlMinutes: data.ttlMinutes })
    return made.ok ? { ok: true, data: view(made.data) } : made
  })

/** What the public page of a shared conversation gets. The session travels as text: its fields are free-form. */
export type SharedSession = { name: string; face?: AgentFace; tile: string; expiresAt: string; parts: Parts; session: string }

/** Public: the conversation a link shows, or null when the link has ended. */
export const openSharedSession = createServerFn({ method: 'GET' })
  .inputValidator((d: { code: string }) => d)
  .handler(async ({ data }): Promise<SharedSession | null> => {
    const s = await sharedSession(data.code)
    if (!s) return null
    const face = (await facesOf([s.flow])).get(faceIdsOf(s.flow.faces)[0] ?? '')
    return { name: s.flow.flow_name, face, tile: tileOf(s.flow.key), expiresAt: s.link.expiresAt.toISOString(), parts: s.parts, session: JSON.stringify(s.session satisfies Session) }
  })
