// /api/talk/<code>/rtc/... : the call setup of a shared agent. Keys are added on the server.

import { createFileRoute } from '@tanstack/react-router'

const handle = async (request: Request, code: string, rest = '') => {
  const { relayShared } = await import('#/server/share/share.server')
  return relayShared(request, code, `/${rest}`)
}

export const Route = createFileRoute('/api/talk/$code/$')({
  server: {
    handlers: {
      GET: ({ request, params }) => handle(request, params.code, params._splat),
      POST: ({ request, params }) => handle(request, params.code, params._splat),
    },
  },
})
