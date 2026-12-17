// Reads a docs page. Pages are Markdown with a few additions, each on its own line:
//   @set key | Name | type | default | one line     a setting; the text under it explains it
//   @end         the settings list is over (a heading ends it too)
//   @talk        lines of "Caller: …" and "Agent: …", up to an empty line
//   @path A > *B* > C      steps in order, the starred one is the subject
//   @pages       the pages inside this one
//   @preview button|looks    the real button with a pretend call
//   @choices stt|tts provider field     a provider's list, from the list the dashboard uses
//   > text  a tip      >! text  a warning      ```js tab:React file.jsx   tabs, when fences touch
//   ^fold words  under a table closes it behind those words
// The page, its .md copy, its outline, search and scripts/check-docs.mjs all use this one reading.

export type Setting = { id: string; key: string; name: string; type: string; fallback: string; line: string; body: Block[] }
export type Fence = { lang: string; code: string; tab?: string; title?: string }
export type Block =
  | { kind: 'h2' | 'h3'; id: string; text: string }
  | { kind: 'p'; text: string }
  | { kind: 'list'; ordered: boolean; from: number; items: string[] }
  | { kind: 'code'; fences: Fence[] }
  | { kind: 'table'; head: string[]; rows: string[][]; fold?: string }
  | { kind: 'note'; warn: boolean; text: string }
  | { kind: 'talk'; lines: { who: string; text: string }[] }
  | { kind: 'path'; steps: { text: string; subject: boolean }[] }
  | { kind: 'pages' }
  | { kind: 'preview'; what: string }
  | { kind: 'settings'; items: Setting[] }

export const idOf = (text: string) =>
  text.toLowerCase().replace(/[`*’'“”"?(),:]/g, '').replace(/[^\p{L}\p{N}_]+/gu, '-').replace(/^-|-$/g, '')

const cells = (line: string) =>
  line.trim().replace(/^\||(?<!\\)\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'))

export function parse(source: string): Block[] {
  const lines = source.replace(/\r/g, '').split('\n')
  const top: Block[] = []
  let out = top
  let group: Setting[] | null = null
  let i = 0

  const seen = new Map<string, number>()
  const unique = (base: string) => {
    const n = (seen.get(base) ?? 0) + 1
    seen.set(base, n)
    return n > 1 ? `${base}-${n}` : base
  }
  /** Takes lines until `stop`, and leaves `i` on the line that stopped it. */
  const take = (stop: (l: string) => boolean) => {
    const taken: string[] = []
    while (i < lines.length && !stop(lines[i]!)) taken.push(lines[i++]!)
    return taken
  }

  while (i < lines.length) {
    const line = lines[i]!
    let m: RegExpMatchArray | null
    if (!line.trim()) i++
    else if ((m = line.match(/^(##|###) (.+)$/))) {
      group = null
      out = top
      out.push({ kind: m[1] === '##' ? 'h2' : 'h3', id: unique(idOf(m[2]!)), text: m[2]! })
      i++
    } else if ((m = line.match(/^```(\w+)(?: tab:(\S+))?(?: (.+))?$/))) {
      i++
      const code = take((l) => l.startsWith('```')).join('\n')
      i++
      const fence: Fence = { lang: m[1]!, code, tab: m[2]?.replace(/_/g, ' '), title: m[3] }
      const last = out[out.length - 1]
      const joins = fence.tab && last?.kind === 'code' && last.fences[0]!.tab && !last.fences.some((f) => f.tab === fence.tab)
      if (joins) last.fences.push(fence)
      else out.push({ kind: 'code', fences: [fence] })
    } else if (line.startsWith('@set ')) {
      const [key = '', name = '', type = '', fallback = '', short = ''] = cells(line.slice(5))
      const item: Setting = { id: unique(idOf(key)), key, name, type, fallback, line: short, body: [] }
      if (!group) top.push({ kind: 'settings', items: (group = []) })
      group.push(item)
      out = item.body
      i++
    } else if (line === '@end') {
      group = null
      out = top
      i++
    } else if (line === '@talk') {
      i++
      out.push({ kind: 'talk', lines: take((l) => !l.trim()).map((l) => ({ who: l.slice(0, l.indexOf(':')), text: l.slice(l.indexOf(':') + 1).trim() })) })
    } else if (line.startsWith('@path ')) {
      out.push({ kind: 'path', steps: line.slice(6).split(' > ').map((s) => ({ text: s.replace(/\*/g, '').trim(), subject: s.includes('*') })) })
      i++
    } else if (line === '@pages') {
      out.push({ kind: 'pages' })
      i++
    } else if (line.startsWith('@preview ')) {
      out.push({ kind: 'preview', what: line.slice(9).trim() })
      i++
    } else if (line.startsWith('@')) throw new Error(`Docs: unknown line “${line}”`)
    else if (line.startsWith('|')) {
      const rows = take((l) => !l.startsWith('|')).map(cells)
      const fold = lines[i]?.startsWith('^fold ') ? lines[i++]!.slice(6) : undefined
      out.push({ kind: 'table', head: rows[0]!, rows: rows.slice(2), fold })
    } else if ((m = line.match(/^(>!?) /))) {
      const text = take((l) => !l.startsWith('>')).map((l) => l.replace(/^>!? ?/, '')).join(' ')
      out.push({ kind: 'note', warn: m[1] === '>!', text })
    } else if ((m = line.match(/^(- |\d+\. )/))) {
      const items = take((l) => !/^(- |\d+\. )/.test(l)).map((l) => l.replace(/^(- |\d+\. )/, ''))
      // Numbers are kept as written, so steps can go on after a code block.
      out.push({ kind: 'list', ordered: m[1] !== '- ', from: parseInt(m[1]!) || 1, items })
    } else out.push({ kind: 'p', text: take((l) => !l.trim() || /^(@|```|\||> |>! |- |\d+\. |##)/.test(l)).join(' ') })
  }
  return top
}

export type Inline = { kind: 'text' | 'bold' | 'code'; text: string } | { kind: 'link'; text: string; parts: Inline[]; to: string }

/** Bold, `code` and [links](page#setting) inside a line. A link's own words can hold bold and code too: its `parts`. */
export function inline(text: string): Inline[] {
  const out: Inline[] = []
  let at = 0
  for (const m of text.matchAll(/\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g)) {
    if (m.index > at) out.push({ kind: 'text', text: text.slice(at, m.index) })
    if (m[1]) out.push({ kind: 'bold', text: m[1] })
    else if (m[2]) out.push({ kind: 'code', text: m[2] })
    else out.push({ kind: 'link', text: plain(m[3]!), parts: inline(m[3]!), to: m[4]! })
    at = m.index + m[0].length
  }
  if (at < text.length) out.push({ kind: 'text', text: text.slice(at) })
  return out
}

/** Where a link written in a page leads: without a slash or a scheme it is another docs page. */
export const hrefOf = (to: string) => (/^(\/|#|https?:|mailto:)/.test(to) ? to : `/docs/${to}`)
export const plain = (text: string) => inline(text).map((x) => x.text).join('')
export const settingsOf = (blocks: Block[]): Setting[] => blocks.flatMap((b) => (b.kind === 'settings' ? b.items : []))
