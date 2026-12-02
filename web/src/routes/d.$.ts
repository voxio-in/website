// /d/<code>/... — a public demo link: one of the sample sites (demo-sites/) with the web-nav agent on it.
// Made by an admin on Dashboard → Web-nav lab, live until its expiry. No login: the code is the access.
//
//   /d/<code>/...                 the site's pages, assets and APIs
//   /d/<code>/__voxio.js          the SDK's script-tag build
//   /d/<code>/__voice/rtc/...     the voice relay: forwards to the voice server with the link creator's
//                                 account key (user_api_key), so that key never reaches the page

import { createFileRoute } from '@tanstack/react-router'

import { db, withDb } from '#/server/db'

const expired = () => new Response(
  '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Link expired</title>'
  + '<body style="font:16px/1.5 system-ui;display:grid;place-items:center;min-height:90vh;margin:0;background:#0b1214;color:#d8f5ee">'
  + '<div style="text-align:center;padding:16px"><h1 style="color:#5ee6c8">This demo link has expired</h1><p>Ask the person who shared it for a new one.</p></div>',
  { status: 410, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } })


async function handle(request: Request): Promise<Response> {
  const url = new URL(request.url)
  const m = url.pathname.match(/^\/d\/([A-Za-z0-9]+)(\/.*)?$/)
  if (!m) return new Response('Not found', { status: 404 })
  const [, code, rest] = m
  if (rest === undefined) return Response.redirect(`${url.origin}/d/${code}/`, 302)
  const { liveLink, serveDemoSite, sdkScript, voiceOrigin } = await import('#/server/demo-sites/sites.server')
  const link = await liveLink(code!)
  if (!link) return expired()

  if (rest === '/__voxio.js') {
    return new Response(new Uint8Array(await sdkScript()), { headers: { 'content-type': 'text/javascript', 'cache-control': 'public, max-age=300' } })
  }

  if (rest.startsWith('/__voice/')) {
    const path = rest.slice('/__voice'.length)
    if (!/^\/rtc\/(ice-servers|offer\/audio|offer\/supervisor)$/.test(path)) return new Response('Unknown request', { status: 404 })
    const base = voiceOrigin()
    const owner = await withDb(() => db.user.findUnique({ where: { id: link.createdById }, select: { apiKey: true } }))
    if (!base || !owner?.apiKey) return Response.json({ detail: 'The voice server is not connected.' }, { status: 503 })
    const headers: Record<string, string> = { flow_api_key: link.flowKey, user_api_key: owner.apiKey }
    const ct = request.headers.get('content-type')
    if (ct) headers['content-type'] = ct
    let body: string | undefined
    if (request.method === 'POST') {
      body = await request.text()
      if (body.length > 200_000) return new Response('Too large', { status: 413 })
    }
    const res = await fetch(`${base}${path}`, { method: request.method, headers, body, signal: AbortSignal.timeout(20_000) })
    return new Response(await res.text(), { status: res.status, headers: { 'content-type': res.headers.get('content-type') ?? 'application/json', 'cache-control': 'no-store' } })
  }

  return serveDemoSite(link, rest, url.search, request.method, url.origin)
}

export const Route = createFileRoute('/d/$')({
  server: { handlers: { GET: ({ request }) => handle(request), POST: ({ request }) => handle(request) } },
})
