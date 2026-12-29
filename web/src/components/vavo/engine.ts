// VAvo's simulations: one small world of plain numbers, moved by scripts and drawn every frame.
// A script is a story told with awaits (walk, look, throw, wait). Waits and moves vary a little on
// every run, and `run` always brings the world back to its first frame before the next one starts.

import { known } from '#/lib/vavo/known'
import { DART, head, type HeadPose } from './head'
import { isDark, PROPS, type PropName } from './props'

export const W = 240
export const H = 150
/** The floor. */
export const G = 128
/** Where he stands at the start and the end. */
export const HOME = 120

export type Actor = HeadPose & { x: number; y: number; s: number; r: number; sx: number; sy: number; o: number }
export type Item = {
  k: PropName | 'draw'
  x: number; y: number; r: number; s: number; o: number
  /** What the prop animates by: how full, how open, how far. */
  v: number
  w: number; h: number
  /** Squash, for things that turn or flatten. */
  sx: number; sy: number
  /** Where a line ends, from its own x and y. */
  x2: number; y2: number
  t: string; c: string
  /** Below 0 is drawn behind him. */
  z: number
  /** Rides on this: x and y are then offsets from its middle. */
  on?: Actor | Item
  draw?: (it: Item, time: number) => string
}
type Numbers<T> = Partial<Record<{ [K in keyof T]: T[K] extends number ? K : never }[keyof T], number>>
export type Ease = 'io' | 'out' | 'in' | 'back' | 'line'
export type Script = (k: Kit) => Promise<void>

const EASE: Record<Ease, (t: number) => number> = {
  io: (t) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2),
  out: (t) => 1 - (1 - t) ** 3,
  in: (t) => t * t,
  back: (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2,
  line: (t) => t,
}

const NEUTRAL = { r: 0, sx: 1, sy: 1, o: 1, lx: 0, ly: 0, blink: 0, squint: 0, wide: 1, arot: 0, vrot: 0 }
const actor = (x: number, y = G, s = 1): Actor => ({ ...NEUTRAL, x, y, s, face: 'eyes', gold: true })
const isActor = (o: Actor | Item): o is Actor => 'face' in o

export class Stopped extends Error {}

type Task = { step: (dt: number) => boolean; done: () => void; stop: (e: Error) => void }

export class Kit {
  a: Actor = actor(HOME)
  others: Actor[] = []
  items: Item[] = []
  /** Seconds since the world began. */
  time = 0
  /** 0 to 1, how loud it is. Real sound when the page gives one, a made-up voice otherwise. */
  level: () => number
  /** The account's own agent names, for scenes that show them. */
  names: string[] = known.names.length ? known.names : ['Your agent']
  private tasks = new Set<Task>()
  private eyes = new Map<Actor, { x: number; y: number }>()
  private voice = 0
  private alive = true

  constructor(level?: () => number) {
    this.level = level ?? (() => this.voice)
  }

  // ---- time

  /** Moves the world on. Called once a frame. */
  step(dt: number) {
    this.time += dt
    const talk = Math.sin(this.time * 2.1) > -0.45 ? 0.35 + 0.65 * Math.abs(Math.sin(this.time * 9.7) * Math.sin(this.time * 6.1 + 1)) : 0.04
    this.voice += (talk - this.voice) * Math.min(1, dt * 14)
    for (const t of [...this.tasks]) if (!t.step(dt)) { this.tasks.delete(t); t.done() }
    for (const [who, at] of this.eyes) {
      const g = this.towards(who, at.x, at.y)
      const pull = Math.min(1, dt * 12)
      who.lx += (g.lx - who.lx) * pull
      who.ly += (g.ly - who.ly) * pull
    }
  }
  stop() {
    this.alive = false
    for (const t of this.tasks) t.stop(new Stopped())
    this.tasks.clear()
  }
  /** Runs `step` every frame until it says false. */
  loop(step: (dt: number) => boolean): Promise<void> {
    return new Promise((done, stop) => {
      if (!this.alive) return stop(new Stopped())
      this.tasks.add({ step, done, stop })
    })
  }
  /** Runs `step` every frame for `ms`, with how far through it is. */
  during(ms: number, step: (t: number, dt: number) => void) {
    let t = 0
    return this.loop((dt) => { t = Math.min(1, t + dt * 1000 / ms); step(t, dt); return t < 1 })
  }
  /** A pause, a little different every time. */
  wait(ms: number) {
    let left = (ms * this.rnd(0.85, 1.2)) / 1000
    return this.loop((dt) => (left -= dt) > 0)
  }
  to<T extends Actor | Item>(target: T, want: Numbers<T>, ms = 300, ease: Ease = 'io'): Promise<void> {
    const o = target as unknown as Record<string, number>
    const ends = Object.entries(want as Record<string, number>)
    const from = ends.map(([key]) => o[key]!)
    return this.during(ms * this.rnd(0.94, 1.08), (t) => ends.forEach(([key, end], i) => { o[key] = from[i]! + (end - from[i]!) * EASE[ease](t) }))
  }
  all(...moves: Promise<unknown>[]) { return Promise.all(moves) }

