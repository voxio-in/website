// Fetch on demand: a page the map knows only from a link (or by its template) is read at question time,
// so a big site's unfetched pages still answer ("B.Tech CSE fees" → the CSE page, read now). One page,
// raw HTML, no LLM. `fetchHtml` is injected (tests pass a mock; the server passes fetch).

import type { Location } from './locate.ts'
import { analyzePage } from './page.ts'

export type FetchHtml = (url: string) => Promise<string | null>

/** A plain fetch: same host only, HTML only, 8 s, 2 MB. */
export function httpFetchHtml(userAgent = 'Mozilla/5.0 (compatible; VoxioBot/1.0; +https://voxio.in/bot)'): FetchHtml {
  return async (url) => {
    try {
      const res = await fetch(url, { headers: { 'user-agent': userAgent, accept: 'text/html,application/xhtml+xml' }, redirect: 'follow', signal: AbortSignal.timeout(8000) })
      if (!res.ok || !/html/i.test(res.headers.get('content-type') ?? '')) return null
      if (new URL(res.url || url).hostname !== new URL(url).hostname) return null
      const text = await res.text()
      return text.length > 2_000_000 ? text.slice(0, 2_000_000) : text
    } catch {
      return null
    }
  }
}

/** The sections of `like.url`, read now. Place fields (menu path, page type, template) come from `like`. */
export async function readPage(like: Location, fetchHtml: FetchHtml, idPrefix = 'D'): Promise<Location[]> {
  const html = await fetchHtml(like.url)
  if (!html) return []
  const info = analyzePage(html, like.url)
  if (info.shell || info.challenge) return []
  const title = info.h1 || info.title || like.title
  return info.sections
    .filter((s) => s.region === 'main' || s.region === 'aside')
    .filter((s) => s.lines.length)
    .map((s, i) => ({
      id: `${idPrefix}${i}`,
      kind: 'section' as const,
      url: like.url,
      title,
      pageType: like.pageType,
      ...(like.template ? { template: like.template } : {}),
      navPath: like.navPath,
      headingPath: s.headingPath,
      heading: s.heading,
      state: s.state,
      anchors: s.anchors,
      contains: s.kinds,
      summary: s.lines.slice(0, 4).join(' · ').slice(0, 400),
      actions: s.actions.slice(0, 8),
      docs: s.docLinks.slice(0, 20),
      ...(info.lang ? { lang: info.lang } : {}),
      terms: [like.title, ...s.lines.slice(0, 60)].join('\n').slice(0, 4000),
    }))
}
