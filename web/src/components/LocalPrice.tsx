// "(about S$0.15)" after a rupee price, for visitors outside India.
//
// Rendered on the client only, after /api/price answers. The server-rendered page,
// which is what search engines read, carries the rupee price alone, so every
// country sees the same indexed price. Renders nothing until there is a real figure.

import { useEffect, useState } from 'react'

type Price = { inrPerMinute: number; currency: string | null; perMinute: number | null }

export default function LocalPrice({ minutes = 1 }: { minutes?: number }) {
  const [price, setPrice] = useState<Price | null>(null)

  useEffect(() => {
    let live = true
    fetch('/api/price')
      .then((r) => (r.ok ? r.json() : null))
      .then((p: Price | null) => { if (live) setPrice(p) })
      .catch(() => {})
    return () => { live = false }
  }, [])

  if (!price?.currency || price.perMinute == null || price.currency === 'INR') return null

  const amount = new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: price.currency,
    maximumFractionDigits: price.perMinute * minutes < 10 ? 2 : 0,
  }).format(price.perMinute * minutes)

  // Rupees are the price; this is a guide, and says so where it stands.
  return <span className="local-price"> (about {amount} at today’s rate)</span>
}
