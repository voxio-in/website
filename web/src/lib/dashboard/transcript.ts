// Reading a stored transcript: the same rules on the server (Home, lists) and in the replay.

import type { Session } from './types'

/** The voice server stores user turns as `{"user_input": "…"}`; show just the words. */
export function spoken(v: unknown): string {
  const text = String(v ?? '')
  if (!text.startsWith('{')) return text
  try {
    const o = JSON.parse(text)
    return typeof o?.user_input === 'string' ? o.user_input : text
  } catch { return text }
}

export function transcript(s: Pick<Session, 'transcription'>): { ai: boolean; text: string; at?: number; data?: boolean }[] {
  const t = s.transcription
  const ai = (r: string) => /assist|ai|agent|bot/i.test(r)
  const at = (x: any) => (typeof x.at === 'number' ? x.at : typeof x.offset === 'number' ? x.offset : undefined)
  if (Array.isArray(t)) return t.map((x: any) => (x.data
    ? { ai: true, text: String(x.content ?? ''), at: at(x), data: true }
    : { ai: ai(String(x.role ?? x.speaker ?? '')), text: spoken(x.content ?? x.text), at: at(x) })).filter((x) => x.text)
  if (typeof t === 'string') return t.split('\n').filter(Boolean).map((line) => {
    const m = line.match(/^(\w+):\s*(.*)$/)
    return m ? { ai: ai(m[1]), text: spoken(m[2]) } : { ai: false, text: spoken(line) }
  })
  return []
}

/** Speaker tags ("<speaker_1>") are the recogniser's, not words anyone said. */
const TAGS = /<speaker_\d+>\s*/g

/** The caller's first words (or the first line), for a sessions list. */
function firstWords(s: Pick<Session, 'transcription'>): string {
  const turns = transcript(s).filter((t) => !t.data)
  return (turns.find((t) => !t.ai) ?? turns[0])?.text.replace(TAGS, '').slice(0, 140) ?? ''
}

/** The line a list shows for a conversation: the one the search found, or its first words. */
export function saidIn(s: Pick<Session, 'transcription'>, find?: string): string {
  const q = find?.trim().toLowerCase()
  const hit = q ? transcript(s).find((t) => !t.data && t.text.toLowerCase().includes(q))?.text : undefined
  if (!hit) return firstWords(s)
  // Keep the found words in view of a one-line row.
  const at = hit.toLowerCase().indexOf(q!)
  return (at > 28 ? `…${hit.slice(hit.lastIndexOf(' ', at - 12) + 1)}` : hit).replace(TAGS, '').slice(0, 280)
}
