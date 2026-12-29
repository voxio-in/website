// Starting a browser demo on /avatar.

import { createServerFn } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'

import { accentById, DEFAULT_ACCENT, type AccentId } from '#/lib/accents'
import { demoById, type DemoId } from '#/lib/demos'
import { GUEST_SECONDS, SITE_SECONDS } from '#/lib/meet'
import { db, withDb } from '#/server/db'
import { demoOn } from '#/server/demos'
import { guestOf, takeGuestTalk } from '#/server/meet.server'
import { avatarFlowKey, ownFlowCustoms, SENT, sessionDemo } from '#/server/voice/avatarFlows'
import { completeNodes } from '#/server/voice/completeNodes'
import { buildSampleSiteCustoms } from '#/server/voice/webActionCustoms'
import { buildRoomCustoms } from '#/server/voice/roomCustoms'
import { AVATAR_VOICEBOT, SERVERS } from '#/server/voice/servers'
import type { SceneBeat } from '#/server/voice/webhookPayload'
import { participantsFor, webnavAvatarCustoms, webnavFaceDemo } from '#/server/voice/webnavAvatar'


const FLOW_API_KEY = process.env.VX_FLOW_API_KEY || ''
/* A talk with a face gets a placeholder key: /api/rtc-proxy signs its two setup requests. */
const PROXIED = 'proxied'

const MAX_PER_IP_PER_DAY = Number(process.env.ROOM_LIMIT_PER_IP_DAY) || 6

type Json = string | number | boolean | null | Json[] | { [key: string]: Json }

export type RoomStart =
  | {
      ok: true
      sessionId: string
      server: string
      apiKey: string
      /** Send the setup requests through /api/rtc-proxy (the avatar demos). */
      proxy: boolean
      customs: Json
      participants: Json
      maxSeconds: number
    }
  /** `spent`: they have had their talks, so trying again will not help. */
  | { ok: false; reason: string; spent?: boolean }

function clientIp(): string | null {
  const h = getRequest().headers
  const fwd = h.get('x-forwarded-for')
  if (fwd) return fwd.split(',')[0]!.trim()
  return h.get('x-real-ip')
}


