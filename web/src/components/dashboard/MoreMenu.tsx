// The one menu behind a button: "More" on a row, the signed-in person, filters that need a list.
// It opens inside the dashboard root, so it keeps the dashboard's colours.

import { Link } from '@tanstack/react-router'
import { EllipsisIcon } from 'lucide-react'
import { createContext, useContext, useState, type ReactNode } from 'react'

import { Popover, PopoverContent, PopoverTrigger } from '@/components/base-ui/popover'

const Close = createContext<() => void>(() => {})

export function MoreMenu({ label, trigger, children, align = 'end', className = 'db-gbtn is-icon' }: {
  /** What the button does, for people who can't see it. */
  label: string
  trigger?: ReactNode
  children: ReactNode
  align?: 'start' | 'end'
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const [root, setRoot] = useState<HTMLElement | null>(null)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" className={className} aria-label={label} title={trigger ? undefined : label}
          ref={(el) => setRoot((r) => r ?? el?.closest<HTMLElement>('.db') ?? null)}>
          {trigger ?? <EllipsisIcon size={20} />}
        </button>
      </PopoverTrigger>
      <PopoverContent align={align} sideOffset={6} className="db-menu" container={root}>
        <Close.Provider value={() => setOpen(false)}>{children}</Close.Provider>
      </PopoverContent>
    </Popover>
  )
}

export function MenuButton({ icon, children, onClick, danger, disabled, stay }: {
  icon?: ReactNode; children: ReactNode; onClick: () => void; danger?: boolean; disabled?: boolean
  /** Keep the menu open after the click, e.g. to show "Copied". */
  stay?: boolean
}) {
  const close = useContext(Close)
  return (
    <button type="button" className={`db-menu-item${danger ? ' is-danger' : ''}`} disabled={disabled} onClick={() => { onClick(); if (!stay) close() }}>
      {icon}<span>{children}</span>
    </button>
  )
}

/** Copies `text` and says so before the menu closes. */
export function MenuCopy({ icon, text, children }: { icon?: ReactNode; text: string | (() => string); children: ReactNode }) {
  const close = useContext(Close)
  const [done, setDone] = useState(false)
  return (
    <button type="button" className="db-menu-item" onClick={() => {
      void navigator.clipboard?.writeText(typeof text === 'string' ? text : text())
      setDone(true)
      setTimeout(() => { setDone(false); close() }, 900)
    }}>
      {icon}<span>{done ? 'Copied' : children}</span>
    </button>
  )
}

export function MenuLink({ icon, to, children }: { icon?: ReactNode; to: string; children: ReactNode }) {
  const close = useContext(Close)
  return <Link to={to} className="db-menu-item" activeProps={{ className: 'is-sel' }} activeOptions={{ exact: true }} onClick={close}>{icon}<span>{children}</span></Link>
}
