// Admin only: public demo links to the sample sites (demo-sites/), each with the web-nav agent and an expiry.
// Served by src/routes/d.$.ts.
import { createServerFn } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'
import { randomBytes } from 'node:crypto'

import { currentUser } from '#/server/session.server'
import { hasLabs, isAdmin } from '#/server/dashboard/store.server'
import { withDb } from '#/server/db'
import { DEMO_SITES, demoLinks, isDemoSite, labFlowKey } from './sites.server'

type Res<T> = { ok: true; data: T } | { ok: false; reason: string }
export type DemoSite = { id: string; name: string; what: string }
export type DemoLinkView = { code: string; url: string; site: string; siteName: string; flowKey: string; expiresAt: string; createdAt: string; live: boolean }

/** Longest a link can last: 30 days. */
const MAX_TTL_MIN = 30 * 24 * 60

/** Every demo link runs the web-nav lab flow (as visit.mts does), with the general web-nav customs on top. */

async function admin() {
  const me = await currentUser()
  return me && (await hasLabs(me)) ? me : null
}
const origin = () => {
  const h = getRequest().headers
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3000'
  const proto = h.get('x-forwarded-proto') ?? (/^(localhost|127\.)/.test(host) ? 'http' : 'https')
  return `${proto}://${host}`
}
const view = (r: { code: string; site: string; flowKey: string; expiresAt: Date; createdAt: Date; revokedAt: Date | null }, base: string): DemoLinkView => ({
  code: r.code, url: `${base}/d/${r.code}`, site: r.site, siteName: DEMO_SITES.find((s) => s.id === r.site)?.name ?? r.site,
  flowKey: r.flowKey, expiresAt: r.expiresAt.toISOString(), createdAt: r.createdAt.toISOString(),
  live: !r.revokedAt && r.expiresAt.getTime() > Date.now(),
})

export const listDemoSites = createServerFn({ method: 'GET' }).handler(async (): Promise<Res<{ sites: DemoSite[]; links: DemoLinkView[] }>> => {
  const me = await admin()
  if (!me) return { ok: false, reason: 'Only the Voxio team can do this.' }
  const base = origin()
  try {
    // A reseller sees only the links they made; admins see everyone's
    const mine = (await isAdmin(me)) ? {} : { createdById: me.id }
    const rows = await withDb(() => demoLinks().findMany({ where: { revokedAt: null, expiresAt: { gt: new Date() }, ...mine }, orderBy: { createdAt: 'desc' }, take: 50 }))
    return { ok: true, data: { sites: DEMO_SITES.map(({ id, name, what }) => ({ id, name, what })), links: rows.map((r) => view(r, base)) } }
  } catch {
    return { ok: false, reason: 'The demo-link table isn’t in the database yet. Run npx prisma db push.' }
  }
})

export const createDemoLink = createServerFn({ method: 'POST' })
  .inputValidator((d: { site: string; ttlMinutes: number; look?: Record<string, unknown> }) => d)
  .handler(async ({ data }): Promise<Res<DemoLinkView>> => {
    const me = await admin()
    if (!me) return { ok: false, reason: 'Only the Voxio team can do this.' }
    if (!isDemoSite(data.site)) return { ok: false, reason: 'Pick one of the sample sites.' }
    const flowKey = await labFlowKey()
    if (!flowKey) return { ok: false, reason: 'The web-nav lab flow isn’t in the database.' }
    const ttl = Math.round(Number(data.ttlMinutes))
    if (!(ttl >= 5 && ttl <= MAX_TTL_MIN)) return { ok: false, reason: 'The link can last from 5 minutes to 30 days.' }
    const look = data.look && typeof data.look === 'object' && JSON.stringify(data.look).length < 8000 ? data.look : null
    const code = randomBytes(6).toString('base64url').replace(/[-_]/g, '').slice(0, 7).toLowerCase() + randomBytes(1)[0]!.toString(36)
    try {
      const row = await withDb(() => demoLinks().create({ data: { code, site: data.site, flowKey, look, createdById: me.id, expiresAt: new Date(Date.now() + ttl * 60_000) } }))
      return { ok: true, data: view({ ...row, revokedAt: null }, origin()) }
    } catch {
      return { ok: false, reason: 'Couldn’t save the link. Is the demo-link table in the database (npx prisma db push)?' }
    }
  })

export const revokeDemoLink = createServerFn({ method: 'POST' })
  .inputValidator((d: { code: string }) => d)
  .handler(async ({ data }): Promise<Res<null>> => {
    const me = await admin()
    if (!me) return { ok: false, reason: 'Only the Voxio team can do this.' }
    // Only the link's maker (or an admin) may end it
    const row = await withDb(() => demoLinks().findUnique({ where: { code: data.code } }))
    if (!row || (row.createdById !== me.id && !(await isAdmin(me)))) return { ok: false, reason: 'No such link.' }
    await withDb(() => demoLinks().update({ where: { code: data.code }, data: { revokedAt: new Date() } }))
    return { ok: true, data: null }
  })