  // ---- chance

  rnd(a: number, b: number) { return a + Math.random() * (b - a) }
  int(a: number, b: number) { return Math.floor(this.rnd(a, b + 1)) }
  pick<T>(list: readonly T[]): T { return list[Math.floor(Math.random() * list.length)]! }
  chance(p: number) { return Math.random() < p }

  // ---- things

  put(k: PropName, x: number, y: number, more: Partial<Item> = {}): Item {
    const it: Item = { k, x, y, r: 0, s: 1, o: 1, v: 0, w: 0, h: 0, sx: 1, sy: 1, x2: 0, y2: 0, t: '', c: '', z: 0, ...more }
    this.items.push(it)
    return it
  }
  /** Something drawn only in this story. */
  draw(x: number, y: number, draw: Item['draw'], more: Partial<Item> = {}) { return this.put('draw' as PropName, x, y, { ...more, draw }) }
  /** A thing arrives: grows from nothing to its size. */
  async pop(k: PropName, x: number, y: number, more: Partial<Item> = {}, ms = 260) {
    const it = this.put(k, x, y, { ...more, s: 0 })
    await this.to(it, { s: more.s ?? 1 }, ms, 'back')
    return it
  }
  /** Comes into view without growing: skies, rooms, floors. */
  async fade(it: Item, o = 1, ms = 500) { if (o) it.o = 0; await this.to(it, { o }, ms); if (!o) this.drop(it) }
  drop(...gone: Item[]) { this.items = this.items.filter((i) => !gone.includes(i)) }
  /** Things are put away; with none named, everything is. */
  async gone(...list: Item[]) {
    const out = list.length ? list : [...this.items]
    const behind = (i: Item) => i.k === 'sky' || i.k === 'floor'
    const wide = (i: Item) => behind(i) || i.k === 'line' || i.k === 'draw'
    await this.all(...out.map((i) => this.to(i, wide(i) ? { o: 0 } : { s: 0, o: 0 }, behind(i) ? 420 : 220)))
    this.drop(...out)
  }
  /** Thrown: goes to a point over an arc. */
  arc(it: Item | Actor, x: number, y: number, h = 40, ms = 600, spin = 0) {
    const a = { x: it.x, y: it.y, r: it.r }
    return this.during(ms, (t) => {
      it.x = a.x + (x - a.x) * t
      it.y = a.y + (y - a.y) * t - Math.sin(Math.PI * t) * h
      it.r = a.r + spin * t
    })
  }
  /** Falls and bounces for real until it lies still. `walls` keeps it on the stage. */
  bounce(it: Item, vx: number, vy: number, { floor = G - 6, keep = 0.55, walls = true, secs = 6, seen }: { floor?: number; keep?: number; walls?: boolean; secs?: number; seen?: () => void } = {}) {
    let left = secs
    return this.loop((dt) => {
      left -= dt
      vy += 520 * dt
      it.x += vx * dt
      it.y += vy * dt
      it.r += vx * dt * 5
      if (it.y > floor) { it.y = floor; vy = -vy * keep; vx *= 0.8; seen?.() }
      if (walls && (it.x < 8 || it.x > W - 8)) { it.x = Math.max(8, Math.min(W - 8, it.x)); vx = -vx * 0.7; seen?.() }
      return left > 0 && (Math.abs(vy) > 26 || it.y < floor - 1)
    })
  }

  // ---- him

