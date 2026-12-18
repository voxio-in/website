import type { Result } from './types'

/** Server functions return JSON strings; this reads one back. */
export function unwire<T>(s: string): Result<T> {
  try {
    return JSON.parse(s) as Result<T>
  } catch {
    return { ok: false, reason: 'Bad response from server.' }
  }
}

export const fmtDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—'

export const fmtDur = (s: number) => {
  s = Math.round(s || 0)
  const m = Math.floor(s / 60)
  return m ? `${m}m ${String(s % 60).padStart(2, '0')}s` : `${s}s`
}

/** A talking time as a player shows it: 2:38. */
export const fmtLength = (seconds: number) => {
  const t = Math.round(seconds || 0)
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}

export const maskKey = (k: string) => (k.length > 12 ? `${k.slice(0, 6)}…${k.slice(-4)}` : k)

/** Billed minutes for one session: whole minutes, rounded up (1 s → 1, 59 s → 1, 61 s → 2). */
export const billedMinutes = (seconds: number) => (seconds > 0 ? Math.ceil(seconds / 60) : 0)

// Text-only (chat / agent-only) sessions have no talk time, so they are billed in
// estimated minutes: how much of a billed voice minute the same conversation fills.
// Measured on our own voice sessions (2026-12-02, 900+ sessions, median text per billed
// connected minute): Roman-script ≈ 57 words, Devanagari ≈ 90 words, Japanese ≈ 117
// characters. Chinese / Korean use the Japanese rate until we have sessions to measure.
// server/sessions.server.ts counts the same way inside the database: change both together.
export const PER_MIN = { roman: 57, devanagari: 90, cjk: 117 }
const CJK = /[぀-ヿ㐀-鿿가-힯]/g
const DEVANAGARI = /[ऀ-ॿ]/

/** Billed minutes for a text conversation: estimated from what was said, rounded up; 1 minimum once anyone spoke. */
export function textMinutes(transcript: unknown): number {
  const turns = Array.isArray(transcript) ? transcript : []
  let mins = 0
  for (const t of turns) {
    // Some older rows hold each turn as a Python-style string: "{'role': 'assistant', 'content': '…', …}"
    const raw = typeof t === 'string'
      ? (/['"]content['"]\s*:\s*(['"])([\s\S]*?)\1\s*[,}]/.exec(t)?.[2] ?? t)
      : (t as { content?: unknown; text?: unknown })?.content ?? (t as { text?: unknown })?.text
    if (typeof raw !== 'string') continue
    const text = raw.replace(/\[[^\]\n]{0,40}\]/g, ' ')
    const cjk = (text.match(CJK) ?? []).length
    for (const w of text.replace(CJK, ' ').split(/\s+/)) {
      if (!/[\p{L}\p{N}]/u.test(w)) continue
      mins += 1 / (DEVANAGARI.test(w) ? PER_MIN.devanagari : PER_MIN.roman)
    }
    mins += cjk / PER_MIN.cjk
  }
  return mins > 0 ? Math.ceil(mins - 1e-9) : 0
}

/**
 * True when a session is billed by estimate: no talk time was recorded but there is a conversation.
 * Agent-only sessions are saved through the agent's end-session call, whose type defaults to `phone`
 * and whose time is whatever the caller sends (often 0) — so this goes by the data, not the type.
 */
export const isEstimated = (s: { type?: string; totalConnectedTime?: number; transcription?: unknown; estimated?: boolean }) =>
  s.estimated ?? (s.type === 'chat' || (!((s.totalConnectedTime ?? 0) > 0) && Array.isArray(s.transcription) && s.transcription.length > 0))

/** Billed minutes for any session: talk time for voice, phone and avatar; the text estimate for chat. */
export const sessionMinutes = (s: { type?: string; totalConnectedTime?: number; transcription?: unknown; minutes?: number; estimated?: boolean }) =>
  typeof s.minutes === 'number' ? s.minutes : isEstimated(s) ? textMinutes(s.transcription) : billedMinutes(s.totalConnectedTime ?? 0)

/**
 * The channel a session came in on. The voice backend stores browser calls as
 * `voice` (and some older rows as `web`); the dashboard calls them `browser`.
 */
export type Channel = 'phone' | 'browser' | 'avatar' | 'chat'
export function channelOf(type: string | undefined): Channel {
  if (type === 'phone' || type === 'avatar' || type === 'chat') return type
  return 'browser'
}

export const fmtMin = (m: number) => `${m.toLocaleString()} min`

// A flow name shows on one row: past NAME_MAX characters it is cut at the last whole word.
// CSS still ellipsizes, for narrow screens.
/**
 * Whether conversations on this flow show the agent's extra data (frame, score,
 * feedback… anything a step sends besides its words) as "Agent · data" bubbles.
 * Saved on the flow (runtime `show-data`); on unless turned off.
 */
export const SHOW_DATA = 'show-data'
export const showsData = (flow: Record<string, unknown>) => flow[SHOW_DATA] !== false

export const NAME_MAX = 48
export function clipName(name: string) {
  if (name.length <= NAME_MAX) return name
  const cut = name.slice(0, NAME_MAX + 1)
  const space = cut.lastIndexOf(' ')
  return `${(space > NAME_MAX * 0.6 ? cut.slice(0, space) : cut.slice(0, NAME_MAX)).replace(/[\s,.;:·-]+$/, '')}…`
}
