// The way pages show VAvo scenes. The engine itself loads on first use, inside the
// 400 ms in which nothing is shown anyway, so no page carries it until it waits.

import { lazy, Suspense, type ComponentProps } from 'react'

import { RESTING } from './head'

const Lazy = lazy(() => import('./VavoScene').then((m) => ({ default: m.VavoScene })))

export type SceneProps = ComponentProps<typeof Lazy>

export function Scene(p: SceneProps) {
  return (
    <Suspense fallback={<svg className={p.className} viewBox={p.face ? '91 82 58 48' : '0 0 240 150'} aria-hidden="true" dangerouslySetInnerHTML={p.still ? { __html: RESTING } : undefined} />}>
      <Lazy {...p} />
    </Suspense>
  )
}
