// GET /api/price — the per-minute avatar price, plus the visitor's local currency
// when we can tell it. See server/pricing.ts for why the rupee figure always wins.

import { createFileRoute } from '@tanstack/react-router'

import { PRICES_SHOWN } from '#/lib/price'
import { clientIp, localPrice } from '#/server/pricing'

export const Route = createFileRoute('/api/price')({
  server: {
    handlers: {
      GET: async ({ request }) =>
        !PRICES_SHOWN ? new Response(null, { status: 404 }) : Response.json(await localPrice(clientIp(request)), {
          // Varies by visitor, so no shared cache may keep one person's answer.
          headers: { 'cache-control': 'private, max-age=3600' },
        }),
    },
  },
})
