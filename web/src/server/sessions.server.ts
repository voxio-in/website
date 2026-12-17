// Sessions: the one place the website reads them, and the one set of rules for what a
// session counts as. Every page, figure and Ask Voxio tool goes through here, so a
// session lasts N billed minutes and is completed or not the same way everywhere.
// Every session counts: there is no test / real split.
//
//   Rows      written by the voice backend only (database service, `sessions` upsert).
//             The website never creates or rewrites a session row from a flow save; the
//             one exception is keepTestDetails below, a targeted merge into one row.
//   Minutes   lib/dashboard/client sessionMinutes: talk time rounded up per session;
//             text-only sessions (chat, or no talk time) estimated from their words.
//   Completed status is empty or 'completed'.

import { Prisma } from '@prisma/client'

import { isEstimated, sessionMinutes } from '#/lib/dashboard/client'
import { firstWords } from '#/lib/dashboard/transcript'
import type { Session, WebActionEvent } from '#/lib/dashboard/types'
import { db, withDb } from '#/server/db'

// ------------------------------------------------------------------ rules

export const isCompleted = (s: { status?: string | null }) => !s.status || s.status === 'completed'

/** Billed minutes and whether they are the text estimate, from the session's whole transcript. */
export function minutesOf(s: { type: string; totalConnectedTime: number; transcription: unknown }) {
  const full = { type: s.type, totalConnectedTime: s.totalConnectedTime, transcription: s.transcription }
  return { minutes: sessionMinutes(full), estimated: isEstimated(full) }
}

/** Sessions whose minutes are estimated from text: only these need their transcript read. */
const TEXT_ONLY = Prisma.sql`(s.type = 'chat' OR s."totalConnectedTime" <= 0)`

// ------------------------------------------------------------------ lists

export type ListOptions = {
  from?: Date
  to?: Date
  /** Counting only: skip the search text and first words. */
  light?: boolean
}

type ListRow = {
  flowId: string; sessionId: string; type: string; startTime: Date; endTime: Date; seconds: number
  status: string | null; from: string | null; to: string | null; said: string | null
  head: unknown; replay: 'steps' | 'play' | null; textOnly: boolean
}

/**
 * Sessions of these flows as list rows, newest first, each labelled (minutes, estimated)
 * by the rules above. No whole transcripts travel: the spoken words for search, a line a turn (cut at 6,000 characters),
 * the first turns for the caller's first words, and the full text only of text-only sessions,
 * to estimate their minutes.
 */
export async function listSessions(flowIds: string[], o: ListOptions = {}): Promise<(Session & { flowId: string })[]> {
  if (!flowIds.length) return []
  const where = [
    Prisma.sql`s.flow_id IN (${Prisma.join(flowIds)})`,
    ...(o.from ? [Prisma.sql`s."startTime" >= ${o.from}`] : []),
    ...(o.to ? [Prisma.sql`s."startTime" < ${o.to}`] : []),
  ]
  const rows = await withDb(() => db.$queryRaw<ListRow[]>`
    SELECT s.flow_id AS "flowId", s."sessionId", s.type, s."startTime", s."endTime", s."totalConnectedTime" AS seconds,
           s.status, s."from", s."to",
           ${o.light ? Prisma.sql`NULL` : Prisma.sql`LEFT(CASE jsonb_typeof(s.transcription)
                  WHEN 'string' THEN s.transcription #>> '{}'
                  WHEN 'array' THEN (SELECT string_agg(coalesce(e->>'content', e->>'text', ''), E'\n') FROM jsonb_array_elements(s.transcription) e)
                  ELSE '' END, 6000)`} AS said,
           ${o.light ? Prisma.sql`NULL` : Prisma.sql`CASE jsonb_typeof(s.transcription) WHEN 'array' THEN jsonb_path_query_array(s.transcription, '$[0 to 5]') ELSE s.transcription END`} AS head,
           CASE WHEN jsonb_array_length(CASE jsonb_typeof(s.extra->'web_actions') WHEN 'array' THEN s.extra->'web_actions' ELSE '[]'::jsonb END) > 0 THEN 'steps'
                WHEN s."recordingUrl" IS NOT NULL OR s.extra ? 'avatarVideoUrl' THEN 'play' END AS replay,
           ${TEXT_ONLY} AS "textOnly"
    FROM sessions s
    WHERE ${Prisma.join(where, ' AND ')}
    ORDER BY s."startTime" DESC`)
  const textIds = rows.filter((r) => r.textOnly).map((r) => r.sessionId)
  const texts = textIds.length
    ? new Map((await withDb(() => db.callSession.findMany({ where: { sessionId: { in: textIds } }, select: { sessionId: true, transcription: true } }))).map((r) => [r.sessionId, r.transcription]))
    : new Map<string, unknown>()
  return rows.map((r) => ({
    flowId: r.flowId,
    sessionId: r.sessionId, type: r.type, startTime: r.startTime.toISOString(), endTime: r.endTime.toISOString(),
    totalConnectedTime: r.seconds, totalAiTime: 0, totalHumanTime: 0, aiTokens: 0, humanTokens: 0,
    status: r.status ?? undefined, from: r.from ?? undefined, to: r.to ?? undefined,
    transcription: r.said ?? '',
    ...(o.light ? {} : { first: firstWords({ transcription: r.head }) }),
    ...(r.replay ? { replay: r.replay } : {}),
    ...minutesOf({ type: r.type, totalConnectedTime: r.seconds, transcription: texts.get(r.sessionId) ?? [] }),
    slim: true,
  }))
}

