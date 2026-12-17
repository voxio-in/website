import type { ReactNode } from 'react'
import { clsx } from 'clsx'

/** Buttons that belong together, joined into one shape. The pressed one rounds out. */
export default function ButtonGroup({ label, className, children }: { label?: string; className?: string; children: ReactNode }) {
  return <div className={clsx('vx-group', className)} role={label ? 'group' : undefined} aria-label={label}>{children}</div>
}
