// Public links that end: one table (DemoLink), one set of rules. A link opens either a sample site
// (/d/<code>, `site` is its id), one agent to talk to (/talk/<code>, `site` is AGENT) or one saved
// conversation to read (/session/<code>, `site` is SESSION, `look` says which and what it shows), or one
// person from the site that a visitor sent to a colleague (/meet/<code>, `site` is GUEST; server/meet.ts).
// The code is the only thing a visitor holds. Calls go through relayVoice, which adds the keys here.

import { randomInt } from 'node:crypto'
import type { Prisma } from '@prisma/client'

import { db, withDb } from '#/server/db'
import { isAdmin } from '#/server/dashboard/store.server'
import type { AuthUser } from '#/server/session.server'

/** `site` of a link that opens an agent instead of a sample site. */
export const AGENT = 'agent'
/** `site` of a link that shows one saved conversation. */
export const SESSION = 'session'
/** `site` of a link that a visitor sent to a colleague. */
export const GUEST = 'guest'
const OWN: readonly string[] = [AGENT, SESSION, GUEST]
const kindOf = (l: { site: string }) => (OWN.includes(l.site) ? l.site : 'site')
export const MIN_TTL_MIN = 5
export const MAX_TTL_MIN = 30 * 24 * 60

export type Link = Prisma.DemoLinkGetPayload<object>

const CHARS = 'abcdefghijkmnpqrstuvwxyz23456789'
const newCode = () => Array.from({ length: 16 }, () => CHARS[randomInt(CHARS.length)]).join('')

/** The link, if it is of this kind and still live. */
export async function liveLink(code: string, kind: 'site' | typeof AGENT | typeof SESSION | typeof GUEST): Promise<Link | null> {
  if (!/^[a-z0-9]{4,16}$/i.test(code)) return null
  const row = await withDb(() => db.demoLink.findUnique({ where: { code } }))
  if (!row || row.revokedAt || row.expiresAt.getTime() <= Date.now()) return null
  return kindOf(row) === kind ? row : null
}

/** Live links, newest first. A reseller sees only the ones they made; an admin everyone's. */
export async function liveLinks(me: AuthUser, where: Prisma.DemoLinkWhereInput): Promise<Link[]> {
  const mine = isAdmin(me) ? {} : { createdById: me.id }
  return withDb(() => db.demoLink.findMany({ where: { ...where, ...mine, revokedAt: null, expiresAt: { gt: new Date() } }, orderBy: { createdAt: 'desc' }, take: 50 }))
}

export async function createLink(me: Pick<AuthUser, 'id'>, l: { site: string; flowKey: string; look?: Prisma.InputJsonValue; ttlMinutes: number }): Promise<{ ok: true; data: Link } | { ok: false; reason: string }> {
  const ttl = Math.round(Number(l.ttlMinutes))
  if (!(ttl >= MIN_TTL_MIN && ttl <= MAX_TTL_MIN)) return { ok: false, reason: 'The link can last from 5 minutes to 30 days.' }
  const data = { code: newCode(), site: l.site, flowKey: l.flowKey, look: l.look, createdById: me.id, expiresAt: new Date(Date.now() + ttl * 60_000) }
  return { ok: true, data: await withDb(() => db.demoLink.create({ data })) }
}

/** Ends a link now. Only its maker or an admin may. */
export async function endLink(me: AuthUser, code: string): Promise<boolean> {
  const row = await withDb(() => db.demoLink.findUnique({ where: { code } }))
  if (!row || (row.createdById !== me.id && !isAdmin(me))) return false
  await withDb(() => db.demoLink.update({ where: { code }, data: { revokedAt: new Date() } }))
  return true
}

/** Links keep working when their agent gets a new key. */
export const moveLinks = (from: string, to: string) => withDb(() => db.demoLink.updateMany({ where: { flowKey: from }, data: { flowKey: to } }))

/**
 * One of the SDK's setup requests, sent on to the voice server with the keys it needs. Sound and
 * picture then go straight between the browser and the voice server. `offer` rewrites the request
 * that starts a call.
 */
export async function relayVoice(request: Request, path: string, o: { origin: string; flowKey: string; userKey: string; offer?: (body: Record<string, unknown>) => Record<string, unknown> }): Promise<Response> {
  const refuse = (status: number, detail: string) => Response.json({ detail }, { status, headers: { 'cache-control': 'no-store' } })
  const starts = path === '/rtc/offer/audio'
  if (!(request.method === 'GET' ? path === '/rtc/ice-servers' : request.method === 'POST' && starts)) return refuse(404, 'Unknown request.')
  const headers: Record<string, string> = { flow_api_key: o.flowKey, user_api_key: o.userKey }
  let body: string | undefined
  if (starts) {
    body = await request.text()
    if (body.length > 200_000) return refuse(413, 'Too large.')
    if (o.offer) {
      let sent: unknown
      try { sent = JSON.parse(body) } catch { return refuse(400, 'Bad offer.') }
      if (!sent || typeof sent !== 'object' || Array.isArray(sent)) return refuse(400, 'Bad offer.')
      body = JSON.stringify(o.offer(sent as Record<string, unknown>))
    }
    headers['content-type'] = 'application/json'
  }
  let res: Response
  try { res = await fetch(`${o.origin}${path}`, { method: request.method, headers, body, signal: AbortSignal.timeout(20_000) }) } catch { return refuse(502, 'The voice server did not answer.') }
  return new Response(await res.text(), { status: res.status, headers: { 'content-type': res.headers.get('content-type') ?? 'application/json', 'cache-control': 'no-store' } })
}
