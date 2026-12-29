// Looking around in a scene: the viewpoint follows the pointer, and on touch screens the page's own
// scrolling. Used by the scenes you can walk around (components/site/Orbit).

/** Calls `draw` with where to look from, -1 to 1 each way, easing towards the pointer. It runs only
 *  while the scene is on screen and moving. Returns a function that stops it. */
export function follow(el: HTMLElement, draw: (x: number, y: number) => void) {
  const want = { x: 0, y: 0 }
  const now = { x: 0, y: 0 }
  let frame = 0
  let seen = false
  const step = () => {
    now.x += (want.x - now.x) * 0.07
    now.y += (want.y - now.y) * 0.07
    draw(now.x, now.y)
    frame = seen && Math.abs(want.x - now.x) + Math.abs(want.y - now.y) > 0.001 ? requestAnimationFrame(step) : 0
  }
  const go = (x: number, y: number) => {
    want.x = Math.max(-1, Math.min(1, x))
    want.y = Math.max(-1, Math.min(1, y))
    if (!frame && seen) frame = requestAnimationFrame(step)
  }
  const move = (e: PointerEvent) => {
    if (!seen || e.pointerType === 'touch') return
    const r = el.getBoundingClientRect()
    go(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1)
  }
  const scroll = () => {
    const r = el.getBoundingClientRect()
    const t = (window.innerHeight - r.top) / (window.innerHeight + r.height)
    go((t * 2 - 1) * 0.8, (t * 2 - 1) * 0.6)
  }
  const watch = new IntersectionObserver(([e]) => { seen = !!e?.isIntersecting })
  watch.observe(el)
  if (window.matchMedia('(hover: hover)').matches) window.addEventListener('pointermove', move, { passive: true })
  else window.addEventListener('scroll', scroll, { passive: true })
  return () => {
    cancelAnimationFrame(frame)
    watch.disconnect()
    window.removeEventListener('pointermove', move)
    window.removeEventListener('scroll', scroll)
  }
}
