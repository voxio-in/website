// Site knowledge for a call and for its owner (docs/SITE_KNOWLEDGE_PLAN.md 2.3, 3.1, 6.2).
//
// POST {flow, domain}          → the voice server, once per web session: the site's map and checked facts
//                                 (public + this flow's account) and how mapping is going. Flow key auth.
// POST {flow, prepare, domain?} → "map first" (5.1): start mapping the site if it is listed in the flow's
//                                 site-domains (or owned, or the local lab); returns running | ready | started.
// POST {crawl: domain, max?}   → signed-in account: read the site's public pages for facts. Only for a
//                                 domain the account's agent already runs on, or one it owns (verified).
// POST {claim: domain}         → signed-in account: a token to put in a meta tag or DNS TXT record.
// POST {verify: domain}        → checks it; a verified owner gets the native tier and the aggregate report.
// POST {report: domain}        → verified owner: totals of what visitors asked (never one visitor's session).

import { createFileRoute } from '@tanstack/react-router'

const json = (body: unknown, status = 200, origin?: string | null) =>
  Response.json(body, {
    status,
    headers: { 'cache-control': 'no-store', ...(origin ? { 'access-control-allow-origin': origin, vary: 'origin' } : {}) },
  })

export const Route = createFileRoute('/api/site-knowledge')({
  server: {
    handlers: {
      // The page's SDK starts "map first" mapping from the visitor's browser (text/plain: no preflight needed).
      OPTIONS: async ({ request }) =>
        new Response(null, { status: 204, headers: { 'access-control-allow-origin': request.headers.get('origin') ?? '*', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type', vary: 'origin' } }),
      POST: async ({ request }) => {
        let body: Record<string, unknown>
        try {
          body = JSON.parse((await request.text()).slice(0, 10_000)) as Record<string, unknown>
        } catch {
          return json({ ok: false, reason: 'json' }, 400)
        }
        const k = await import('#/server/sitemap/knowledge.server')
        try {
          const servedFrom = new URL(request.url).hostname
          if (typeof body.flow === 'string' && body.prepare === true) {
            // The page's SDK names no domain: it is the request's Origin. The voice server sends `domain`.
            const domain = typeof body.domain === 'string' ? body.domain : request.headers.get('origin') ?? ''
            return json(await k.prepare(body.flow, domain, servedFrom), 200, request.headers.get('origin'))
          }
          if (typeof body.flow === 'string' && typeof body.domain === 'string' && typeof body.where === 'string') {
            const out = await k.wherePlaces(body.flow, body.domain, body.where, Number.isInteger(body.version) ? (body.version as number) : undefined)
            return json(out, out.ok ? 200 : 404)
          }
          if (typeof body.flow === 'string' && body.hashes === true) {
            // The page's SDK: the map version a session pins, and each page's browser hash (docs/MAP_STORAGE_PLAN.md §5).
            const origin = request.headers.get('origin')
            return json(await k.mapHashes(body.flow, typeof body.domain === 'string' ? body.domain : origin ?? '', servedFrom), 200, origin)
          }
          if (typeof body.flow === 'string' && typeof body.domain === 'string') {
            const out = await k.forCall(body.flow, body.domain)
            return json(out, out.ok ? 200 : 404)
          }
          const { currentUser } = await import('#/server/session.server')
          const user = await currentUser()
          if (!user) return json({ ok: false, reason: 'login' }, 401)
          if (typeof body.crawl === 'string') return json(await k.startCrawl(user.id, body.crawl, Number(body.max) || undefined))
          if (typeof body.claim === 'string') return json(await k.claim(user.id, body.claim))
          if (typeof body.verify === 'string') return json(await k.verify(user.id, body.verify))
          if (typeof body.report === 'string') return json(await k.ownerReport(user.id, body.report))
          return json({ ok: false, reason: 'unknown' }, 400)
        } catch (err) {
          console.error('[site-knowledge]', err instanceof Error ? err.message : err)
          return json({ ok: false, reason: 'server' }, 500)
        }
      },
    },
  },
})
