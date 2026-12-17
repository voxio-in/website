import { getRequest } from '@tanstack/react-start/server'

/** This site's address as the visitor typed it, also behind the proxy. */
export function siteOrigin(): string {
  const h = getRequest().headers
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3000'
  const proto = h.get('x-forwarded-proto') ?? (/^(localhost|127\.)/.test(host) ? 'http' : 'https')
  return `${proto}://${host}`
}
