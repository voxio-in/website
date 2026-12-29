/* The SDK's two setup requests, sent to /api/rtc-proxy instead of the voice
   server, which adds the account key there. The placeholder key and its
   headers never leave this site. Used by the avatar rooms (lib/useRoom.ts, and
   WebActionRoom with a face). */
export function proxyFetch(sessionId: string): typeof fetch {
  return (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    const op = url.endsWith('/rtc/ice-servers') ? 'ice' : url.endsWith('/rtc/offer/audio') ? 'offer' : null
    if (!op) return Promise.reject(new Error(`Unexpected request: ${url}`))
    const q = new URLSearchParams({ op, session: sessionId })
    return fetch(`/api/rtc-proxy?${q}`, {
      method: init?.method ?? 'GET',
      headers: op === 'offer' ? { 'content-type': 'application/json' } : undefined,
      body: init?.body,
    })
  }
}
