// The menu down the side of one agent (or one VAD): joined groups, the open page filled in.
// On a phone it becomes one row that scrolls sideways.

import { useEffect, useRef, type ReactNode } from 'react'

export type SideGroup = { title?: string; items: ReactNode[] }

export function SideMenu({ label, groups, mini, at }: {
  label: string
  groups: SideGroup[]
  /** Icons only, with the name on hover: beside the canvas, which needs the width. */
  mini?: boolean
  /** The open page; when it changes the phone's row scrolls to it. */
  at: string
}) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const box = ref.current
    // By address first: the link marks itself active a moment after the page changes.
    const on = (at ? box?.querySelector<HTMLElement>(`a[href$="/${at}"]`) : null) ?? box?.querySelector<HTMLElement>('.is-active')
    if (box && on && box.scrollWidth > box.clientWidth) box.scrollTo({ left: on.offsetLeft - box.clientWidth / 2 + on.offsetWidth / 2 })
  }, [at])
  return (
    <nav ref={ref} className={`db-side${mini ? ' is-mini' : ''}`} aria-label={label}>
      {groups.map((g, i) => (
        <div key={g.title ?? i} className="db-side-group" role="group" aria-label={g.title}>
          {g.title && <span className="db-side-title">{g.title}</span>}
          {g.items}
        </div>
      ))}
    </nav>
  )
}
