// The docs shell: the bar with search, the menu, and the page between them. The pages are listed
// in lib/docs/nav.ts and written in lib/docs/content. Styles: styles/docs.css.

import { useEffect, useState } from 'react'
import { createFileRoute, Link, Outlet, useRouterState } from '@tanstack/react-router'

import DocsSearch from '#/components/docs/DocsSearch'
import DocsTree from '#/components/docs/DocsTree'
import Brand from '#/components/site/Brand'
import { ButtonLink } from '#/components/site/Button'
import ButtonGroup from '#/components/site/ButtonGroup'
import { pageBySlug } from '#/lib/docs/nav'

import '#/styles/docs.css'

export const Route = createFileRoute('/docs')({ component: DocsShell })

function DocsShell() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const slug = pathname.replace(/^\/docs\/?/, '').replace(/\/$/, '')
  const [finding, setFinding] = useState(false)
  const [menu, setMenu] = useState(false)
  useEffect(() => setMenu(false), [pathname])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setFinding(true)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="vx-site dx">
      <header className="dx-top">
        <Brand />
        <Link to="/docs" className="dx-docs">Docs</Link>
        <button type="button" className="dx-search" onClick={() => setFinding(true)} aria-label="Search the docs"><span>What do you want to do?</span><b>Search</b><kbd>Ctrl K</kbd></button>
        <ButtonGroup label="Leave the docs" className="dx-away">
          <ButtonLink small tone="soft" to="/">Website</ButtonLink>
          <ButtonLink small tone="gold" to="/dashboard" viewTransition={false}>Dashboard</ButtonLink>
        </ButtonGroup>
        {slug ? <button type="button" className="dx-menu" aria-expanded={menu} aria-controls="dx-side" onClick={() => setMenu((v) => !v)}>{menu ? 'Close' : 'Menu'}</button> : null}
      </header>
      {slug ? (
        <div className="dx-body">
          <div className="dx-side" id="dx-side" data-open={menu || undefined}><DocsTree page={pageBySlug(slug)} onFollow={() => setMenu(false)} /></div>
          <Outlet />
        </div>
      ) : <Outlet />}
      <DocsSearch open={finding} onClose={() => setFinding(false)} />
    </div>
  )
}