export const startRoomSession = createServerFn({ method: 'POST' })
  .inputValidator((data: { demo: string; accent?: string; avatar?: boolean; greet?: boolean; house?: boolean; /** The code of a link somebody sent them. */ guest?: string }) => data)
  .handler(async ({ data }): Promise<RoomStart> => {
    const guest = data.guest ? await guestOf(data.guest) : null
    if (data.guest && !guest) return { ok: false, spent: true, reason: 'This link has ended.' }
    // The link says who they meet, whatever the page asks for.
    const id = guest?.who ?? (data.demo || '')
    // Round-tripped through accentById so an unknown id from the wire falls
    // back to the default rather than reaching the graph builders.
    const accent: AccentId = accentById(data.accent ?? DEFAULT_ACCENT).id
    const isPageDriver = id.startsWith('wa-')
    if (!demoOn(isPageDriver ? 'site' : 'avatar')) {
      return { ok: false, reason: 'This demo is switched off right now. Book a demo and we will show you.' }
    }
    const demo = isPageDriver ? null : demoById(id)
    // A web-nav demo with a face (docs/WEB_NAV_AVATAR_PLAN.md): the avatar voicebot, through the proxy
    const video = isPageDriver ? data.avatar === true : data.avatar !== false && (demo?.video ?? false)
    const server = video ? AVATAR_VOICEBOT : SERVERS.voicebot

    const saved = demo ? sessionDemo(demo.id, video && (guest ? guest.house : data.house === true)) : video ? webnavFaceDemo(id) : id

    if (!(video ? avatarFlowKey(saved) : FLOW_API_KEY) || !server) {
      return {
        ok: false,
        reason: video
          ? 'The avatar demos are not connected to this page yet. Ask us on the contact page for a live one.'
          : 'The demo line is not connected right now. Tell us on the contact page and we will set one up.',
      }
    }

    const ip = clientIp()
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
    const used = ip && !guest
      ? await withDb(() =>
          db.roomSession.count({ where: { ip, createdAt: { gte: dayAgo }, NOT: { demo: { endsWith: SENT } } } }),
        )
      : 0

    if (used >= MAX_PER_IP_PER_DAY) {
      return {
        ok: false,
        spent: true,
        reason: 'You have had your talks for today.',
      }
    }
    if (guest && !(await takeGuestTalk(guest))) return { ok: false, spent: true, reason: 'You have had all the talks on this link.' }

    const row = await withDb(() =>
      db.roomSession.create({
        data: {
          // `:face` marks a web-nav session the rtc proxy may sign with the avatar key, `:home` one on a flow of Home's house
          // `:sent` one that came through a link from a colleague.
          demo: guest ? saved + SENT : saved,
          ip,
          userAgent: getRequest().headers.get('user-agent'),
        },
      }),
    )

    const base = process.env.PUBLIC_URL || ''
    const own = video && !isPageDriver ? ownFlowCustoms(saved) : null
    const webhookUrl = base ? `${base.replace(/\/+$/, '')}/api/room-webhook` : ''

    return {
      ok: true,
      sessionId: row.id,
      server,
      apiKey: video ? PROXIED : FLOW_API_KEY,
      proxy: video,
      customs: completeNodes({
        ...(own ?? withFace(
          opened(
            (id === 'wa-clinic' && data.avatar === false
              ? buildSampleSiteCustoms(webhookUrl)
              : buildRoomCustoms((isPageDriver ? id : demo!.id) as DemoId, webhookUrl, accent)) as Record<string, unknown>,
            data.greet !== false,
          ),
          isPageDriver && video,
        )),
        // The privacy page says demo audio isn't stored. The voice server records unless told not to.
        recording: false,
      }) as Json,
      participants: participantsFor(video) as Json,
      maxSeconds: guest ? GUEST_SECONDS : SITE_SECONDS,
    }
  })

/** Someone who starts with a question gets the answer, not the greeting first. */
function opened(customs: Record<string, unknown>, greet: boolean) {
  const flow = customs.agent_id as { workflow?: { start_node?: string; nodes?: Record<string, unknown> } } | undefined
  if (!greet && flow?.workflow?.nodes?.ask_for_input) flow.workflow.start_node = 'ask_for_input'
  return customs
}

function withFace(customs: Record<string, unknown>, face: boolean) {
  return face ? webnavAvatarCustoms(customs) : customs
}

/** Marks a session finished, so the row says how long it actually ran. */
export const endRoomSession = createServerFn({ method: 'POST' })
  .inputValidator((data: { sessionId: string; seconds: number }) => data)
  .handler(async ({ data }) => {
    await withDb(() =>
      db.roomSession.updateMany({
        where: { id: data.sessionId, endedAt: null },
        data: {
          endedAt: new Date(),
          seconds: Math.max(0, Math.round(data.seconds)),
        },
      }),
    )
    return { ok: true }
  })

/* ---------- the scene, read back ----------

   The roleplays put things on the counter. The voice server posts each turn to
   /api/room-webhook, which appends the beats; this is how the live room reads
   them. Polling rather than pushing because the beats arrive over the gateway's
   webhook, not over the peer connection — the data channel this room opens
   carries nothing back from the graph.

   `after` is the last beat the room has drawn, so a poll returns the delta. */
export const roomScene = createServerFn({ method: 'POST' })
  .inputValidator((data: { sessionId: string; after: number }) => data)
  .handler(async ({ data }): Promise<{ beats: SceneBeat[] }> => {
    const row = await withDb(() =>
      db.roomSession.findUnique({
        where: { id: data.sessionId },
        select: { scene: true },
      }),
    )
    const scene = Array.isArray(row?.scene) ? (row.scene as SceneBeat[]) : []
    return { beats: scene.filter((b) => b.n > data.after) }
  })
