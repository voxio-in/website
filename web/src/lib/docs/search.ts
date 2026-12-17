// Search over every page and every single setting. The index is built in the browser on first use.

import { pageText } from './content'
import { PAGES, type DocPage } from './nav'
import { parse, plain, settingsOf, type Block } from './parse'

export type Hit = { href: string; title: string; where: string; key?: string }
type Item = Hit & { name: string; about: string; text: string }

function words(b: Block): string {
  switch (b.kind) {
    case 'h2': case 'h3': case 'p': case 'note': return plain(b.text)
    case 'list': return b.items.map(plain).join(' ')
    case 'table': return b.fold ? '' : b.rows.flat().map(plain).join(' ')
    case 'talk': return b.lines.map((l) => l.text).join(' ')
    case 'settings': return b.items.map((s) => `${s.key} ${s.name} ${s.line}`).join(' ')
    default: return ''
  }
}

const pathOf = (p: DocPage) => [p.area.title, ...p.above.map((a) => a.title)].join(' › ')

async function itemsOf(p: DocPage): Promise<Item[]> {
  const blocks = parse(await pageText(p.slug))
  const item = (hit: Hit, name: string, about: string, inside: Block[]): Item =>
    ({ ...hit, name: name.toLowerCase(), about: about.toLowerCase(), text: inside.map(words).join(' ').toLowerCase() })
  const href = `/docs/${p.slug}`
  return [
    item({ href, title: p.title, where: pathOf(p) }, p.title, p.summary, blocks),
    ...settingsOf(blocks).map((s) =>
      item({ href: `${href}#${s.id}`, title: s.name, key: s.key, where: `${pathOf(p)} › ${p.title}` }, `${s.name} ${s.key}`, plain(s.line), s.body)),
  ]
}

let index: Promise<Item[]> | null = null
export const searchIndex = () =>
  (index ??= Promise.all(PAGES.filter((p) => p.slug !== 'settings').map(itemsOf)).then((all) => all.flat()))

const SMALL = new Set('a an and are as at be can do does for how i in is it my of on or that the to what when why with you your'.split(' '))
/** "cuts", "cutting" and "cut" find each other. */
const root = (w: string) => (w.length > 4 ? w.replace(/(tting|ing|ed|es|s)$/, '') : w.length > 3 ? w.replace(/s$/, '') : w)

export function search(items: Item[], query: string): { settings: Hit[]; pages: Hit[] } {
  const typed = query.toLowerCase().trim()
  const all = typed.split(/[\s,?]+/).filter(Boolean)
  const useful = all.filter((w) => !SMALL.has(w))
  const asked = (useful.length ? useful : all).map(root)
  if (!asked.length) return { settings: [], pages: [] }

  const scored = items.flatMap((i) => {
    let score = i.key?.toLowerCase() === typed ? 60 : i.name.startsWith(typed) ? 25 : 0
    let found = 0
    for (const w of asked) {
      const s = i.name.includes(w) ? 8 : i.about.includes(w) ? 4 : i.text.includes(w) ? 1.5 : 0
      if (s) found++
      score += s
    }
    score *= (found / asked.length) ** 2
    return score > 0.8 ? [{ i, score }] : []
  }).sort((a, b) => b.score - a.score)
  const pick = (setting: boolean): Hit[] => scored.filter((x) => !!x.i.key === setting).slice(0, 6).map((x) => x.i)
  return { settings: pick(true), pages: pick(false) }
}