// ------------------------------------------------------------------ totals

/** `days`: sessions in each of the last 14 spans of 24 hours, oldest first, so it reads the same in every time zone. */
export type FlowTotals = { sessions: number; minutes: number; completed: number; lastAt?: string; days: number[] }
export const TOTAL_DAYS = 14

/** The same totals from rows already in hand. */
export function addUp(rows: Pick<Session, 'startTime' | 'minutes' | 'status'>[]): FlowTotals {
  const t: FlowTotals = { sessions: 0, minutes: 0, completed: 0, days: Array(TOTAL_DAYS).fill(0) }
  for (const s of rows) {
    t.sessions++
    t.minutes += s.minutes ?? 0
    if (isCompleted(s)) t.completed++
    if (!t.lastAt || s.startTime > t.lastAt) t.lastAt = s.startTime
    const ago = Math.floor((Date.now() - Date.parse(s.startTime)) / 864e5)
    if (ago >= 0 && ago < TOTAL_DAYS) t.days[TOTAL_DAYS - 1 - ago]!++
  }
  return t
}

/** Per flow: sessions, billed minutes, completed sessions, the last session. */
export async function totalsOf(flowIds: string[], o: Pick<ListOptions, 'from' | 'to'> = {}): Promise<Map<string, FlowTotals>> {
  const by = new Map<string, Session[]>(flowIds.map((id) => [id, []]))
  for (const s of await listSessions(flowIds, { ...o, light: true })) by.get(s.flowId)!.push(s)
  return new Map([...by].map(([id, rows]) => [id, addUp(rows)]))
}

// ------------------------------------------------------------------ one session

type Row = Prisma.CallSessionGetPayload<object>

