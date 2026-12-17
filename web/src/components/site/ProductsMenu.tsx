// "Products" in the menu: a button that opens a short list of the three.

import { useEffect, useRef, useState } from 'react'
import { useRouterState } from '@tanstack/react-router'

import { PRODUCTS } from '#/components/site/places'
import SiteLink from '#/components/site/SiteLink'

export default function ProductsMenu() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const close = () => setOpen(false)

  useEffect(close, [pathname])

  // Pressing elsewhere, moving on with Tab, or Escape closes it.
  useEffect(() => {
    if (!open) return
    const outside = (e: Event) => { if (!box.current?.contains(e.target as Node)) close() }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      close()
      button.current?.focus()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="vx-products" ref={box}>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="site-products"
        data-here={PRODUCTS.some((p) => p.to === pathname) || undefined}
        onClick={() => setOpen((v) => !v)}
      >
        Products
      </button>
      <div id="site-products" hidden={!open}>
        {PRODUCTS.map((p) => (
          <SiteLink key={p.to} to={p.to} aria-current={pathname === p.to ? 'page' : undefined} onClick={close}>
            <b>{p.name}</b><span>{p.line}</span>
          </SiteLink>
        ))}
      </div>
    </div>
  )
}
