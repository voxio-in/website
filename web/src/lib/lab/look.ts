// The agent's look picked on Dashboard → Web-nav lab (kept in localStorage 'vx-lab-look'), turned into the
// SDK's webActions options. Used by the lab site (/lab/*) and by demo links (/d/*), which store a copy.

export const LOOK_KEY = 'vx-lab-look'

/** VoxioAgents mint, a cool periwinkle beside it for acting, a warm apricot opposite it for asking. */
export const LOOK_COLOURS = { color: '#5ee6c8', cursorColor: '#5ee6c8', presentColor: '#5ee6c8', guidingColor: '#8b9cff', askingColor: '#ffb27a' }

/** Colours the lab used before the VoxioAgents mint set: a look still holding one is moved to the new default. */
const OLD_COLOURS: Record<string, string> = { color: '#6366f1', cursorColor: '#6366f1', presentColor: '#22c55e', guidingColor: '#6366f1', askingColor: '#f59e0b' }

/** The stored look, with the old default colours dropped (so the new defaults apply). */
export function readStoredLook(): Record<string, string | number> {
  let l: Record<string, string | number> = {}
  try { l = JSON.parse(localStorage.getItem(LOOK_KEY) ?? '{}') } catch { return {} }
  let moved = false
  for (const [k, old] of Object.entries(OLD_COLOURS)) {
    if (typeof l[k] === 'string' && (l[k] as string).toLowerCase() === old) { delete l[k]; moved = true }
  }
  if (moved) try { localStorage.setItem(LOOK_KEY, JSON.stringify(l)) } catch {}
  return l
}

/** "120" → 120, "50%" stays text (the SDK reads both). */
const numOrText = (v: unknown) => (typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v.trim()) ? Number(v) : String(v ?? '50%'))

/** `logo`: the site's logo, for "Starts from: the site logo" (none: the state marker). */
export function lookToWebActions(l: Record<string, string | number>, logo?: string) {
  return {
    indicator: l.indicator as 'pill' | 'island' | 'glow' | 'none' | undefined,
    position: l.position as 'bottom' | 'top' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | undefined,
    island: {
      draggable: l.drag !== 'off',
      captions: l.captions !== 'off',
      theme: (l.theme as 'dark' | 'light' | 'auto' | undefined) ?? 'dark',
      typing: l.typing !== 'off',
      suggestions: String(l.suggestions ?? 'B.Tech fees, Hostel fees, How do I apply?').split(',').map((x) => x.trim()).filter(Boolean),
    },
    cursor: l.cursor !== 'off',
    color: String(l.color ?? LOOK_COLOURS.color),
    cursorColor: String(l.cursorColor ?? LOOK_COLOURS.cursorColor),
    stateColors: { present: String(l.presentColor ?? LOOK_COLOURS.presentColor), guiding: String(l.guidingColor ?? LOOK_COLOURS.guidingColor), asking: String(l.askingColor ?? LOOK_COLOURS.askingColor) },
    labels: { ...(l.present ? { present: String(l.present) } : {}), ...(l.guiding ? { guiding: String(l.guiding) } : {}) },
    cursorHome:
      l.home === 'widget' ? 'widget' as const
      : l.home === 'logo' && logo ? { element: logo }
      : l.home === 'point' ? { x: numOrText(l.homeX), y: numOrText(l.homeY) }
      : 'bar' as const,
    cursorRest: l.rest === 'home' ? 'home' as const : 'stay' as const,
    // The action gate: "helper" behaves like the extension on a site that hasn't signed up.
    // Site map (SITE_KNOWLEDGE_PLAN 1.2): this server's own route, so the lab's pages land in the local DB.
    ...(typeof window === 'undefined' ? {} : { siteMap: `${window.location.origin}/api/site-map` }),
    // 5.2: what she does on a site she doesn't know; "Site data: none" hides what VoxioAgents knows (the map is still recorded)
    ...(['together', 'narrate', 'quiet', 'off', 'map'].includes(String(l.explore)) ? { explore: l.explore as 'together' | 'narrate' | 'quiet' | 'off' | 'map' } : {}),
    ...(l.siteData === 'none' ? { siteKnowledge: false } : {}),
    gate: l.gate === 'helper' ? { mode: 'helper' as const } : l.gate === 'tap' ? { mode: 'native' as const, confirm: 'tap' as const } : { mode: 'native' as const },
    onUserInput: {
      mode: l.onInput === 'full-control' ? 'isolated' : (l.onInput as 'wait' | 'ask' | 'ignore' | 'stop' | 'focused' | 'hard-focused' | 'isolated' | undefined) ?? 'wait',
      fullControl: l.onInput === 'full-control',
      ...(Number(l.waitMs) >= 0 && l.waitMs !== undefined ? { waitMs: Number(l.waitMs) } : {}),
      ...(Number(l.maxWaitMs) > 0 ? { maxWaitMs: Number(l.maxWaitMs) } : {}),
      // The lab's own test log is never "the visitor touching the page".
      ignoreInside: '[data-voxio-ignore]',
    },
  }
}
