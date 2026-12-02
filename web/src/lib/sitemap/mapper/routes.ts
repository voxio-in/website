// Routes to a place, each with two scores (the user's design, 2026-11-16):
// - fast: how quickly it gets there (page loads and actions).
// - intuitive: how little the screen moves. A person who sees the menu open and the page change a little keeps the
//   map of the site in their head; a page that jumps to the footer, or a page they never saw a link to, loses them.
// Worked out from a stored map's menus (by where they sit), the home page's own links, and each place's url and its
// tab / accordion clicks. Pure: no DOM, no I/O.

import type { Location } from './locate.ts'
import type { MenuNode } from './page.ts'
import { pageKey } from './url.ts'

export type RouteStep =
  | { do: 'open_menu'; name: string }
  | { do: 'click'; name: string }
  | { do: 'home' }
  | { do: 'scroll' }
  | { do: 'scroll_footer' }
  | { do: 'type'; text: string }
  | { do: 'pick'; name: string }
  | { do: 'navigate'; url: string }

/** menu: the top menu. home: a banner or tile on the home page. */
export type Way = 'menu' | 'home' | 'search' | 'footer' | 'link'

export type Route = {
  way: Way
  steps: RouteStep[]
  /** 0–100, higher is quicker. */
  fast: number
  /** 0–100, higher moves the screen less. */
  intuitive: number
}

/** A site menu as stored. Region 'home' is the home page's own links (banners, tiles), kept beside the menus. */
export type Menu = { region: string; nodes: MenuNode[]; pages?: number }

/** One page whatever its trailing slash ("/brand/audi" and "/brand/audi/"). */
const slashless = (k: string) => (k.length > 1 && k.endsWith('/') ? k.slice(0, -1) : k)
const same = (url: string, key: string) => slashless(pageKey(url)) === slashless(key)

/** How much each step moves the screen (the intuitive score's cost). */
const MOVE: Record<RouteStep['do'], number> = {
  open_menu: 1, // the menu drops down where they are looking
  click: 1, // something on screen, or in the menu just opened
  pick: 1, // a suggestion under the box
  home: 1.5, // the logo: everyone knows where it goes
  type: 3.5, // their eyes leave the page for a box, their words and a list (faster than browsing, less intuitive: the user)
  scroll: 1.5, // a little way down the page they are on
  scroll_footer: 5, // the whole page slides away
  navigate: 7, // a page they never saw a link to (worse than the footer, where they at least see the link)
}
/** Seconds-ish each step takes (the fast score's cost). A page load is the slow part. */
const TIME: Record<RouteStep['do'], number> = { open_menu: 0.5, click: 1, pick: 1, home: 2, type: 1.5, scroll: 0.5, scroll_footer: 1, navigate: 2 }

const LEGAL = /privacy|terms|refund|return|shipping|policy|policies|cookie|disclaimer|copyright|©/i

/**
 * Where a menu sits, as a person sees it. A sidebar "aside" on every page that carries the policy links is the
 * footer, whatever the markup calls it (IDE Graphics' brand list sits there, beside the refund policy).
 */
export function menuPlace(m: Menu): 'top' | 'side' | 'footer' | 'home' {
  if (m.region === 'home') return 'home'
  if (m.region === 'footer') return 'footer'
  const labels = (function all(ns: MenuNode[]): string[] {
    return ns.flatMap((n) => [n.label, ...all(n.children)])
  })(m.nodes)
  if (labels.filter((l) => LEGAL.test(l)).length >= 2) return 'footer'
  return m.region === 'aside' ? 'side' : 'top'
}

/** The label path to `url` in one menu ("Brands", "Audi"), with its position among the menu's links. */
function pathIn(nodes: MenuNode[], key: string, trail: string[] = [], seen = { n: 0 }): { path: string[]; at: number } | null {
  for (const n of nodes) {
    const t = [...trail, n.label]
    if (n.url) {
      seen.n++
      try {
        if (same(n.url, key)) return { path: t, at: seen.n }
      } catch {
        // a menu entry that is not a URL
      }
    }
    const deeper = pathIn(n.children, key, t, seen)
    if (deeper) return deeper
  }
  return null
}

/** The shortest path to `url` in the menus at these places. */
function menuPath(menus: Menu[], key: string, places: ReturnType<typeof menuPlace>[]): { path: string[]; at: number } | null {
  let best: { path: string[]; at: number } | null = null
  // A menu on a few pages only (a shop's filter sidebar on its collection pages) is not there from wherever they are
  const most = Math.max(1, ...menus.filter((m) => m.region !== 'home').map((m) => m.pages ?? 1))
  for (const m of menus) {
    if (!places.includes(menuPlace(m))) continue
    if (m.region !== 'home' && (m.pages ?? most) < most * 0.3) continue
    const p = pathIn(m.nodes, key)
    if (p && (!best || p.path.length < best.path.length)) best = p
  }
  return best
}

const SEARCH = /search|looking for|find (your|a|it)|खोज/i

/** Does the site have a search box on every page: a header form named search, or a search entry in the top menu? */
export function siteHasSearch(locations: Location[], menus: Menu[] = []): boolean {
  if (menus.some((m) => menuPlace(m) === 'top' && m.nodes.some((n) => SEARCH.test(n.label)))) return true
  return locations.some(
    (l) => l.everyPage && (l.actions.some((a) => a.role === 'form' && SEARCH.test(a.name)) || /Form:[^\n]*\b(search|find)\b/i.test(l.summary)),
  )
}

