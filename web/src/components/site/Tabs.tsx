// A connected row of choices: the chosen one turns dark and fully round.

import { useEffect, useRef } from 'react'

import { calm } from '#/lib/motion'

export default function Tabs<T extends string>({ label, options, value, onChange }: {
  label: string
  options: readonly { id: T; name: string }[]
  value: T
  onChange: (id: T) => void
}) {
  const row = useRef<HTMLDivElement>(null)

  // Where the names are one row to swipe along, keep the chosen one in view.
  useEffect(() => {
    const el = row.current
    const on = el?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!el || !on || el.scrollWidth <= el.clientWidth) return
    el.scrollTo({ left: on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' })
  }, [value])

  return (
    <div className="vx-tabs" role="group" aria-label={label} ref={row}>
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={o.id === value} onClick={() => onChange(o.id)}>{o.name}</button>
      ))}
    </div>
  )
}
