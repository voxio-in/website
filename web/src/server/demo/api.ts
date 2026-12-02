// Super-admin: open a real website with the agent on it (see launch.server.ts).
import { createServerFn } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'

import { currentUser } from '#/server/session.server'
import { flowAccess, hasLabs } from '#/server/dashboard/store.server'
import { labFlowKey } from '#/server/demo-sites/sites.server'
import { demoUrl, isLocalRequest, listLaunches, readSessionLog, startLaunch, stopLaunch, type Launch } from './launch.server'

/** One window's session log, whole, for the Copy button. */
export const sessionLogOf = createServerFn({ method: 'POST' })
  .inputValidator((d: { id: string }) => d)
  .handler(async ({ data }): Promise<Res<string>> => {
    const no = await guard()
    if (no) return { ok: false, reason: no }
    const text = readSessionLog(data.id)
    return text === null ? { ok: false, reason: 'No session log for this window yet.' } : { ok: true, data: text }
  })

type Res<T> = { ok: true; data: T } | { ok: false; reason: string }

async function guard(): Promise<string | null> {
  const me = await currentUser()
  if (!me || !(await hasLabs(me))) return 'Only resellers and the Voxio team can do this.'
  if (!isLocalRequest(getRequest().headers.get('host')))
    return 'Opening a website works when the dashboard runs on your own computer (localhost): the browser window opens on the machine running the server.'
  return null
}

export const openWebsite = createServerFn({ method: 'POST' })
  .inputValidator((d: { url: string; flowKey?: string; indicator?: 'island' | 'pill' | 'glow'; remap?: boolean; face?: boolean }) => d)
  .handler(async ({ data }): Promise<Res<Launch>> => {
    const no = await guard()
    if (no) return { ok: false, reason: no }
    const url = demoUrl(data.url)
    if (!url) return { ok: false, reason: 'That doesn’t look like a website address.' }
    // A picked flow must be the person's own (admins: any), or the web-nav lab flow, which resellers use for now
    if (data.flowKey) {
      const me = (await currentUser())!
      const access = await flowAccess(me, data.flowKey)
      if (access?.deleted) return { ok: false, reason: 'That flow was deleted.' }
      if (!access && data.flowKey !== (await labFlowKey())) return { ok: false, reason: 'You can only open websites with your own flows.' }
    }
    try {
      return { ok: true, data: startLaunch({ url, flowKey: data.flowKey || undefined, indicator: data.indicator, remap: data.remap, face: data.face !== false }) }
    } catch (e) {
      return { ok: false, reason: String((e as Error).message ?? e) }
    }
  })

export const listOpenWebsites = createServerFn({ method: 'GET' }).handler(async (): Promise<Res<(Launch & { tail: string[]; sessionLog?: string })[]>> => {
  const no = await guard()
  if (no) return { ok: false, reason: no }
  return { ok: true, data: listLaunches() }
})

export const closeWebsite = createServerFn({ method: 'POST' })
  .inputValidator((d: { id: string }) => d)
  .handler(async ({ data }): Promise<Res<boolean>> => {
    const no = await guard()
    if (no) return { ok: false, reason: no }
    return { ok: true, data: stopLaunch(data.id) }
  })