/** The voice server's `extra.web_actions` (one per browser action, with its result) as the replay's timeline. */
function webActionsOf(raw: unknown, transcription: unknown): WebActionEvent[] | undefined {
  if (!Array.isArray(raw) || !raw.length) return undefined
  const one = (a: any) => ({ type: String(a?.action ?? a?.type ?? '?'), target: a?.target ?? a?.url ?? undefined, value: a?.value != null ? String(a.value) : undefined })
  // What the agent said last before each action: the transcript's agent lines by time.
  const said = (Array.isArray(transcription) ? transcription : [])
    .filter((t: any) => /assist|agent|ai|bot/i.test(String(t?.role ?? '')) && t?.datetime)
    .map((t: any) => ({ t: Date.parse(String(t.datetime).replace(' ', 'T')), text: String(t.content ?? '') }))
    .filter((t) => !Number.isNaN(t.t))
  return raw.map((e: any) => {
    const at = Date.parse(e?.at ?? '')
    const group = e?.action?.action === 'group'
    const last = Number.isNaN(at) ? undefined : said.filter((t) => t.t <= at + 1000).pop()
    return {
      at: typeof e?.offset_s === 'number' ? e.offset_s : 0,
      said: last?.text ?? '',
      action: group ? { type: e.action.parallel ? 'fill side by side' : 'several actions', target: `${e.action.actions?.length ?? 0} actions` } : one(e?.action),
      status: e?.status ?? 'ok',
      ms: e?.elapsed_ms ?? 0,
      page: e?.page || undefined,
      label: typeof e?.label === 'string' && e.label ? e.label : undefined,
      title: typeof e?.title === 'string' && e.title ? e.title : undefined,
      detail: e?.detail || e?.reason || undefined,
      items: group ? (e.action.actions ?? []).map(one) : undefined,
      parallel: group ? !!e.action.parallel : undefined,
      navigating: !!e?.navigating || undefined,
    }
  })
}

/** One stored row as a whole Session: extra data, replay timeline, minutes. */
export function toSession(r: Row): Session {
  // The old `extra.test` flag is not a property of a session any more; leave it out.
  const { test: _old, ...extra } = (r.extra ?? {}) as Record<string, unknown>
  const webActions = webActionsOf(extra.web_actions, r.transcription)
  return {
    ...extra,
    ...(webActions ? { webActions } : {}),
    sessionId: r.sessionId, type: r.type, startTime: r.startTime.toISOString(), endTime: r.endTime.toISOString(),
    totalConnectedTime: r.totalConnectedTime, totalAiTime: r.totalAiTime, totalHumanTime: r.totalHumanTime,
    aiTokens: r.aiTokens, humanTokens: r.humanTokens, transcription: r.transcription,
    recordingUrl: r.recordingUrl ?? undefined, from: r.from ?? undefined, to: r.to ?? undefined, status: r.status ?? undefined,
    ...minutesOf(r),
  }
}

/** One whole session of a flow, or null. */
export async function getSession(flowId: string, sessionId: string): Promise<{ row: Row; session: Session } | null> {
  const row = await withDb(() => db.callSession.findFirst({ where: { sessionId, flowId } }))
  return row ? { row, session: toSession(row) } : null
}

// ------------------------------------------------------------------ the one write

/**
 * What only the Test tab saw (the agent's actions, the message log, a transcript with the
 * agent's extra data), merged into the session's row. Creates the row only if the voice server
 * hasn't saved it yet; when it later does, its upsert keeps `extra` (sessions.extra || new).
 */
export async function keepTestDetails(flowId: string, s: { sessionId: string; type: string; startTime: string; endTime: string; seconds: number; status: string; to?: string; transcription: unknown; recordingUrl?: string; extra: Record<string, unknown>; preferTranscript: boolean }) {
  const extra = JSON.stringify(s.extra)
  await withDb(() => db.$executeRaw`
    INSERT INTO sessions (id, "sessionId", flow_id, "recordingUrl", "startTime", "endTime", type, "totalConnectedTime",
      "totalAiTime", "totalHumanTime", "timeRatio", transcription, "humanTokens", "aiTokens", "tokenRatio", "to", status, extra, "createdAt", "updatedAt")
    VALUES (${'ts_' + s.sessionId}, ${s.sessionId}, ${flowId}, ${s.recordingUrl ?? null}, ${new Date(s.startTime)}, ${new Date(s.endTime)}, ${s.type}, ${s.seconds},
      0, 0, 0, ${JSON.stringify(s.transcription)}::jsonb, 0, 0, 0, ${s.to ?? null}, ${s.status}, ${extra}::jsonb, now(), now())
    ON CONFLICT ("sessionId") DO UPDATE SET
      extra = sessions.extra || EXCLUDED.extra,
      "recordingUrl" = COALESCE(sessions."recordingUrl", EXCLUDED."recordingUrl"),
      transcription = CASE WHEN ${s.preferTranscript} THEN EXCLUDED.transcription ELSE sessions.transcription END,
      "updatedAt" = now()`)
}
