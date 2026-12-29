// Sessions: the one place the website reads them, and the one set of rules for what a
// session counts as. Every page, figure and Ask VAvo tool goes through here, so a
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

import { PER_MIN, isEstimated, sessionMinutes, type Channel } from '#/lib/dashboard/client'
import { saidIn } from '#/lib/dashboard/transcript'
import type { Session, SessionEnding, SessionRow, WebActionEvent } from '#/lib/dashboard/types'
import { db, withDb } from '#/server/db'

// ------------------------------------------------------------------ rules

export const isCompleted = (s: { status?: string | null }) => !s.status || s.status === 'completed'

/** Billed minutes and whether they are the text estimate, from the session's whole transcript. */
export function minutesOf(s: { type: string; totalConnectedTime: number; transcription: unknown }) {
  const full = { type: s.type, totalConnectedTime: s.totalConnectedTime, transcription: s.transcription }
  return { minutes: sessionMinutes(full), estimated: isEstimated(full) }
}

// ------------------------------------------------------------------ which sessions

/** Flows by id, or a query that finds them: then the sessions need not wait for the flows to be read first. */
export type FlowScope = string[] | Prisma.Sql
const inFlows = (f: FlowScope) => (!Array.isArray(f) ? Prisma.sql`s.flow_id IN (${f})` : f.length ? Prisma.sql`s.flow_id IN (${Prisma.join(f)})` : Prisma.sql`false`)

/** Everything said in a session, for search. */
const SAID = Prisma.sql`CASE jsonb_typeof(s.transcription)
  WHEN 'string' THEN s.transcription #>> '{}'
  WHEN 'array' THEN (SELECT string_agg(coalesce(e->>'content', e->>'text', ''), E'\n') FROM jsonb_array_elements(s.transcription) e)
  ELSE '' END`

const ENDING: Record<SessionEnding, Prisma.Sql> = {
  completed: Prisma.sql`s.status = 'completed'`,
  unknown: Prisma.sql`coalesce(s.status, '') IN ('', 'in-progress')`,
  other: Prisma.sql`coalesce(s.status, '') NOT IN ('', 'completed', 'in-progress')`,
}

/** What the person is looking for. `named`: flows whose own name has the words. */
export type SessionFilter = { id?: string; flowId?: string; q?: string; named?: string[]; channel?: Channel; from?: Date; ending?: SessionEnding }

function matches(f: SessionFilter): Prisma.Sql {
  const q = f.q?.trim().toLowerCase()
  const all = [
    ...(f.id ? [Prisma.sql`s."sessionId" = ${f.id}`] : []),
    ...(f.flowId ? [Prisma.sql`s.flow_id = ${f.flowId}`] : []),
    // The channels are lib/dashboard/client channelOf: whatever isn't one of the three is the browser.
    ...(f.channel ? [f.channel === 'browser' ? Prisma.sql`s.type NOT IN ('phone', 'avatar', 'chat')` : Prisma.sql`s.type = ${f.channel}`] : []),
    ...(f.from ? [Prisma.sql`s."startTime" >= ${f.from}`] : []),
    ...(f.ending ? [ENDING[f.ending]] : []),
    ...(q ? [Prisma.sql`(${f.named?.length ? Prisma.sql`s.flow_id IN (${Prisma.join(f.named)}) OR` : Prisma.empty}
      strpos(lower(concat_ws(' ', s."from", s."to", ${SAID})), ${q}) > 0)`] : []),
  ]
  return all.length ? Prisma.join(all, ' AND ') : Prisma.sql`true`
}

// ------------------------------------------------------------------ lists

export type FoundSession = SessionRow & { flowId: string }

/**
 * One page of sessions, newest first; `before` is the last row of the page above. A row carries the
 * one line it shows, never the transcript: opening a session fetches the whole of it.
 */
export async function findSessions(flows: FlowScope, f: SessionFilter, limit: number, before?: Pick<SessionRow, 'startTime' | 'sessionId'>): Promise<{ rows: FoundSession[]; more: boolean }> {
  const rows = await withDb(() => db.$queryRaw<{ flowId: string; sessionId: string; type: string; startTime: Date; totalConnectedTime: number; transcription: unknown }[]>`
    SELECT s.flow_id AS "flowId", s."sessionId", s.type, s."startTime", s."totalConnectedTime", s.transcription
    FROM sessions s
    WHERE ${inFlows(flows)} AND ${matches(f)}
      ${before ? Prisma.sql`AND (s."startTime", s."sessionId") < (${new Date(before.startTime)}::timestamp, ${before.sessionId})` : Prisma.empty}
    ORDER BY s."startTime" DESC, s."sessionId" DESC
    LIMIT ${limit + 1}`)
  return {
    more: rows.length > limit,
    rows: rows.slice(0, limit).map(({ transcription, startTime, ...r }) => ({
      ...r, startTime: startTime.toISOString(), said: saidIn({ transcription }, f.q), ...minutesOf({ ...r, transcription }),
    })),
  }
}

/** Per flow with any session: how many, how many of them match, and the first and last of them all. */
export type FlowTally = { flowId: string; total: number; found: number; firstAt: Date; lastAt: Date; lastId: string }
export const tallySessions = (flows: FlowScope, f: SessionFilter = {}) => withDb(() => db.$queryRaw<FlowTally[]>`
  SELECT s.flow_id AS "flowId", count(*)::int AS total, (count(*) FILTER (WHERE ${matches(f)}))::int AS found,
         min(s."startTime") AS "firstAt", max(s."startTime") AS "lastAt",
         (array_agg(s."sessionId" ORDER BY s."startTime" DESC, s."sessionId" DESC))[1] AS "lastId"
  FROM sessions s WHERE ${inFlows(flows)} GROUP BY s.flow_id`)

