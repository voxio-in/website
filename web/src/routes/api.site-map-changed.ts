// POST /api/site-map-changed {flow, url, mapVersion, oldHash, newHash} — a browser's page hash differs from
// its session's map (docs/MAP_STORAGE_PLAN.md §5–6). Answers 202 at once; the server checks the page itself
// and, if it really changed, publishes a new map version. Running calls keep the version they started with.

import { createFileRoute } from '@tanstack/react-router'

const MAX_BODY = 4_000

const cors = (origin: string | null) => ({
  'access-control-allow-origin': origin ?? '*',
  'access-control-allow-methods': 'POST, OPTIONS',
  'access-control-allow-headers': 'content-type',
  'access-control-max-age': '86400',
  vary: 'origin',
})

export const Route = createFileRoute('/api/site-map-changed')({
  server: {
    handlers: {
      OPTIONS: async ({ request }) => new Response(null, { status: 204, headers: cors(request.headers.get('origin')) }),
      POST: async ({ request }) => {
        const origin = request.headers.get('origin')
        const headers = cors(origin)
        const text = await request.text()
        if (text.length > MAX_BODY) return Response.json({ ok: false, reason: 'size' }, { status: 413, headers })
        let body: { flow?: unknown; url?: unknown; mapVersion?: unknown; oldHash?: unknown; newHash?: unknown }
        try {
          body = JSON.parse(text)
        } catch {
          return Response.json({ ok: false, reason: 'json' }, { status: 400, headers })
        }
        if (typeof body.flow !== 'string' || !body.flow) return Response.json({ ok: false, reason: 'flow' }, { status: 401, headers })
        const { acceptReport } = await import('#/server/sitemap/update.server')
        try {
          const out = await acceptReport({ flowKey: body.flow, origin, url: body.url, mapVersion: body.mapVersion, oldHash: body.oldHash, newHash: body.newHash, servedFrom: new URL(request.url).hostname })
          return Response.json(out, { status: out.ok ? 202 : out.reason === 'flow' ? 401 : 400, headers })
        } catch (err) {
          console.error('[site-map-changed]', err instanceof Error ? err.message : err)
          return Response.json({ ok: false, reason: 'server' }, { status: 500, headers })
        }
      },
    },
  },
})
