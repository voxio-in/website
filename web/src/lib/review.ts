// The review a practice character's flow writes when a talk reaches its end
// (server/voice/prompts/roleplays/*/summary.md): three labelled parts in markdown. Read into plain
// parts for the page. The score out of twenty is never shown: the visitor is not graded.

export type Review = { well: string[]; better: string[]; takeaway: string | null }

const PARTS = { 'what went well': 'well', 'areas for improvement': 'better', 'key takeaway': 'takeaway' } as const

/** Markdown emphasis and stray symbols out; the words stay. */
const plain = (s: string) => s.replace(/\*\*|__|[*_`#]/g, '').replace(/\s+/g, ' ').trim()

const lines = (text = '') =>
  text.split(/\n+/).map((l) => plain(l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, ''))).filter(Boolean)

/** Null when none of the three labels is there, so the page can show the text as written instead. */
export function readReview(markdown: string): Review | null {
  const marks = [...markdown.matchAll(/\*\*\s*(what went well|areas for improvement|key takeaway)\s*:?\s*\*\*\s*:?/gi)]
  if (!marks.length) return null
  const part: Partial<Record<(typeof PARTS)[keyof typeof PARTS], string>> = {}
  marks.forEach((m, i) => {
    const key = PARTS[m[1]!.toLowerCase() as keyof typeof PARTS]
    part[key] = markdown.slice(m.index! + m[0].length, marks[i + 1]?.index ?? markdown.length).trim()
  })
  return { well: lines(part.well), better: lines(part.better), takeaway: plain(part.takeaway ?? '') || null }
}
