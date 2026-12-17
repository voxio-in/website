// The docs menu: the area at the top, and its pages as a stem with branches, as deep as they go.
// The line is darker down to the page being read, and that page carries the gold leaf.
// Closed branches stay in the page (hidden), so they open smoothly and links work without scripts.

import { useEffect, useId, useState } from 'react'
import { Link } from '@tanstack/react-router'

import { TREE, type DocPage } from '#/lib/docs/nav'

type Props = { page?: DocPage; onFollow?: () => void }

export default function DocsTree({ page, onFollow }: Props) {
  const here = page ? TREE.findIndex((t) => t.area === page.area) : 0
  const [area, setArea] = useState(here)
  const [choosing, setChoosing] = useState(false)
  const id = useId()
  useEffect(() => { setArea(here); setChoosing(false) }, [here, page])
  const shown = TREE[area]!

  return (
    <nav className="dx-tree" aria-label="Documentation">
      <button type="button" className="dx-area" aria-expanded={choosing} aria-controls={id} onClick={() => setChoosing((v) => !v)}>
        {shown.area.title}
      </button>
      <div className="dx-slide" id={id} data-open={choosing || undefined} inert={!choosing}>
        <ul className="dx-areas">
          {TREE.map((t, i) => (
            <li key={t.area.title}>
              <button type="button" aria-pressed={i === area} onClick={() => { setArea(i); setChoosing(false) }}>{t.area.title}</button>
            </li>
          ))}
        </ul>
      </div>
      <Branch key={area} pages={shown.pages} page={page} onFollow={onFollow} />
    </nav>
  )
}

function Branch({ pages, page, onFollow }: Props & { pages: DocPage[] }) {
  // Where the path to the current page leaves this branch.
  const at = page ? pages.findIndex((p) => p === page || page.above.includes(p)) : -1
  return (
    <ul className="dx-branch">
      {pages.map((p, i) => <Twig key={p.slug} p={p} walked={i < at ? 'past' : i === at ? 'to' : undefined} page={page} onFollow={onFollow} />)}
    </ul>
  )
}

function Twig({ p, walked, page, onFollow }: Props & { p: DocPage; walked?: 'past' | 'to' }) {
  const inPath = walked === 'to'
  const [open, setOpen] = useState(inPath)
  useEffect(() => setOpen(inPath), [inPath, page])
  const inside = p.pages.length
  return (
    <li data-walked={walked} data-here={p === page || undefined}>
      <div className="dx-twig">
        <Link to="/docs/$slug" params={{ slug: p.slug }} aria-current={p === page ? 'page' : undefined} onClick={onFollow}>{p.title}</Link>
        {inside ? (
          <button type="button" aria-expanded={open} aria-label={`${inside} pages inside ${p.title}`} onClick={() => setOpen((v) => !v)}>{inside}</button>
        ) : null}
      </div>
      {inside ? <div className="dx-slide" data-open={open || undefined} inert={!open}><Branch pages={p.pages} page={page} onFollow={onFollow} /></div> : null}
    </li>
  )
}
