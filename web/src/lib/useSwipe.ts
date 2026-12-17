import { useRef, type TouchEvent } from 'react'

/** Calls back with 1 for the next one and -1 for the one before. A touch that starts in a row
 *  that scrolls by itself, or that mostly moves up or down, is left alone. */
export function useSwipe(onSwipe: (step: 1 | -1) => void) {
  const from = useRef<{ x: number; y: number } | null>(null)
  return {
    onTouchStart: (e: TouchEvent) => {
      const t = e.touches[0]
      const busy = e.touches.length > 1 || (e.target as Element).closest('[role="group"], video')
      from.current = t && !busy ? { x: t.clientX, y: t.clientY } : null
    },
    onTouchEnd: (e: TouchEvent) => {
      const t = e.changedTouches[0]
      if (!from.current || !t) return
      const x = t.clientX - from.current.x
      const y = t.clientY - from.current.y
      from.current = null
      if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 2) onSwipe(x < 0 ? 1 : -1)
    },
  }
}
