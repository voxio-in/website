// URL hygiene for the site mapper: one spelling per page, traps refused, junk skipped.
// Pure (no fetch, no server imports) so the tests run it directly.

/** Query keys that never change what a page shows (tracking, sessions, cache busters). */
const TRACKING = /^(utm_\w+|fbclid|gclid|gbraid|wbraid|dclid|msclkid|mc_[ce]id|_ga|_gl|yclid|igshid|ref_src|spm|sessionid|session_id|sid|phpsessid|jsessionid|aspsessionid\w*|cfid|cftoken|_hs\w+|hsctatracking|cb|_|timestamp)$/i

/** Query keys that sort, filter or page a listing: the same items again (faceted crawl traps). */
export const FACET = /^(sort|sortby|sort_by|order|orderby|dir|direction|filter\w*|f|facet\w*|view|display|layout|limit|per_page|perpage|pagesize|page_size|price\w*|min_\w+|max_\w+|color|colour|size|brand|tag|tags|rating|availability|in_stock|q|query|s|search|keyword|keywords|lang|currency|variant|add-to-cart|add_to_wishlist|replytocom|month|year|day|date|week|calendar\w*|ical|tribe\w*|eventdisplay)$/i

/** Paths never worth mapping for a visitor (accounts, carts, feeds, admin, assets). */
const JUNK_PATH = /\/(wp-admin|wp-login\.php|wp-json|xmlrpc\.php|feed|rss|atom|trackback|cart|basket|checkout|my-account|account\/(?!register)|login|logout|signin|sign-in|signout|register\/confirm|cdn-cgi|admin|cgi-bin|print|amp)(\/|$)|\/(page\/\d+\/)?comment-page-\d+/i
const ASSET = /\.(css|js|mjs|map|json|xml|txt|ico|png|jpe?g|gif|webp|avif|svg|bmp|tiff?|woff2?|ttf|otf|eot|mp[34]|m4a|wav|ogg|webm|mov|avi|zip|rar|7z|gz|tar|exe|dmg|apk|iso)$/i
/** Documents a visitor may be sent to: recorded as locations, not crawled as pages. */
export const DOCUMENT = /\.(pdf|docx?|xlsx?|pptx?|odt|ods|csv|rtf)$/i
/** Stale copies kept online: /fees-old, /index-copy, /backup/, /_old/. */
const STALE_COPY = /(^|[\/_-])(old+|copy|backup|bak|draft|test|temp|tmp|archive[sd]?|deprecated)([\/_.-]|$)|-\d{8,}$/i

export const hostOf = (u: string | URL) => (typeof u === 'string' ? new URL(u) : u).hostname.toLowerCase().replace(/^www\./, '')

/** Same site: the same host, ignoring www. Subdomains are other sites (admissions.x.edu is linked, not crawled). */
export const sameSite = (a: string | URL, b: string | URL) => hostOf(a) === hostOf(b)

/**
 * The one spelling of a URL: lower-case host, no www difference, no fragment, no default port,
 * no tracking keys, sorted query, no trailing slash (except "/"), "index.html" dropped.
 * Returns null for anything that is not http(s).
 */
export function normalizeUrl(href: string, base?: string | URL): string | null {
  let u: URL
  try {
    u = new URL(href.trim(), base)
  } catch {
    return null
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return null
  u.hash = ''
  u.username = ''
  u.password = ''
  u.hostname = u.hostname.toLowerCase()
  const keep = [...u.searchParams].filter(([k]) => !TRACKING.test(k)).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
  u.search = keep.length ? '?' + keep.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&') : ''
  let path = u.pathname.replace(/\/{2,}/g, '/').replace(/\/(index|default)\.(html?|php|aspx?)$/i, '/')
  // Collapse ./ and ../ that some CMSs leave in links (URL already resolves most).
  if (path.length > 1) path = path.replace(/\/+$/, '')
  u.pathname = path || '/'
  return u.toString()
}

/** The key a page is stored under: host without www + path + query. */
export function pageKey(url: string): string {
  const u = new URL(url)
  return hostOf(u) + (u.pathname === '/' ? '/' : u.pathname) + u.search
}

export type Skip = 'asset' | 'document' | 'junk' | 'facet' | 'trap' | 'stale-copy' | 'offsite'

/**
 * Why a URL should not be fetched as a page, or null to fetch it. `origin` is the site being mapped.
 * Documents return 'document' (recorded, not fetched). Listing pagination (?page=2) is allowed:
 * the frontier caps it per template.
 */
export function skipReason(url: string, origin: string): Skip | null {
  const u = new URL(url)
  const path = decodeURIComponentSafe(u.pathname)
  // Documents count wherever they are hosted (S3WaaS keeps uploads on a CDN host).
  if (DOCUMENT.test(path)) return 'document'
  if (!sameSite(u, origin)) return 'offsite'
  if (ASSET.test(path)) return 'asset'
  if (JUNK_PATH.test(path + '/')) return 'junk'
  if (trap(u)) return 'trap'
  const keys = [...u.searchParams.keys()]
  if (keys.some((k) => FACET.test(k))) return 'facet'
  if (STALE_COPY.test(path)) return 'stale-copy'
  return null
}

const decodeURIComponentSafe = (s: string) => {
  try {
    return decodeURIComponent(s)
  } catch {
    return s
  }
}

/** Infinite URL spaces: repeated segments, calendars, very deep or very long URLs, many parameters. */
export function trap(u: URL): boolean {
  const segs = u.pathname.split('/').filter(Boolean)
  if (segs.length > 10 || u.href.length > 300 || [...u.searchParams.keys()].length > 4) return true
  const counts = new Map<string, number>()
  for (const s of segs) counts.set(s, (counts.get(s) ?? 0) + 1)
  if ([...counts.values()].some((n) => n >= 3)) return true
  // /calendar/2031/07/ , /events/2026-11-01 , ?date=… beyond a sane window
  const years = [...u.pathname.matchAll(/(?:^|\D)((?:19|20)\d{2})(?:\D|$)/g)].map((m) => Number(m[1]))
  const now = new Date().getUTCFullYear()
  if (/calendar|events?|agenda|schedule/i.test(u.pathname) && years.some((y) => y < now - 1 || y > now + 1)) return true
  return false
}

/** A path's tokens with ids, dates, hashes and long slugs generalised: the template key's raw form. */
export function shapeOf(segment: string): string {
  const s = decodeURIComponentSafe(segment).toLowerCase()
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(s)) return ':uuid'
  if (/^[0-9a-f]{16,}$/.test(s)) return ':hash'
  if (/^(19|20)\d{2}([-_]\d{1,2}){0,2}$/.test(s)) return ':date'
  if (/^\d+$/.test(s)) return ':n'
  if (/^\d[\w-]*\d$/.test(s) && /\d{3,}/.test(s)) return ':id'
  if (/^[\w-]+\.(html?|php|aspx?)$/.test(s)) return shapeOf(s.replace(/\.\w+$/, ''))
  return s
}
