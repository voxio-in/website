// The menu on every public page. It lies on the opening photo and turns ivory once the page
// moves. Under 960px the links become a full-screen list. Styles: styles/site/chrome.css.

import { useEffect, useState } from 'react'
import { useRouterState } from '@tanstack/react-router'

import Brand from '#/components/site/Brand'
import { ButtonLink } from '#/components/site/Button'
import ButtonGroup from '#/components/site/ButtonGroup'
import { MAIN, PRODUCTS } from '#/components/site/places'
import ProductsMenu from '#/components/site/ProductsMenu'
import SiteLink from '#/components/site/SiteLink'

export default function SiteMenu() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const [open, setOpen] = useState(false)
  const [moved, setMoved] = useState(false)
  const close = () => setOpen(false)
  const here = (path: string) => (pathname === path || pathname.startsWith(`${path}/`) ? ('page' as const) : undefined)

  // A link that was followed, a back button or a redirect all close the list.
  useEffect(close, [pathname])

  useEffect(() => {
    const onScroll = () => setMoved(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    document.body.classList.add('menu-open')
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    const wide = window.matchMedia('(min-width: 960px)')
    document.addEventListener('keydown', onKey)
    wide.addEventListener('change', close)
    return () => {
      document.body.classList.remove('menu-open')
      document.removeEventListener('keydown', onKey)
      wide.removeEventListener('change', close)
    }
  }, [open])

  return (
    <header className="vx-menu" data-open={open || undefined} data-moved={moved || undefined}>
      <Brand onFollow={close} />
      <nav className="vx-menu-links" id="site-menu" aria-label="Main">
        <ProductsMenu />
        <div className="vx-menu-products">
          {PRODUCTS.map((l) => <SiteLink key={l.to} to={l.to} aria-current={here(l.to)} onClick={close}>{l.name}</SiteLink>)}
        </div>
        {MAIN.map((l) => <SiteLink key={l.to} to={l.to} aria-current={here(l.to)} onClick={close}>{l.name}</SiteLink>)}
        <Account onFollow={close} />
      </nav>
      <Account />
      <button className="vx-menu-toggle" type="button" aria-controls="site-menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {open ? 'Close' : 'Menu'}
      </button>
    </header>
  )
}

/** In the bar on wide screens, at the end of the list on a phone. */
function Account({ onFollow }: { onFollow?: () => void }) {
  return (
    <ButtonGroup label="Your account" className="vx-account">
      <ButtonLink small tone="soft" to="/login" onClick={onFollow}>Log in</ButtonLink>
      <ButtonLink small to="/signup" onClick={onFollow}>Sign up</ButtonLink>
    </ButtonGroup>
  )
}
