// A button that is only its icon until it is pointed at or focused; then its name slides out.
// On a touch screen, which can't hover, the name always shows.

import type { ButtonHTMLAttributes, ReactNode } from 'react'

import Icon from '#/components/dashboard/Icon'
import { useCopy } from '#/lib/dashboard/copy'

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  icon: ReactNode
  label: string
  /** Keeps the name out, e.g. while it says "Copied". */
  open?: boolean
  /** Standing alone, not in a joined group. */
  solo?: boolean
  /** Makes it a link that opens in a new tab. */
  href?: string
}

export function ExpandButton({ icon, label, open, solo, href, className = '', ...rest }: Props) {
  const cls = `${solo ? 'db-btn' : 'db-gbtn'} is-expand${open ? ' is-open' : ''} ${className}`
  const inside = <>{icon}<span className="db-gbtn-label">{label}</span></>
  if (href) return <a className={cls} href={href} target="_blank" rel="noreferrer" aria-label={rest['aria-label'] ?? label} title={rest.title}>{inside}</a>
  return <button type="button" aria-label={label} className={cls} {...rest}>{inside}</button>
}

/** Copies `text` and says so. Give a function when the text is costly to build. */
export function CopyButton({ text, label = 'Copy', icon, ...rest }: Omit<Props, 'icon' | 'label' | 'open' | 'href' | 'onClick'> & {
  text: string | (() => string)
  label?: string
  icon?: ReactNode
}) {
  const { copied, copy } = useCopy()
  return (
    <ExpandButton {...rest} open={copied} label={copied ? 'Copied' : label}
      icon={copied || !icon ? <Icon name={copied ? 'check' : 'copy'} size={20} /> : icon}
      onClick={() => void copy(typeof text === 'string' ? text : text())} />
  )
}