  twin(x: number, s = 1, y = G): Actor {
    const b = actor(x, y, s)
    this.others.push(b)
    return b
  }
  /** Where the eyes must point to see a spot. */
  private towards(who: Actor, x: number, y: number) {
    const dx = x - who.x
    const dy = y - (who.y - 24 * who.s)
    const far = Math.max(26, Math.hypot(dx, dy))
    return { lx: dx / far, ly: dy / far }
  }
  look(x: number, y: number, ms = 160, who = this.a) { this.eyes.delete(who); return this.to(who, this.towards(who, x, y), ms, 'out') }
  gaze(lx: number, ly: number, ms = 160, who = this.a) { this.eyes.delete(who); return this.to(who, { lx, ly }, ms, 'out') }
  /** The eyes follow a thing until something else takes them. */
  watch(it: { x: number; y: number } | null, who = this.a) { if (it) this.eyes.set(who, it); else this.eyes.delete(who) }
  face(f: Actor['face'], who = this.a) { who.face = f }
  async blink(n = 1, who = this.a) { for (let i = 0; i < n; i++) { await this.to(who, { blink: 1 }, 70); await this.to(who, { blink: 0 }, 100); if (i < n - 1) await this.wait(90) } }
  async nod(n = 1, who = this.a) { for (let i = 0; i < n; i++) { await this.to(who, { y: who.y + 3, ly: 0.7, sy: 0.94 }, 110); await this.to(who, { y: who.y - 3, ly: 0, sy: 1 }, 150) } }
  async shake(n = 2, deg = 7, who = this.a) { for (let i = 0; i < n; i++) { await this.to(who, { r: deg }, 60); await this.to(who, { r: -deg }, 80) } await this.to(who, { r: 0 }, 80) }
  async hop(h = 14, who = this.a) {
    const y = who.y
    await this.to(who, { sy: 0.82, sx: 1.12 }, 90)
    await this.to(who, { y: y - h, sy: 1.08, sx: 0.94 }, 80 + h * 4, 'out')
    await this.to(who, { y, sy: 1, sx: 1 }, 70 + h * 4, 'in')
    await this.to(who, { sy: 0.9, sx: 1.07 }, 60)
    await this.to(who, { sy: 1, sx: 1 }, 110, 'out')
  }
  async squash(to = 0.7, who = this.a) { await this.to(who, { sy: to, sx: 2 - to }, 90); await this.to(who, { sy: 1, sx: 1 }, 260, 'back') }
  /** Small rocking steps to `x`, looking where he goes. */
  async walk(x: number, speed = 95, who = this.a) {
    const from = who.x
    const y = who.y
    const ms = Math.max(120, (Math.abs(x - from) / speed) * 1000)
    this.eyes.delete(who)
    const dir = Math.sign(x - from)
    let t = 0
    await this.during(ms, (p, dt) => {
      t += dt
      who.x = from + (x - from) * p
      who.y = y - Math.abs(Math.sin(t * 10)) * 4 * who.s
      who.r = Math.sin(t * 10) * 5
      who.lx += (dir * 0.8 - who.lx) * Math.min(1, dt * 12)
    })
    who.y = y
    who.r = 0
  }
  /** Rolls on his round corners. */
  async roll(x: number, ms = 800, who = this.a) {
    const turn = Math.round((x - who.x) / 90) || Math.sign(x - who.x)
    await this.to(who, { x, r: turn * 360 }, ms)
    who.r = 0
  }

  // ---- the gold eye, his hand

  private hand: Item | null = null
  get eye() { return this.hand }
  /** The gold eye goes to a spot, leaving the head first if it is still in. */
  async reach(x: number, y: number, ms = 380, more: Numbers<Item> = {}) {
    if (!this.hand) {
      await this.to(this.a, { arot: -24 }, 70)
      await this.to(this.a, { arot: 20 }, 90)
      await this.to(this.a, { arot: 0, sx: 1.06, sy: 0.92 }, 70)
      this.hand = this.put('eye', this.a.x + 11.5 * this.a.s, this.a.y - 24 * this.a.s, { s: 0.7, z: 5 })
      this.a.gold = false
      void this.to(this.a, { sx: 1, sy: 1 }, 200).catch(() => {})
      this.watch(this.hand)
    }
    await this.to(this.hand, { x, y, s: 1.25, ...more }, ms, 'out')
    return this.hand
  }
  /** Presses with it. */
  async tap(n = 1) { for (let i = 0; i < n && this.hand; i++) { await this.to(this.hand, { s: 0.95 }, 80); await this.to(this.hand, { s: 1.25 }, 120, 'back') } }
  async back(ms = 340) {
    const e = this.hand
    if (!e) return
    await this.to(e, { x: this.a.x + 11.5 * this.a.s, y: this.a.y - 24 * this.a.s, s: 0.7, r: 0 }, ms)
    this.drop(e)
    this.hand = null
    this.a.gold = true
    this.watch(null)
    await this.to(this.a, { sx: 1.07, sy: 0.93 }, 60)
    await this.to(this.a, { sx: 1, sy: 1 }, 160, 'back')
  }

  // ---- the end is the beginning