// ------------------------------------------------------------------ counting

/**
 * A session's billed minutes, worked out by the database, so counting thousands of chats moves no
 * transcripts. The same rule as lib/dashboard/client sessionMinutes (textMinutes for the estimate):
 * change one and change the other. Checked equal on all 4,831 stored sessions, 2026-12-18.
 */
const CJK = '[\\u3040-\\u30ff\\u3400-\\u9fff\\uac00-\\ud7af]'
// JavaScript's \s; Postgres' own leaves out the no-break spaces.
const SPACES = '[\\s\\u00a0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000\\ufeff]+'
// Some older rows hold each turn as a Python-style string.
const PYTHON_TURN = `['"]content['"]\\s*?:\\s*?(['"])(.*?)\\1\\s*?[,}]`
const MINUTES = Prisma.sql`(CASE WHEN s.type = 'chat' OR s."totalConnectedTime" <= 0 THEN (
  SELECT ceil(coalesce(sum(
      regexp_count(words.t, ${CJK}) / ${PER_MIN.cjk}::float8
      + (SELECT coalesce(sum(1 / CASE WHEN w ~ ${'[\\u0900-\\u097f]'} THEN ${PER_MIN.devanagari}::float8 ELSE ${PER_MIN.roman}::float8 END), 0)
         FROM regexp_split_to_table(regexp_replace(words.t, ${CJK}, ' ', 'g'), ${SPACES}) w WHERE w ~ '[[:alnum:]]')
    ), 0) - 1e-9)
  FROM jsonb_array_elements(CASE jsonb_typeof(s.transcription) WHEN 'array' THEN s.transcription ELSE '[]'::jsonb END) e
  CROSS JOIN LATERAL (SELECT CASE
      WHEN jsonb_typeof(e) = 'string' THEN to_jsonb(coalesce((regexp_match(e #>> '{}', ${PYTHON_TURN}))[2], e #>> '{}'))
      WHEN coalesce(jsonb_typeof(e->'content'), 'null') <> 'null' THEN e->'content'
      ELSE e->'text' END AS v) turn
  CROSS JOIN LATERAL (SELECT CASE WHEN jsonb_typeof(turn.v) = 'string' THEN regexp_replace(turn.v #>> '{}', ${'\\[[^\\]\\n]{0,40}\\]'}, ' ', 'g') ELSE '' END AS t) words
) ELSE ceil(s."totalConnectedTime" / 60) END)::int`

/** One flow's sessions in a period as bare figures, newest first: [when (ms), seconds talked, billed minutes]. */
export type CountedFlow = { flowId: string; rows: [at: number, seconds: number, minutes: number][] }

export async function countSessions(flows: FlowScope, o: { from: Date; to?: Date }): Promise<CountedFlow[]> {
  // One line of text a flow: a row a session is several times the size.
  const got = await withDb(() => db.$queryRaw<{ flowId: string; rows: string }[]>`
    SELECT s.flow_id AS "flowId",
           string_agg(concat_ws(',', round(extract(epoch FROM s."startTime") * 1000), round(s."totalConnectedTime"::numeric, 1), ${MINUTES}), ';' ORDER BY s."startTime" DESC) AS rows
    FROM sessions s
    WHERE ${inFlows(flows)} AND s."startTime" >= ${o.from} ${o.to ? Prisma.sql`AND s."startTime" < ${o.to}` : Prisma.empty}
    GROUP BY s.flow_id`)
  return got.map((f) => ({ flowId: f.flowId, rows: f.rows.split(';').map((r) => r.split(',').map(Number) as [number, number, number]) }))
}

// ------------------------------------------------------------------ totals

/** `days`: sessions in each of the last 14 spans of 24 hours, oldest first, so it reads the same in every time zone. */
export type FlowTotals = { sessions: number; minutes: number; lastAt?: string; days: number[] }
const TOTAL_DAYS = 14
export const NO_TOTALS: FlowTotals = { sessions: 0, minutes: 0, days: Array(TOTAL_DAYS).fill(0) }

/** Per flow with any session: sessions, billed minutes, the last session and the last days. */
export async function totalsOf(flows: FlowScope, o: { from?: Date } = {}): Promise<Map<string, FlowTotals>> {
  const now = new Date()
  const recent = Prisma.sql`s."startTime" <= ${now} AND s."startTime" > ${new Date(now.getTime() - TOTAL_DAYS * 864e5)}`
  const got = await withDb(() => db.$queryRaw<{ flowId: string; sessions: number; minutes: number; lastAt: Date; ages: number[] | null }[]>`
    SELECT s.flow_id AS "flowId", count(*)::int AS sessions, sum(${MINUTES})::int AS minutes, max(s."startTime") AS "lastAt",
           array_agg(floor(extract(epoch FROM (${now}::timestamp - s."startTime")) / 86400)::int) FILTER (WHERE ${recent}) AS ages
    FROM sessions s
    WHERE ${inFlows(flows)} ${o.from ? Prisma.sql`AND s."startTime" >= ${o.from}` : Prisma.empty}
    GROUP BY s.flow_id`)
  return new Map(got.map((f) => {
    const days = [...NO_TOTALS.days]
    for (const age of f.ages ?? []) days[TOTAL_DAYS - 1 - age]!++
    return [f.flowId, { sessions: f.sessions, minutes: f.minutes, lastAt: f.lastAt.toISOString(), days }]
  }))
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
