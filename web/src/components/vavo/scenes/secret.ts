// Secrets: found by doing something. Nothing on screen says they exist.
// The "live" ones follow the pointer in the page; these scripts are what the library plays.

import { G, HOME, W, type Item, type Script } from '../engine'
import { glad, sky } from '../moves'
import { C } from '../props'

export const SECRET: Record<string, Script> = {
  'say-his-name': async (k) => {
    await k.to(k.a, { wide: 1.25 }, 120); await k.gaze(0, -1, 200)
    const b = k.put('bubble', 160, 40, { t: 'Yes?', w: 40, s: 0 }); await k.to(b, { s: 1 }, 260, 'back')
    await k.wait(900); await k.gone(b); await k.to(k.a, { wide: 1 }, 200)
  },
  rewind: async (k) => {
    const flip = k.a.sx; k.a.sx = flip
    await k.during(1200, (t) => { k.a.x = HOME - t * 70; k.a.y = G - Math.abs(Math.sin(t * 20)) * 3 })
    await k.wait(200)
  },
  'spin-him': async (k) => {
    let w = k.rnd(900, 1500)
    await k.loop((dt) => { k.a.r += w * dt; w *= Math.pow(0.35, dt); return w > 15 })
    await k.to(k.a, { r: Math.round(k.a.r / 360) * 360 }, 300); k.a.r = 0
    await k.during(600, (t) => { k.a.lx = Math.cos(t * 30) * (1 - t); k.a.ly = Math.sin(t * 30) * (1 - t) })
  },
  'pick-up-the-eye': async (k) => {
    const e = await k.reach(140, 60, 200)
    const x = k.rnd(20, 220)
    await k.arc(e, x, G - 6, 40, 600, 200); k.watch(e)
    await k.to(k.a, { squint: 0.5 }, 200); await k.walk(x - 20, 100); await k.to(k.a, { squint: 0 }, 200)
    await k.back(); await k.walk(HOME, 120); await k.nod(1)
  },
  'feed-him': async (k) => {
    const f = k.put('page', 120, -20, { v: 4, s: 0.6 }); k.watch(f)
    await k.to(f, { y: 70 }, 500, 'in'); await k.to(k.a, { sy: 1.1 }, 120)
    await k.to(f, { y: 96, s: 0.2, o: 0 }, 200); k.drop(f)
    await k.to(k.a, { sy: 0.92 }, 160); await k.to(k.a, { sy: 1 }, 200)
    for (let i = 0; i < 2; i++) { await k.to(k.a, { r: 4 }, 120); await k.to(k.a, { r: -4 }, 120) }
    k.a.r = 0; await k.nod(1)
  },
  'lights-out': async (k) => {
    await sky(k, C.NIGHT, 200)
    const sh = k.put('shades', 0, -6, { on: k.a, s: 0 })
    await k.to(sh, { s: 1 }, 240, 'back'); await k.to(k.a, { r: -6 }, 200); await k.wait(700)
    await k.gone(sh); await k.to(k.a, { r: 0 }, 200)
  },
  'long-stare': async (k) => {
    await k.gaze(0, 0.3, 200); await k.to(k.a, { wide: 1.15 }, 300)
    await k.during(k.rnd(2500, 5000), (t) => { k.a.wide = 1.15 + Math.sin(t * 40) * 0.02 * t })
    await k.to(k.a, { blink: 1 }, 60); await k.to(k.a, { blink: 0 }, 120)
    await k.shake(1, 6)
  },
  'knock-knock': async (k) => {
    for (const gap of [0, 120, 500, 0, 120]) { await k.wait(gap); await k.reach(140, 80, 80); await k.to(k.a, { r: 3 }, 40); await k.to(k.a, { r: 0 }, 60) }
    await k.back(); await k.to(k.a, { wide: 1.15 }, 120); await k.wait(300)
  },
  'old-code': async (k) => {
    const px = k.draw(HOME, G, () => {
      const cells = ['011110', '111111', '101101', '111111', '011110']
      return cells.map((row, y) => [...row].map((c, x) => c === '1' ? `<rect x="${(x - 3) * 7}" y="${(y - 5) * 7}" width="7" height="7" fill="${y === 2 && x === 4 ? C.GOLD : 'var(--vavo-head,#062a30)'}"/>` : y === 2 ? `<rect x="${(x - 3) * 7}" y="${(y - 5) * 7}" width="7" height="7" fill="${C.PAPER}"/>` : '').join('')).join('')
    }, { o: 0, z: 2 })
    await k.all(k.to(k.a, { s: 0.3, o: 0 }, 300), k.to(px, { o: 1 }, 300))
    await k.during(4400, (t) => { px.x = HOME + Math.round(Math.sin(t * 6) * 10) * 4; px.y = G - (Math.floor(t * 8) % 2) * 4 })
    await k.all(k.to(px, { o: 0 }, 300), k.to(k.a, { s: 1, o: 1 }, 300)); k.drop(px)
  },
  midnight: async (k) => {
    await sky(k)
    const d = k.put('card', 0, -40, { on: k.a, w: 50, h: 16, t: '23:59', c: C.PAPER })
    await k.fade(d, 1, 200); await k.wait(700)
    await k.to(d, { sy: 0 }, 160); d.t = '00:00'; d.c = C.GOLD; await k.to(d, { sy: 1 }, 260, 'back')
    await k.to(k.a, { wide: 1.2 }, 120); await k.wait(700); await k.gone(d)
  },
  'wrong-page': async (k) => {
    const m = k.put('map', 0, -40, { on: k.a, w: 60, h: 34, r: 180 }); await k.fade(m, 1, 200)
    await k.gaze(0, -1); await k.wait(500); await k.to(k.a, { r: 14 }, 300); await k.wait(400)
    await k.to(m, { r: 0 }, 400, 'back'); await k.to(k.a, { r: 0, wide: 1.2 }, 160); await k.wait(400); await k.gone(m); await k.nod(1)
  },
  'hide-and-seek': async (k) => {
    const wall: Item[] = [k.put('board', 70, 75, { w: 10, h: 150, c: C.SOFT }), k.put('board', 170, 75, { w: 10, h: 150, c: C.SOFT })]
    await k.all(...wall.map((w) => k.fade(w, 1, 200)))
    await k.all(k.to(wall[0]!, { x: 98 }, 500), k.to(wall[1]!, { x: 142 }, 500), k.to(k.a, { sx: 0.62 }, 500))
    await k.blink(); await k.wait(300)
    await k.all(k.to(wall[0]!, { x: 70 }, 400), k.to(wall[1]!, { x: 170 }, 400), k.to(k.a, { sx: 1 }, 400, 'back')); await k.gone(...wall)
  },
  whistle: async (k) => {
    const n = k.put('note', W - 10, 30, { c: C.GOLD })
    await k.to(n, { x: W - 30, y: 26 }, 300)
    await k.to(k.a, { r: 10 }, 200); await k.look(W - 30, 26, 200); await k.wait(500); await k.gone(n); await k.to(k.a, { r: 0 }, 200)
  },
  'all-of-them': async (k) => {
    const row = Array.from({ length: 9 }, (_, i) => k.put('face', 20 + i * 25, 104, { w: 0.4, s: 0 }))
    await k.to(k.a, { y: 72, s: 0.8 }, 300)
    for (const f of row) await k.to(f, { s: 1 }, 100, 'back')
    const flash = k.put('sky', 120, 75, { c: '#fff', o: 0, z: 9 })
    await k.wait(700); row.forEach((f) => { f.t = 'happy' }); k.face('happy')
    await k.to(flash, { o: 1 }, 60); await k.to(flash, { o: 0 }, 400)
    await k.wait(1200); await k.gone(...row, flash); k.face('eyes'); await glad(k)
  },
}
