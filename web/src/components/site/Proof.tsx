// Measured numbers, and names shown only with permission (rulebook 4, 17, 21).

import type { ReactNode } from 'react'

import { draft } from '#/lib/draft'
import { PERMITTED, type Permit } from '#/lib/proof'

/** One measured number, what it means and how it was measured (rulebook 17, 21). */
export function Fact({ value, text, how }: { value: string; text: string; how: string }) {
  return (
    <p className="vx-fact"><b>{value}</b> <span>{text}</span> <small>{how}</small></p>
  )
}

/** Shows a named client or quote only with written permission (lib/proof.ts PERMITTED). */
export function Cleared({ id, children }: { id: Permit; children: ReactNode }) {
  if (PERMITTED[id]) return <>{children}</>
  return draft ? <div className="vx-uncleared"><p className="vx-soon">Hidden in production until written permission to name them is recorded (PERMITTED.{id}).</p>{children}</div> : null
}
