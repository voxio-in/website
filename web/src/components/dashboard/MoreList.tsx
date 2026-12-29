// Every long list in the dashboard: the first dozen, then a button that says how many there are.

import { useState, type ReactNode } from 'react'

import { num } from '#/lib/dashboard/format'

const FIRST = 12
const STEP = 24

/** The part of a list to draw, and the button that draws more of it (null once all of it shows). */
export function useMore<T>(list: T[], first = FIRST) {
  const [n, setN] = useState(first)
  const left = list.length - n
  return {
    shown: list.slice(0, n),
    more: left > 0 ? <button type="button" className="db-btn db-rows-more" onClick={() => setN(n + STEP)}>Show {Math.min(STEP, left)} more of {num(list.length)}</button> : null,
  }
}

export function MoreList<T>({ items, className = 'db-rows', first, as: As = 'ul', children }: {
  items: T[]; className?: string; first?: number; as?: 'ul' | 'div'; children: (item: T, i: number) => ReactNode
}) {
  const { shown, more } = useMore(items, first)
  return <><As className={className}>{shown.map(children)}</As>{more}</>
}

/** Rows whose words include everything typed, in any order. */
export function matching<T>(list: T[], q: string, words: (item: T) => string) {
  const want = q.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return want.length ? list.filter((x) => { const s = words(x).toLowerCase(); return want.every((w) => s.includes(w)) }) : list
}

/** Past this many, a list gets a search; below it, a search is clutter. */
export const SEARCH_FROM = 8
