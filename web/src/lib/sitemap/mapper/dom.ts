// Small DOM helpers over htmlparser2 (tolerant HTML5-ish parsing, entities decoded).
import { parseDocument } from 'htmlparser2'
import type { AnyNode, Document, Element } from 'domhandler'

export type { Element }

export const parse = (html: string): Document => parseDocument(html, { decodeEntities: true, lowerCaseTags: true, lowerCaseAttributeNames: true })

export const isEl = (n: AnyNode | null | undefined): n is Element => !!n && (n.type === 'tag' || n.type === 'script' || n.type === 'style')
export const kids = (n: AnyNode): AnyNode[] => ('children' in n ? (n.children as AnyNode[]) : [])
export const attr = (el: Element, name: string): string | undefined => el.attribs?.[name]
export const cls = (el: Element) => (el.attribs?.class ?? '').toLowerCase()

/** Elements whose text is never page content. */
const SKIP_TEXT = new Set(['script', 'style', 'noscript', 'template', 'svg', 'canvas', 'head', 'select', 'option', 'datalist', 'iframe', 'object'])

/** Elements that end a line of text. */
export const BLOCK = new Set([
  'address', 'article', 'aside', 'blockquote', 'br', 'caption', 'dd', 'details', 'dialog', 'div', 'dl', 'dt', 'fieldset', 'figcaption', 'figure',
  'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hr', 'li', 'main', 'nav', 'ol', 'p', 'pre', 'section', 'summary', 'table',
  'tbody', 'td', 'tfoot', 'th', 'thead', 'tr', 'ul', 'label', 'legend', 'button', 'option',
])

export const squash = (s: string) => s.replace(/[\s ​]+/g, ' ').trim()

/** Visible-ish text of a subtree, one string. */
export function textOf(n: AnyNode): string {
  const out: string[] = []
  const walk = (x: AnyNode) => {
    if (x.type === 'text') out.push((x as unknown as { data: string }).data)
    else if (isEl(x)) {
      if (SKIP_TEXT.has(x.name)) return
      if (x.name === 'img') out.push(' ' + (attr(x, 'alt') ?? '') + ' ')
      if (BLOCK.has(x.name)) out.push(' ')
      for (const c of kids(x)) walk(c)
      if (BLOCK.has(x.name)) out.push(' ')
    } else for (const c of kids(x)) walk(c)
  }
  walk(n)
  return squash(out.join(''))
}

export function* descendants(n: AnyNode): Generator<Element> {
  for (const c of kids(n)) {
    if (isEl(c)) {
      yield c
      yield* descendants(c)
    }
  }
}

export const find = (n: AnyNode, pred: (e: Element) => boolean): Element | undefined => {
  for (const e of descendants(n)) if (pred(e)) return e
}
export const findAll = (n: AnyNode, pred: (e: Element) => boolean): Element[] => [...descendants(n)].filter(pred)

export function ancestors(el: AnyNode): Element[] {
  const out: Element[] = []
  let p = el.parent
  while (p && isEl(p as AnyNode)) {
    out.push(p as Element)
    p = p.parent
  }
  return out
}

/** The accessible name, roughly: aria-label, aria-labelledby, text, alt, title. */
export function nameOf(el: Element, doc?: Document): string {
  const label = attr(el, 'aria-label')
  if (label?.trim()) return squash(label)
  const by = attr(el, 'aria-labelledby')
  if (by && doc) {
    const t = by.split(/\s+/).map((id) => byId(doc, id)).filter(Boolean).map((e) => textOf(e!)).join(' ')
    if (t.trim()) return squash(t)
  }
  const t = textOf(el)
  if (t) return t
  return squash(attr(el, 'title') ?? attr(el, 'value') ?? '')
}

const idCache = new WeakMap<Document, Map<string, Element>>()
export function byId(doc: Document, id: string): Element | undefined {
  let m = idCache.get(doc)
  if (!m) {
    m = new Map()
    for (const e of descendants(doc)) {
      const i = attr(e, 'id')
      if (i && !m.has(i)) m.set(i, e)
    }
    idCache.set(doc, m)
  }
  return m.get(id)
}

/** Hidden in the served HTML (before any script runs). Responsive helpers (d-md-block) count as visible. */
export function hiddenHere(el: Element): boolean {
  if (attr(el, 'hidden') !== undefined) return true
  if (attr(el, 'aria-hidden') === 'true') return true
  const style = (attr(el, 'style') ?? '').toLowerCase().replace(/\s+/g, '')
  if (/display:none|visibility:hidden/.test(style)) return true
  const c = ` ${cls(el)} `
  if (/\s(?:d-(?:sm|md|lg|xl|xxl)-(?:block|flex|inline|inline-block|grid|table)|(?:sm|md|lg|xl|2xl):(?:block|flex|grid|inline|inline-block)|visible-(?:xs|sm|md|lg)|show-for-(?:medium|large)\S*)\s/.test(c)) return false
  if (/\s(hidden|d-none|is-hidden|u-hidden|hide|invisible|display-none)\s/.test(c)) return true
  if (/\scollapse\s/.test(c) && !/\s(show|in|open)\s/.test(c)) return true
  if (/\s(tab-pane|tab-panel|tabs-panel|tabcontent|tab-content__pane|elementor-tab-content)\s/.test(c) && !/\s(active|show|is-active|current|selected|elementor-active)\s/.test(c)) return true
  return false
}