  /** Puts everything back as it was on the first frame, on screen, so a loop has no jump. */
  async home() {
    this.eyes.clear()
    const a = this.a
    const left = this.items.filter((i) => i !== this.hand)
    await this.all(this.back(), left.length ? this.gone(...left) : undefined!, ...this.others.map((b) => this.to(b, { s: 0, o: 0 }, 220)))
    this.others = []
    a.face = 'eyes'
    if (a.x < -20 || a.x > W + 20) { a.x = a.x < 0 ? -34 : W + 34; a.y = G; a.r = 0; a.s = 1; a.o = 1 }
    const turns = Math.round(a.r / 360) * 360
    a.r -= turns
    if (Math.abs(a.y - G) > 1 || Math.abs(a.r) > 1 || a.s !== 1 || a.o !== 1) await this.to(a, { y: G, r: 0, s: 1, o: 1 }, 240)
    if (Math.abs(a.x - HOME) > 1) await this.walk(HOME, 130)
    await this.to(a, { ...NEUTRAL, x: HOME, y: G, s: 1 }, 200)
  }

  // ---- drawing

  private spot(o: Actor | Item): { x: number; y: number } {
    if (isActor(o)) return { x: o.x, y: o.y - 22 * o.s * o.sy }
    if (!o.on) return { x: o.x, y: o.y }
    const p = this.spot(o.on)
    return { x: p.x + o.x * (isActor(o.on) ? o.on.s : 1), y: p.y + o.y * (isActor(o.on) ? o.on.s : 1) }
  }
  svg(): string {
    const thing = (i: Item) => {
      const p = this.spot(i)
      const turn = i.on ? i.on.r : 0
      const shape = i.draw ? i.draw(i, this.time) : PROPS[i.k as PropName](i, this.time)
      return `<g opacity="${n(i.o)}" transform="translate(${n(p.x)} ${n(p.y)}) rotate(${n(i.r + turn)}) scale(${n(i.s * i.sx)} ${n(i.s * i.sy)})">${shape}</g>`
    }
    const him = (a: Actor) => `<g opacity="${n(a.o)}" transform="translate(${n(a.x)} ${n(a.y - 22 * a.s * a.sy)}) rotate(${n(a.r)}) scale(${n(a.s * a.sx)} ${n(a.s * a.sy)})">${head(a)}</g>`
    const order = [...this.items].sort((a, b) => a.z - b.z)
    const all = order.filter((i) => i.z < 0).map(thing).join('') + this.others.map(him).join('') + him(this.a) + order.filter((i) => i.z >= 0).map(thing).join('')
    // At night his dark head and the ink would vanish, so both go light.
    // A light sky keeps him dark in both themes.
    const sky = order.filter((i) => i.k === 'sky' && i.z < 0 && i.o > 0.5 && !i.c.startsWith('var')).pop()
    if (!sky) return all
    return isDark(sky.c || C_NIGHT) ? `<g style="--vavo-head:#2f7d84;--vs-ink:#d5e6e3;--vs-paper:#0d3a41;--vs-soft:#1d565d;--vs-teal:#4fb3a9">${all}</g>`
      : `<g style="--vavo-head:#062a30;--vs-ink:#062a30;--vs-paper:#ffffff;--vs-soft:#c9dedd;--vs-teal:#2f7d84">${all}</g>`
  }
}

const n = (v: number) => Math.round(v * 100) / 100
const C_NIGHT = '#041f25'

/** Tells the story once and returns to the first frame. */
export async function once(k: Kit, script: Script) {
  await script(k)
  await k.home()
}

/** Plays on a group in the page. `next` gives the story to tell after each one; none ends it. */
export function play(g: SVGGElement, first: Script, { next, level, done }: { next?: () => Script | null; level?: () => number; done?: () => void } = {}): () => void {
  const k = new Kit(level)
  let raf = 0
  let last = performance.now()
  let on = true
  const tick = (now: number) => {
    // A tab in the background comes back where it was, not minutes later.
    k.step(Math.min(0.05, (now - last) / 1000))
    last = now
    g.innerHTML = k.svg()
    raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
  const halt = () => { on = false; cancelAnimationFrame(raf); k.stop() }
  void (async () => {
    for (let script: Script | null = first; on && script; script = next ? next() : null) {
      await once(k, script)
      await k.wait(260)
    }
    if (on) { halt(); done?.() }
  })().catch((e) => { if (!(e instanceof Stopped)) { halt(); done?.(); throw e } })
  return halt
}

/** The world `secs` into a story, without waiting: the still pictures, and the tests. */
export async function ahead(script: Script, secs: number): Promise<Kit> {
  const k = new Kit()
  let over = false
  let failed: unknown
  once(k, script).then(() => { over = true }, (e) => { if (!(e instanceof Stopped)) failed = e; over = true })
  for (let t = 0; t < secs && !over; t += 0.04) {
    for (let i = 0; i < 14; i++) await null
    k.step(0.04)
  }
  for (let i = 0; i < 14; i++) await null
  if (failed) throw failed
  if (!over) k.stop()
  return k
}
export { DART }
