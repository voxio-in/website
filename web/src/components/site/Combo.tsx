import type { ReactNode } from 'react'

/** Fields, and often their button, joined into one shape: round outside, tight inside. */
export default function Combo({ children }: { children: ReactNode }) {
  return <div className="vx-combo">{children}</div>
}