/**
 * The words to type into the site's search for a place: its page's name (a site search finds pages and products, not a
 * question on its FAQ), without the site name a title carries ("FAQ – IDE Graphics").
 */
function searchText(loc: Location): string {
  const name = (loc.title || loc.navPath.at(-1) || '').split(/\s[|–—-]\s/)[0]!.replace(/[+›»→]+$/, '').trim()
  return name.slice(0, 60)
}

/**
 * The home page's own links (banners, tiles, "Explore Curvv"), as a stored menu: region 'home', in page order, one per
 * address. Labels that say nothing ("link", "View Graphics →") give way to a named link to the same page.
 */
export function homeMenu(links: { url: string; label: string; region: string }[], max = 120): Menu {
  const vague = (l: string) => !l.trim() || /^(link|view|explore|shop|see|more|read more|view graphics|learn more|click here)\b\W*$/i.test(l.trim().replace(/[→›»]+$/, '').trim())
  const byUrl = new Map<string, string>()
  for (const l of links) {
    if (l.region !== 'main') continue
    const label = l.label.replace(/\s+/g, ' ').replace(/\s*[→›»]+$/, '').trim().slice(0, 80)
    const had = byUrl.get(l.url)
    if (had === undefined || (vague(had) && !vague(label))) byUrl.set(l.url, label)
    if (byUrl.size >= max) break
  }
  return { region: 'home', nodes: [...byUrl].filter(([, label]) => !vague(label)).map(([url, label]) => ({ label, url, children: [] })) }
}

/** Links further down the home page than this are a scroll away. */
const HOME_FOLD = 6

function score(steps: RouteStep[], way: Way): Pick<Route, 'fast' | 'intuitive'> {
  // Every way ends in a page load but the direct link, which is one already
  const time = steps.reduce((s, x) => s + TIME[x.do], 0) + (way === 'link' ? 0 : 2)
  const move = steps.reduce((s, x) => s + MOVE[x.do], 0)
  return { fast: Math.max(0, Math.round(100 - time * 10)), intuitive: Math.max(0, Math.round(100 - move * 10)) }
}

/** Every way to reach `loc` that the map supports, each scored. The direct link is always there. */
export function routesFor(loc: Location, menus: Menu[], opts: { search: boolean }): Route[] {
  const routes: Route[] = []
  let key: string
  try {
    key = pageKey(loc.url)
  } catch {
    return routes
  }
  // Tabs or accordions to open once on the page: the same at the end of every route
  const after: RouteStep[] = loc.state.map((s) => ({ do: 'click', name: s.name }))
  const add = (way: Way, steps: RouteStep[]) => routes.push({ way, steps: [...steps, ...after], ...score([...steps, ...after], way) })

  if (loc.kind !== 'offsite' && loc.kind !== 'document') {
    const top = menuPath(menus, key, ['top', 'side'])
    if (top) add('menu', [...top.path.slice(0, -1).map((name): RouteStep => ({ do: 'open_menu', name })), { do: 'click', name: top.path.at(-1)! }])
    const home = menuPath(menus, key, ['home'])
    if (home) add('home', [{ do: 'home' }, ...(home.at > HOME_FOLD ? [{ do: 'scroll' } as RouteStep] : []), { do: 'click', name: home.path.at(-1)! }])
    const text = searchText(loc)
    if (opts.search && text) add('search', [{ do: 'type', text }, { do: 'pick', name: text }])
    const foot = menuPath(menus, key, ['footer'])
    if (foot) add('footer', [{ do: 'scroll_footer' }, { do: 'click', name: foot.path.at(-1)! }])
  }
  add('link', [{ do: 'navigate', url: loc.url }])
  return routes
}

/**
 * The route to take and the quick one, if different. Intuitive by default (the visitor follows it on screen);
 * on a tie, the faster. The fast one is offered only when it is clearly quicker.
 */
export function chooseRoutes(routes: Route[]): { go: Route; quick?: Route } | null {
  if (!routes.length) return null
  const go = [...routes].sort((a, b) => b.intuitive - a.intuitive || b.fast - a.fast)[0]!
  const quick = [...routes].sort((a, b) => b.fast - a.fast || b.intuitive - a.intuitive)[0]!
  return quick !== go && quick.fast - go.fast >= 15 ? { go, quick } : { go }
}

/** One route as the actions she sends ('click "Brands > Audi"'), with its way and scores. */
export function sayRoute(r: Route): string {
  // Menus on the way go into one click path ("Brands > Audi"): the hands open each menu, as a person would
  let menu: string[] = []
  const parts = r.steps.flatMap((s) => {
    switch (s.do) {
      case 'open_menu':
        menu.push(s.name)
        return []
      case 'click': {
        const target = [...menu, s.name].join(' > ')
        menu = []
        return `click "${target}"`
      }
      case 'home':
        return 'go to the home page (the logo) if not on it'
      case 'scroll':
        return 'scroll down a little'
      case 'scroll_footer':
        return 'scroll to the footer'
      case 'type':
        return `type "${s.text}" in the site search`
      case 'pick':
        return `pick "${s.name}" from its suggestions`
      case 'navigate':
        return `navigate to ${new URL(s.url).pathname || '/'}`
    }
  })
  return `${parts.join(', then ')} [${r.way}; intuitive ${r.intuitive}, fast ${r.fast}]`
}
