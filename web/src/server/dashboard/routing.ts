import { createServerFn, createServerOnlyFn } from '@tanstack/react-start'
import { Prisma } from '@prisma/client'

import { db, withDb } from '#/server/db'
import { currentUser } from '#/server/session.server'
import type { AuthUser } from '#/server/session.server'
import { checkAction, tidyAction, type Action, type Routing } from '#/lib/dashboard/routing'
import { isAdmin, load } from './store.server'

type Res<T> = { ok: true; data: T } | { ok: false; reason: string }
const wire = <T,>(r: Res<T>) => JSON.stringify(r)
const fail = (reason: string) => wire({ ok: false, reason })

export type RoutingView = { routing: Routing | null; flows: { id: string; name: string; key: string }[] }

/** The number is this account's (admins: any), as the database service's require_number_owner. */
async function ownedNumber(me: AuthUser, number: string) {
  const row = await withDb(() => db.phoneNumber.findUnique({ where: { phoneNumber: number }, select: { phoneNumber: true, routing: true, user: { select: { id: true } } } }))
  if (!row) return null
  if (await isAdmin(me)) return row
  const store = await load(me)
  return (store.account.numbers ?? []).some((n) => n.phone_number === number) ? row : null
}

/** Flows a routing on this number may use: the number owner's. */
async function ownerFlows(userId: string) {
  return withDb(() => db.flow.findMany({ where: { userId }, select: { id: true, flowName: true, apiKey: true }, orderBy: { flowName: 'asc' } }))
}

/** Every flow named must exist and be `userId`'s. */
export const checkFlowsOwned = createServerOnlyFn(async (userId: string, flows: Set<string>): Promise<string | null> => {
  if (!flows.size) return null
  const rows = await withDb(() => db.flow.findMany({ where: { id: { in: [...flows] } }, select: { id: true, userId: true } }))
  for (const id of flows) {
    const r = rows.find((x) => x.id === id)
    if (!r) return 'A chosen agent no longer exists. Pick it again.'
    if (r.userId !== userId) return 'A chosen agent belongs to another account.'
  }
  return null
})

export const getNumberRouting = createServerFn({ method: 'GET' })
  .inputValidator((d: { number: string }) => d)
  .handler(async ({ data }): Promise<string> => {
    const me = await currentUser()
    if (!me) return fail('Please log in again.')
    const row = await ownedNumber(me, data.number)
    if (!row) return fail('That number isn’t on your account.')
    const flows = await ownerFlows(row.user.id)
    return wire<RoutingView>({ ok: true, data: { routing: (row.routing as Routing | null) ?? null, flows: flows.map((f) => ({ id: f.id, name: f.flowName, key: f.apiKey })) } })
  })

export const setNumberRouting = createServerFn({ method: 'POST' })
  .inputValidator((d: { number: string; inbound: string | null }) => d)
  .handler(async ({ data }): Promise<string> => {
    const me = await currentUser()
    if (!me) return fail('Please log in again.')
    const row = await ownedNumber(me, data.number)
    if (!row) return fail('That number isn’t on your account.')

    let inbound: Action | null = null
    if (data.inbound) {
      inbound = tidyAction(JSON.parse(data.inbound) as Action)
      const flows = new Set<string>()
      const bad = checkAction(inbound, 'Calls to this number', flows)
      if (bad) return fail(bad)
      const notOwned = await checkFlowsOwned(row.user.id, flows)
      if (notOwned) return fail(notOwned)
    }

    const prev = (row.routing as Routing | null) ?? {}
    const next: Routing = { ...prev, inbound }
    if (!next.inbound) delete next.inbound
    await withDb(() => db.phoneNumber.update({ where: { phoneNumber: data.number }, data: { routing: Object.keys(next).length ? (next as Prisma.InputJsonValue) : Prisma.DbNull } }))
    return wire({ ok: true, data: null })
  })

/** The flows a flow's hand-offs may name: its owner's. */
export const getHandoffFlows = createServerFn({ method: 'GET' })
  .inputValidator((d: { key: string }) => d)
  .handler(async ({ data }): Promise<string> => {
    const me = await currentUser()
    if (!me) return fail('Please log in again.')
    const flow = await withDb(() => db.flow.findUnique({ where: { apiKey: data.key }, select: { userId: true } }))
    if (!flow || (flow.userId !== me.id && !(await isAdmin(me)))) return fail('Agent not found.')
    const flows = await ownerFlows(flow.userId)
    return wire<{ id: string; name: string }[]>({ ok: true, data: flows.map((f) => ({ id: f.id, name: f.flowName })) })
  })

/** A flow patch's `handoffs` / `handoff_keys`, checked the way the database service's PUT /flow does. Null when fine. */
export const checkHandoffs = createServerOnlyFn(async (flowKey: string, patch: Record<string, unknown>): Promise<string | null> => {
  if (!('handoffs' in patch) && !('handoff_keys' in patch)) return null
  const flow = await withDb(() => db.flow.findUnique({ where: { apiKey: flowKey }, select: { userId: true, runtime: true } }))
  if (!flow) return 'Agent not found.'
  const runtime = (flow.runtime ?? {}) as Record<string, unknown>
  const handoffs = ('handoffs' in patch ? patch.handoffs : runtime.handoffs) as Record<string, Action> | null | undefined
  const keys = ('handoff_keys' in patch ? patch.handoff_keys : runtime.handoff_keys) as Record<string, string> | null | undefined
  const flows = new Set<string>()
  for (const [label, a] of Object.entries(handoffs ?? {})) {
    if (!/^[a-z0-9_-]{1,32}$/i.test(label)) return `Hand-off name “${label}”: letters, numbers, - and _ only.`
    const bad = checkAction(a, `Hand-off “${label}”`, flows)
    if (bad) return bad
  }
  for (const [k, label] of Object.entries(keys ?? {})) {
    if (!'0123456789*#'.includes(k) || k.length !== 1 || !(handoffs ?? {})[label]) return `Key ${k} points at a hand-off that doesn’t exist.`
  }
  return checkFlowsOwned(flow.userId, flows)
})
