// What an agent sends besides its words, and the result inside it: the `score` and `feedback`
// keys, which every test screen and saved conversation shows as a ring with the feedback beside it.

// Keys of an `out` that are the spoken line or delivery settings.
const NOT_EXTRA = new Set(['speak', 'text', 'message', 'response', 'reply', 'out', 'user_input', 'interruption_type', 'interruption_metadata'])

/** The extra keys of a step's output (frame, score, feedback…), or null when it sent only words. */
export function extraOf(out: unknown): Record<string, unknown> | null {
  if (!out || typeof out !== 'object' || Array.isArray(out)) return null
  const rest = Object.fromEntries(Object.entries(out).filter(([k]) => !NOT_EXTRA.has(k)))
  return Object.keys(rest).length ? rest : null
}

export type Score = { /** How much of the ring is filled, 0 to 1. */ part: number; /** As read: "72%" or "7/10". */ text: string }
export type Result = { score?: Score; feedback?: string }

const tidy = (n: number) => String(Math.round(n * 10) / 10)

/**
 * A final score in any of the ways agents write it: 0.72, "0.72", "72%", "7/10", 7, 72.
 * A bare number up to 1 is a share, up to 10 is out of ten, up to 100 is a percentage.
 * Anything else (a running "retry_5") is not a score.
 */
export function readScore(v: unknown): Score | undefined {
  const m = /^\s*(\d+(?:\.\d+)?)\s*(?:(%)|(?:\/|out of)\s*(\d+(?:\.\d+)?))?\s*$/i.exec(typeof v === 'number' || typeof v === 'string' ? String(v) : '')
  if (!m) return undefined
  const n = Number(m[1])
  const of = m[2] ? 100 : m[3] ? Number(m[3]) : n <= 1 ? 1 : n <= 10 ? 10 : 100
  if (!of || n > of) return undefined
  const part = n / of
  return { part, text: of === 1 || of === 100 ? `${Math.round(part * 100)}%` : `${tidy(n)}/${tidy(of)}` }
}

/** Takes the result out of one data message. `rest` is what is left to show as raw data. */
function split(text: string): Result & { rest: string | null } {
  let o: unknown
  try { o = JSON.parse(text) } catch { return { rest: text } }
  if (!o || typeof o !== 'object' || Array.isArray(o)) return { rest: text }
  const { score: s, feedback: f, ...others } = o as Record<string, unknown>
  const score = readScore(s)
  const feedback = typeof f === 'string' && f.trim() ? f.trim() : undefined
  if (!score && !feedback) return { rest: text }
  if (s !== undefined && !score) others.score = s
  if (f !== undefined && !feedback && f !== '') others.feedback = f
  return { score, feedback, rest: Object.keys(others).length ? JSON.stringify(others, null, 2) : null }
}

/** Splits a conversation into what was said and its result. A later score or feedback replaces an earlier one. */
export function takeResult<T extends { text: string; data?: boolean }>(turns: T[]): { turns: T[]; result: Result | null } {
  const result: Result = {}
  const kept = turns.flatMap((t) => {
    if (!t.data) return [t]
    const { score, feedback, rest } = split(t.text)
    if (score) result.score = score
    if (feedback) result.feedback = feedback
    return rest === null ? [] : rest === t.text ? [t] : [{ ...t, text: rest }]
  })
  return { turns: kept, result: result.score || result.feedback ? result : null }
}

/** Feedback as Markdown: agents also head a part with [Name] or 【Name】, and list with ・. */
export const feedbackMarkdown = (text: string) => text
  .replace(/^[ \t]*(?:\[([^\]\n]{1,60})\](?!\()|【([^】\n]{1,60})】)[ \t]*/gm, (_, a, b) => `\n### ${a ?? b}\n`)
  .replace(/^[ \t]*・[ \t]*/gm, '- ')

/** Each complete JSON object in a streamed reply. */
export function packetsOf(stream: string): unknown[] {
  const found: unknown[] = []
  let depth = 0, from = 0, quoted = false
  for (let i = 0; i < stream.length; i++) {
    const c = stream[i]
    if (quoted) { if (c === '\\') i++; else if (c === '"') quoted = false; continue }
    if (c === '"') quoted = depth > 0
    else if (c === '{') { if (!depth++) from = i }
    else if (c === '}' && depth && !--depth) try { found.push(JSON.parse(stream.slice(from, i + 1))) } catch { /* not JSON */ }
  }
  return found
}
