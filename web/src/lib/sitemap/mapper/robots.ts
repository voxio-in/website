// robots.txt per RFC 9309: groups by user-agent (most specific product token wins, else "*"),
// longest matching rule wins, Allow wins a tie, "*" and "$" wildcards, paths match case-sensitively.
// Crawl-delay is not in the RFC but is honoured when present.

export type Rule = { allow: boolean; path: string; re: RegExp }
export type Robots = { rules: Rule[]; sitemaps: string[]; crawlDelay?: number; status: 'parsed' | 'missing' | 'unreachable' }

const toRegex = (path: string) => {
  const anchored = path.endsWith('$')
  const body = (anchored ? path.slice(0, -1) : path)
    .split('*')
    .map((p) => p.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
    .join('.*')
  return new RegExp('^' + body + (anchored ? '$' : ''))
}

/** `agent` is our product token ("voxiobot"). */
export function parseRobotsTxt(text: string, agent = 'voxiobot'): Robots {
  type Group = { agents: string[]; rules: Rule[]; crawlDelay?: number }
  const groups: Group[] = []
  const sitemaps: string[] = []
  let current: Group | null = null
  let lastWasAgent = false
  // RFC: parse at least 500 KiB.
  for (const raw of text.slice(0, 512_000).split(/\r\n|\r|\n/)) {
    const line = raw.replace(/#.*/, '').trim()
    const at = line.indexOf(':')
    if (at < 0) continue
    const key = line.slice(0, at).trim().toLowerCase()
    const val = line.slice(at + 1).trim()
    if (key === 'sitemap') {
      if (val) sitemaps.push(val)
      continue
    }
    if (key === 'user-agent') {
      if (!lastWasAgent || !current) {
        current = { agents: [], rules: [] }
        groups.push(current)
      }
      current.agents.push(val.toLowerCase())
      lastWasAgent = true
      continue
    }
    lastWasAgent = false
    if (!current) continue
    if ((key === 'allow' || key === 'disallow') && val) {
      let path = val
      try {
        path = encodeURI(decodeURI(val))
      } catch {}
      current.rules.push({ allow: key === 'allow', path, re: toRegex(path) })
    } else if (key === 'crawl-delay' && Number(val) > 0) current.crawlDelay = Math.min(Number(val), 30)
  }
  const ours = groups.filter((g) => g.agents.some((a) => a !== '*' && agent.startsWith(a.replace(/\/.*/, ''))))
  const chosen = ours.length ? ours : groups.filter((g) => g.agents.includes('*'))
  // Several groups for the same agent are merged (RFC 2.2.1).
  return {
    rules: chosen.flatMap((g) => g.rules),
    sitemaps,
    crawlDelay: chosen.find((g) => g.crawlDelay)?.crawlDelay,
    status: 'parsed',
  }
}

/** RFC 2.3.1.3: robots.txt 4xx → everything allowed; 5xx or unreachable → nothing allowed. */
export function robotsFromStatus(status: number): Robots {
  if (status >= 400 && status < 500) return { rules: [], sitemaps: [], status: 'missing' }
  return { rules: [{ allow: false, path: '/', re: /^\// }], sitemaps: [], status: 'unreachable' }
}

/** Path plus query, as robots rules match it. */
export function allowed(robots: Robots, url: string): boolean {
  const u = new URL(url)
  const target = u.pathname + u.search
  if (target === '/robots.txt') return true
  let best: Rule | null = null
  for (const r of robots.rules) {
    if (!r.re.test(target)) continue
    if (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow && !best.allow)) best = r
  }
  return !best || best.allow
}
