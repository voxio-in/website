// One docs page: where it is, its title, the text, what comes before and after, and what is on it.

import { useEffect, useMemo, useState } from 'react'
import { Link, useRouterState } from '@tanstack/react-router'

import Blocks from '#/components/docs/Blocks'
import ButtonGroup from '#/components/site/ButtonGroup'
import { PAGES, type DocPage } from '#/lib/docs/nav'
import { plain, settingsOf, type Block } from '#/lib/docs/parse'
import { photo } from '#/lib/photos'

export default function DocArticle({ page, blocks }: { page: DocPage; blocks: Block[] }) {
  const [onlySettings, setOnlySettings] = useState(false)
  const settings = useMemo(() => settingsOf(blocks), [blocks])
  const heads = useMemo(() => blocks.flatMap((b) => (b.kind === 'h2' ? [{ id: b.id, text: plain(b.text) }] : [])), [blocks])
  const at = PAGES.indexOf(page)
  useOpenAtHash(settings.length > 0)

  return (
    <>
      <article className="dx-main" key={page.slug}>
        <ol className="dx-crumbs" aria-label="Where this page is">
          <li>{page.area.title}</li>
          {page.above.map((p) => <li key={p.slug}><Link to="/docs/$slug" params={{ slug: p.slug }}>{p.title}</Link></li>)}
          <li aria-current="page">{page.title}</li>
        </ol>
        <header className="dx-head">
          <div>
            <h1>{page.title}</h1>
            <p>{page.summary}</p>
            <ButtonGroup label="This page">
              {settings.length > 2 ? (
                <>
                  <button type="button" className="vx-btn vx-btn--small vx-btn--soft" aria-pressed={!onlySettings} onClick={() => setOnlySettings(false)}>Learn it</button>
                  <button type="button" className="vx-btn vx-btn--small vx-btn--soft" aria-pressed={onlySettings} onClick={() => setOnlySettings(true)}>All settings</button>
                </>
              ) : null}
              <CopyPage key={page.slug} slug={page.slug} />
            </ButtonGroup>
          </div>
          {page.above.length ? null : <img className="dx-petal" {...photo(page.area.photo)} sizes="190px" alt="" />}
        </header>
        <div className="dx-text">
          {onlySettings
            ? <Blocks key="settings" blocks={[{ kind: 'settings', items: settings }]} page={page} open />
            : <Blocks key="all" blocks={blocks} page={page} />}
        </div>
        <nav className="dx-next" aria-label="Previous and next page">
          <Neighbour page={PAGES[at - 1]} label="Before this" />
          <Neighbour page={PAGES[at + 1]} label="Next" />
        </nav>
      </article>
      {heads.length > 1 && !onlySettings ? <Outline heads={heads} /> : <div />}
    </>
  )
}

function Neighbour({ page, label }: { page?: DocPage; label: string }) {
  return page ? <Link to="/docs/$slug" params={{ slug: page.slug }}><small>{label}</small>{page.title}</Link> : <span />
}

/** A link to one setting opens that setting. */
function useOpenAtHash(any: boolean) {
  const hash = useRouterState({ select: (s) => s.location.hash })
  useEffect(() => {
    if (!any || !hash) return
    const el = document.getElementById(hash)
    if (el instanceof HTMLDetailsElement) {
      el.open = true
      el.scrollIntoView()
    }
  }, [any, hash])
}

/** Copies the page as Markdown, to paste into an AI tool. */
function CopyPage({ slug }: { slug: string }) {
  const [said, setSaid] = useState('Copy page')
  const copy = async () => {
    try {
      const res = await fetch(`/docs/${slug}.md`)
      if (!res.ok) throw new Error(String(res.status))
      await navigator.clipboard.writeText(await res.text())
      setSaid('Copied')
    } catch {
      setSaid('Could not copy')
    }
    setTimeout(() => setSaid('Copy page'), 1800)
  }
  return <button type="button" className="vx-btn vx-btn--small vx-btn--soft" onClick={copy} aria-live="polite">{said}</button>
}

/** What is on this page, as a small stem that follows the reader. */
function Outline({ heads }: { heads: { id: string; text: string }[] }) {
  const [at, setAt] = useState(0)
  useEffect(() => {
    const follow = () => {
      const last = heads.filter((h) => (document.getElementById(h.id)?.getBoundingClientRect().top ?? Infinity) < window.innerHeight * 0.35).length - 1
      const end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      setAt(end ? heads.length - 1 : Math.max(0, last))
    }
    follow()
    window.addEventListener('scroll', follow, { passive: true })
    return () => window.removeEventListener('scroll', follow)
  }, [heads])
  return (
    <aside className="dx-outline" aria-label="On this page">
      <p>On this page</p>
      <ul className="dx-branch">
        {heads.map((h, i) => (
          <li key={h.id} data-walked={i < at ? 'past' : i === at ? 'to' : undefined} data-here={i === at || undefined}>
            <div className="dx-twig"><a href={`#${h.id}`} aria-current={i === at ? 'location' : undefined}>{h.text}</a></div>
          </li>
        ))}
      </ul>
    </aside>
  )
}
