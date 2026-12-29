// Admin only: public demo links to the sample sites (demo-sites/), each with the web-nav agent and an expiry.
// Served by src/routes/d.$.ts.
import type { Prisma } from '@prisma/client'
import { createServerFn } from '@tanstack/react-start'

import { currentUser } from '#/server/session.server'
import { hasLabs } from '#/server/dashboard/store.server'
import { AGENT, GUEST, SESSION, createLink, endLink, liveLinks } from '#/server/links.server'
import { siteOrigin } from '#/server/origin.server'
import { DEMO_SITES, isDemoSite, labFlowKey } from './sites.server'

type Res<T> = { ok: true; data: T } | { ok: false; reason: string }
export type DemoSite = { id: string; name: string; what: string }
export type DemoLinkView = { code: string; url: string; site: string; siteName: string; flowKey: string; expiresAt: string; createdAt: string; live: boolean }

async function admin() {
  const me = await currentUser()
  return me && hasLabs(me) ? me : null
}
const view = (r: { code: string; site: string; flowKey: string; expiresAt: Date; createdAt: Date; revokedAt: Date | null }, base: string): DemoLinkView => ({
  code: r.code, url: `${base}/d/${r.code}`, site: r.site, siteName: DEMO_SITES.find((s) => s.id === r.site)?.name ?? r.site,
  flowKey: r.flowKey, expiresAt: r.expiresAt.toISOString(), createdAt: r.createdAt.toISOString(),
  live: !r.revokedAt && r.expiresAt.getTime() > Date.now(),
})

export const listDemoSites = createServerFn({ method: 'GET' }).handler(async (): Promise<Res<{ sites: DemoSite[]; links: DemoLinkView[] }>> => {
  const me = await admin()
  if (!me) return { ok: false, reason: 'Only the VoxioAgents team can do this.' }
  const base = siteOrigin()
  const rows = await liveLinks(me, { site: { notIn: [AGENT, SESSION, GUEST] } })
  return { ok: true, data: { sites: DEMO_SITES.map(({ id, name, what }) => ({ id, name, what })), links: rows.map((r) => view(r, base)) } }
})

export const createDemoLink = createServerFn({ method: 'POST' })
  .inputValidator((d: { site: string; ttlMinutes: number; look?: Record<string, unknown> }) => d)
  .handler(async ({ data }): Promise<Res<DemoLinkView>> => {
    const me = await admin()
    if (!me) return { ok: false, reason: 'Only the VoxioAgents team can do this.' }
    if (!isDemoSite(data.site)) return { ok: false, reason: 'Pick one of the sample sites.' }
    const flowKey = await labFlowKey()
    if (!flowKey) return { ok: false, reason: 'The web-nav lab flow isn’t in the database.' }
    const look = data.look && typeof data.look === 'object' && JSON.stringify(data.look).length < 8000 ? (data.look as Prisma.InputJsonObject) : undefined
    const made = await createLink(me, { site: data.site, flowKey, look, ttlMinutes: data.ttlMinutes })
    return made.ok ? { ok: true, data: view(made.data, siteOrigin()) } : made
  })

export const revokeDemoLink = createServerFn({ method: 'POST' })
  .inputValidator((d: { code: string }) => d)
  .handler(async ({ data }): Promise<Res<null>> => {
    const me = await admin()
    if (!me) return { ok: false, reason: 'Only the VoxioAgents team can do this.' }
    return (await endLink(me, data.code)) ? { ok: true, data: null } : { ok: false, reason: 'No such link.' }
  })
