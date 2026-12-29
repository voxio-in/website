// The menu on every public page. It lies on the opening photo and turns ivory once the page
// moves. It slides away while you scroll down, and comes back when you scroll up or reach the footer. Under 960px the links become a full-screen list. Styles: styles/site/chrome.css.

import { useEffect, useState } from 'react'
import { useRouterState } from '@tanstack/react-router'

import Brand from '#/components/site/Brand'
import { ButtonLink } from '#/components/site/Button'
import ButtonGroup from '#/components/site/ButtonGroup'
import { MAIN, PRODUCTS } from '#/components/site/places'
import ProductsMenu from '#/components/site/ProductsMenu'
import SiteLink from '#/components/site/SiteLink'
import { noteLookedAt } from '#/lib/tried'

export default function SiteMenu() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const [open, setOpen] = useState(false)
  const [moved, setMoved] = useState(false)
  const [away, setAway] = useState(false)
  const close = () => setOpen(false)
  const here = (path: string) => (pathname === path || pathname.startsWith(`${path}/`) ? ('page' as const) : undefined)

  // A link that was followed, a back button or a redirect all close the list.
  useEffect(close, [pathname])
  // The contact form starts on the product they looked at last.
  useEffect(() => noteLookedAt(pathname), [pathname])

  useEffect(() => {
    // The furthest the page has gone in the direction it is moving: turning back is measured from there,
    // so a small rebound, or a page that changes height, does not bring the menu in.
    let edge = window.scrollY
    let hidden = false
    let tall = document.documentElement.scrollHeight
    const onScroll = () => {
      const y = window.scrollY
      setMoved(y > 12)
      const now = document.documentElement.scrollHeight
      if (now !== tall) { tall = now; edge = y }
      // At the end there is nothing left to read, only where to go next.
      const end = y + window.innerHeight > now - 160
      if (y < 90 || end) hidden = false
      else if (hidden ? y < edge - 40 : y > edge + 12) hidden = !hidden
      else { edge = hidden ? Math.max(edge, y) : Math.min(edge, y); return }
      edge = y
      setAway(hidden)
    }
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
    <header className="vx-menu" data-open={open || undefined} data-moved={moved || undefined} data-away={away || undefined} onFocus={(e) => { if (e.target.matches(':focus-visible')) setAway(false) }}>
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
    </ButtonGroup>
  )
}
