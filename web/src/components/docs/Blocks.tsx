// Draws a docs page from its parsed text (lib/docs/parse.ts). One small component per kind of block.

import { Fragment, lazy, Suspense, useEffect, useState, type CSSProperties } from 'react'
import { Link } from '@tanstack/react-router'

import CodeBlock from '#/components/CodeBlock'
import { Leaf } from '#/components/docs/Leaf'
import type { DocPage } from '#/lib/docs/nav'
import { hrefOf, inline, type Block, type Fence, type Inline, type Setting } from '#/lib/docs/parse'

const WidgetPreview = lazy(() => import('#/components/docs/WidgetPreview'))

/** Bold, code and links inside a line. Links to other docs pages stay in the app. */
export const Text = ({ children }: { children: string }) => <Parts of={inline(children)} />

function Parts({ of }: { of: Inline[] }) {
  return of.map((x, i) => {
    if (x.kind !== 'link') return x.kind === 'bold' ? <strong key={i}>{x.text}</strong> : x.kind === 'code' ? <code key={i} className="dx-code">{x.text}</code> : <Fragment key={i}>{x.text}</Fragment>
    const words = <Parts of={x.parts} />
    const [path, hash] = hrefOf(x.to).split('#')
    if (!path) return <a key={i} className="dx-link" href={`#${hash}`}>{words}</a>
    if (path.startsWith('/docs/') && !/\.(md|txt)$/.test(path)) return <Link key={i} className="dx-link" to={path} hash={hash}>{words}</Link>
    const outside = !path.startsWith('/')
    return <a key={i} className="dx-link" href={hrefOf(x.to)} {...(outside ? { target: '_blank', rel: 'noreferrer' } : {})}>{words}</a>
  })
}

/** Tabs the reader chose, so every example on every page shows the same language. */
let chosen = ''
const heard = new Set<() => void>()
function useTab(fences: Fence[]) {
  const [, again] = useState(0)
  useEffect(() => {
    const hear = () => again((n) => n + 1)
    heard.add(hear)
    if (chosen) hear()
    return () => void heard.delete(hear)
  }, [])
  const choose = (i: number) => {
    chosen = fences[i]?.tab ?? ''
    heard.forEach((f) => f())
  }
  return [Math.max(0, fences.findIndex((f) => f.tab === chosen)), choose] as const
}

function Code({ fences }: { fences: Fence[] }) {
  const [active, choose] = useTab(fences)
  const only = fences[0]!
  if (!only.tab) return <CodeBlock code={only.code} lang={only.lang} title={only.title} />
  return <CodeBlock tabs={fences.map((f) => ({ label: f.tab!, code: f.code, language: f.lang }))} active={active} onTabChange={choose} />
}

function Table({ head, rows, fold }: { head: string[]; rows: string[][]; fold?: string }) {
  const table = (
    <div className="dx-table">
      <table>
        <thead><tr>{head.map((h, i) => <th key={i}><Text>{h}</Text></th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} data-label={head[j]}><Text>{c}</Text></td>)}</tr>)}</tbody>
      </table>
    </div>
  )
  return fold ? <details className="dx-fold"><summary>{fold}</summary>{table}</details> : table
}

/** One setting. Closed it says what it is for; open it explains the rest. */
function SettingRow({ s, page, open }: { s: Setting; page: DocPage; open: boolean }) {
  return (
    <details className="dx-set" id={s.id} open={open || undefined}>
      <summary>
        <span className="dx-set-name"><b><Text>{s.name}</Text></b><code className="dx-code">{s.key}</code></span>
        {s.line ? <span className="dx-set-line"><Text>{s.line}</Text></span> : null}
      </summary>
      <div className="dx-set-body">
        {s.type || s.fallback ? (
          <dl className="dx-facts">
            {s.type ? <div><dt>What to write</dt><dd><Text>{s.type}</Text></dd></div> : null}
            {s.fallback ? <div><dt>If you leave it out</dt><dd><Text>{s.fallback}</Text></dd></div> : null}
          </dl>
        ) : null}
        <Blocks blocks={s.body} page={page} />
      </div>
    </details>
  )
}

function One({ b, page, open }: { b: Block; page: DocPage; open: boolean }) {
  switch (b.kind) {
    case 'h2': return <h2 id={b.id}><Text>{b.text}</Text></h2>
    case 'h3': return <h3 id={b.id}><Text>{b.text}</Text></h3>
    case 'p': return <p><Text>{b.text}</Text></p>
    case 'list': {
      const items = b.items.map((t, i) => <li key={i}><span><Text>{t}</Text></span></li>)
      return b.ordered ? <ol start={b.from} style={{ '--before': b.from - 1 } as CSSProperties}>{items}</ol> : <ul>{items}</ul>
    }
    case 'code': return <Code fences={b.fences} />
    case 'table': return <Table {...b} />
    case 'note': return <div className="dx-note" data-warn={b.warn || undefined}><Leaf /><p><Text>{b.text}</Text></p></div>
    case 'talk': return (
      <div className="dx-talk">
        {b.lines.map((l, i) => {
          const note = l.who === 'Note'
          const caller = /^(Caller|Visitor|Person)/.test(l.who)
          return <p key={i} data-who={note ? 'note' : caller ? 'caller' : 'agent'}>{note ? null : <small>{l.who}</small>}<span><Text>{l.text}</Text></span></p>
        })}
      </div>
    )
    case 'path': return <ol className="dx-path">{b.steps.map((s, i) => <li key={i} data-subject={s.subject || undefined}>{s.text}</li>)}</ol>
    case 'pages': return (
      <ul className="dx-pages">
        {page.pages.map((p) => <li key={p.slug}><Link to="/docs/$slug" params={{ slug: p.slug }}><b>{p.title}</b><span>{p.summary}</span></Link></li>)}
      </ul>
    )
    case 'preview': return <Suspense fallback={<div className="dx-preview" />}><WidgetPreview what={b.what} /></Suspense>
    case 'settings': return <div className="dx-sets">{b.items.map((s) => <SettingRow key={s.id} s={s} page={page} open={open} />)}</div>
  }
}

/** `open` shows every setting already opened. */
export default function Blocks({ blocks, page, open = false }: { blocks: Block[]; page: DocPage; open?: boolean }) {
  return blocks.map((b, i) => <One key={i} b={b} page={page} open={open} />)
}
