// POST /api/site-map {flow, page, nav?} — the SDK reports one page it saw (docs/SITE_KNOWLEDGE_PLAN.md 1.2–1.5).
// Called from any website the agent runs on: CORS is open, no cookies. The flow key says which account
// the page belongs to; the site is the request's Origin, never a field in the body.

import { createFileRoute } from '@tanstack/react-router'

const MAX_BODY = 64_000

const cors = (origin: string | null) => ({
  'access-control-allow-origin': origin ?? '*',
  'access-control-allow-methods': 'POST, OPTIONS',
  'access-control-allow-headers': 'content-type',
  'access-control-max-age': '86400',
  vary: 'origin',
})

export const Route = createFileRoute('/api/site-map')({
  server: {
    handlers: {
      OPTIONS: async ({ request }) => new Response(null, { status: 204, headers: cors(request.headers.get('origin')) }),
      POST: async ({ request }) => {
        const origin = request.headers.get('origin')
        const headers = cors(origin)
        const text = await request.text()
        if (text.length > MAX_BODY) return Response.json({ ok: false, reason: 'size' }, { status: 413, headers })
        let body: { flow?: unknown; page?: unknown; nav?: unknown }
        try {
          body = JSON.parse(text)
        } catch {
          return Response.json({ ok: false, reason: 'json' }, { status: 400, headers })
        }
        if (typeof body.flow !== 'string' || !body.flow) return Response.json({ ok: false, reason: 'flow' }, { status: 401, headers })
        const { report } = await import('#/server/sitemap/store.server')
        try {
          const out = await report({ flowKey: body.flow, origin, page: body.page, nav: body.nav, servedFrom: new URL(request.url).hostname })
          return Response.json(out, { status: out.ok ? 200 : out.reason === 'flow' ? 401 : 400, headers })
        } catch (err) {
          console.error('[site-map]', err instanceof Error ? err.message : err)
          return Response.json({ ok: false, reason: 'server' }, { status: 500, headers })
        }
      },
    },
  },
})
