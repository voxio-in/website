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

/** The caller's first words (or the first line), for a sessions list. */
export function firstWords(s: Pick<Session, 'transcription'>): string {
  const turns = transcript(s).filter((t) => !t.data)
  // Speaker tags ("<speaker_1>") are the recogniser's, not words anyone said.
  return (turns.find((t) => !t.ai) ?? turns[0])?.text.replace(/<speaker_\d+>\s*/g, '').slice(0, 140) ?? ''
}
