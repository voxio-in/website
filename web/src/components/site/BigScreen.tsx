import type { ReactNode } from 'react'

/** Something a watch can't run, such as a live talk. On a watch a short line stands in its place. */
export default function BigScreen({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="vx-big">{children}</div>
      <p className="vx-wrist">This part needs a bigger screen. Open voxio.in on your phone.</p>
    </>
  )
}
