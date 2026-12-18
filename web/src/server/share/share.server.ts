// The server half of sharing: which agent a code opens, and its calls; and which saved
// conversation a code shows, cut down to what its maker chose.

import { facesOn } from '#/lib/dashboard/participants'
import { canTalk, importedCustoms } from '#/lib/dashboard/testCall'
import { takeResult } from '#/lib/dashboard/result'
import { transcript } from '#/lib/dashboard/transcript'
import type { FlowDoc, Session } from '#/lib/dashboard/types'
import { sessionRecordOf } from '#/server/dashboard/flows.server'
import { hasLabs, loadFlow } from '#/server/dashboard/store.server'
import { db, withDb } from '#/server/db'
import { AGENT, SESSION, liveLink, relayVoice, type Link } from '#/server/links.server'
import { playableUrl } from '#/server/r2.server'
import { getSession } from '#/server/sessions.server'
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
  const made = link && (await madeBy(link))
  if (!made || !canTalk(made.flow)) return null
  return { link, flow: made.flow, imported: made.imported, userKey: made.maker.apiKey }
}

/** The link's agent and its maker, while the maker may still share that agent. */
async function madeBy(link: Link) {
  const maker = await withDb(() => db.user.findUnique({ where: { id: link.createdById }, select: { id: true, email: true, name: true, role: true, apiKey: true } }))
  const found = maker && hasLabs(maker) ? await loadFlow(maker, link.flowKey) : null
  if (!maker || !found) return null
  return { maker, flow: found.doc, flowId: found.access.flowId, imported: found.access.imported }
}

/** What a shared conversation shows. Its maker picks; the rest never leaves the server. */
export type Parts = { recording: boolean; chat: boolean; result: boolean; details: boolean }
export const partsOf = (v: unknown): Parts => {
  const p = (v ?? {}) as Record<string, unknown>
  return { recording: p.recording === true, chat: p.chat === true, result: p.result === true, details: p.details === true }
}

export async function sharedSession(code: string): Promise<{ link: Link; flow: FlowDoc; session: Session; parts: Parts } | null> {
  const link = await liveLink(code, SESSION)
  const look = link?.look as { session?: unknown; parts?: unknown } | null | undefined
  if (!link || typeof look?.session !== 'string') return null
  const made = await madeBy(link)
  if (!made) return null
  const [found, rec] = await Promise.all([getSession(made.flowId, look.session), sessionRecordOf(made.maker, link.flowKey, look.session)])
  if (!found) return null
  const s = found.session
  const parts = partsOf(look.parts)
  // A recording's own address stops working no later than this link does.
  const left = (link.expiresAt.getTime() - Date.now()) / 1000
  const { turns, result } = takeResult(transcript(s))
  const said: { ai: boolean; text: string; at?: number }[] = turns.filter((t) => !t.data)
  const heard: typeof said = said.length || !rec ? said : rec.transcript.map((t) => ({ ai: t.role === 'assistant', text: t.content }))
  // Built up from nothing, so a field added to Session later is not shared by accident.
  return {
    link, flow: made.flow, parts,
    session: {
      sessionId: code, type: s.type, startTime: s.startTime, endTime: s.endTime, totalConnectedTime: s.totalConnectedTime,
      totalAiTime: 0, totalHumanTime: 0, aiTokens: 0, humanTokens: 0,
      transcription: [
        ...(parts.chat ? heard.map((t) => ({ role: t.ai ? 'assistant' : 'user', content: t.text, at: t.at })) : []),
        ...(parts.result && result ? [{ role: 'assistant', data: true, content: JSON.stringify({ score: result.score?.text, feedback: result.feedback }) }] : []),
      ],
      ...(parts.recording ? { recordingUrl: playableUrl(s.recordingUrl ?? rec?.recordingUrl, left), avatarVideoUrl: playableUrl(s.avatarVideoUrl, left), clientVideoUrl: playableUrl(rec?.cameraUrl, left) } : {}),
      ...(parts.details ? { from: s.from, to: s.to, status: s.status, variables: s.variables, webActions: s.webActions, actions: s.actions } : {}),
    },
  }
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
