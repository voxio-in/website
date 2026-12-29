// Rare stories: seen every week or two.

import { G, HOME, type Script } from '../engine'
import { each, glad, sky, stars } from '../moves'
import { box, C, dot, p } from '../props'

export const RARE: Record<string, Script> = {
  'gold-thief': async (k) => {
    const e = await k.reach(170, 90, 300)
    const b = k.put('bird', 260, 30, { v: 1, c: C.INK }); k.watch(b)
    await k.to(b, { x: 176, y: 80 }, 700, 'out'); e.o = 0
    await k.to(b, { x: 280, y: 20 }, 700, 'in'); await k.to(k.a, { wide: 1.25 }, 120)
    await k.wait(600); const btn = k.put('ball', 280, 20, { w: 6, c: C.TEAL }); await k.all(k.to(b, { x: 150, y: 70 }, 700), k.to(btn, { x: 150, y: 78 }, 700))
    await k.to(btn, { y: G - 6 }, 300, 'in'); await k.to(b, { x: -30, y: 10 }, 600, 'in'); k.drop(b)
    await k.look(150, G - 6); await k.to(k.a, { r: 10 }, 200); await k.wait(400); e.o = 1; e.x = 150; e.y = G - 6; await k.gone(btn); await k.to(k.a, { r: 0 }, 200)
  },
  submarine: async (k) => {
    const sea = k.put('water', 120, 60, { z: 3, c: 'rgba(47,125,132,.38)' }); await k.fade(sea, 1, 300)
    const sc = k.draw(0, 0, () => p('M0 0V-14H8', 'none', C.INK, 3) + dot(10, -14, 3, C.GOLD), {})
    sc.on = k.a; sc.y = -22
    for (const x of [60, 180, 120]) await k.to(k.a, { x }, 900)
    const fish = k.put('ball', 260, 90, { w: 5, c: C.GOLD, z: 4 }); await k.to(fish, { x: -20 }, 1400); k.drop(fish)
    await k.to(k.a, { x: HOME }, 300)
  },
  'cable-car': async (k) => {
    const c = k.put('line', 0, 20, { x2: 240, y2: 80, v: 1, w: 2 }); await k.fade(c, 1, 200)
    const car = k.put('carriage', 30, 46, { s: 1.1 }), other = k.put('carriage', 210, 100, { s: 0.9, c: C.SOFT })
    await k.to(k.a, { y: 60, s: 0.5, x: 30 }, 300)
    await k.during(2600, (t) => { car.x = 30 + t * 180; car.y = 20 + car.x / 3 + 16; k.a.x = car.x; k.a.y = car.y - 8; other.x = 210 - t * 180; other.y = 20 + other.x / 3 + 16 })
    await k.gaze(-1, 0); await k.wait(300)
  },
  tailor: async (k) => {
    const e = await k.reach(180, 80, 300); void e
    const tape = k.put('rod', 180, 60, { w: 4, h: 3, c: C.GOLD })
    await k.to(tape, { w: 40 }, 500); await k.nod(1); await k.to(tape, { w: 24, y: 100 }, 400); await k.nod(1)
    const pg = await k.pop('page', 120, 40, { s: 0.9, v: 3 }); void pg; await k.wait(500)
  },
  'glass-blower': async (k) => {
    const pipe = k.put('rod', 46, -4, { on: k.a, w: 50, h: 3 }); await k.fade(pipe, 1, 160)
    const g = k.put('ball', 172, 102, { w: 3, c: '#ff9a3c' })
    for (let i = 0; i < 4; i++) { await k.to(k.a, { sx: 1.14 }, 200); await k.all(k.to(k.a, { sx: 0.94 }, 300), k.to(g, { w: g.w + 5 }, 300, 'out')) }
    await k.to(k.a, { sx: 1 }, 200); await k.gone(pipe)
    const c = k.put('card', 172, 102, { w: 36, h: 24, v: 3, s: 0 }); await k.all(k.to(g, { o: 0 }, 400), k.to(c, { s: 1 }, 400)); await glad(k)
  },
  'clock-repair': async (k) => {
    const c = k.put('clock', 150, 66, { w: 48, v: 0.3 }); await k.fade(c, 1, 160)
    await k.to(k.a, { x: 150, y: 90, s: 0.5 }, 400)
    const gs = [k.put('gear', 132, 56, { w: 10, z: 1 }), k.put('gear', 162, 72, { w: 14, z: 1 })]
    await k.all(...gs.map((g) => k.fade(g, 1, 200)))
    await k.during(1400, (t) => { gs[0]!.v = t * 3; gs[1]!.v = -t * 2; k.a.arot = t * 720 })
    await k.gone(...gs); await k.to(c, { v: 1.3 }, 900); await k.to(k.a, { x: HOME, y: G, s: 1, arot: 0 }, 400)
  },
  giant: async (k) => {
    const hand = k.draw(120, 150, () => p('M-90 0Q-90 -60 -40 -70H40Q90 -60 90 0z', C.SOFT), { z: 1, o: 0 })
    await k.all(k.to(k.a, { s: 2.4, y: 220 }, 800), k.to(hand, { o: 1 }, 800))
    const pg = k.put('page', 120, 100, { s: 0.6, v: 4, z: 2 }); await k.fade(pg, 1, 200)
    await k.gaze(0, 1); await k.wait(800); await k.gone(pg, hand); await k.to(k.a, { s: 1, y: G }, 600)
  },
  tiny: async (k) => {
    await k.to(k.a, { s: 0.3 }, 500)
    const dotI = k.put('ball', 146, G - 5, { w: 5, c: C.GOLD })
    await k.to(k.a, { x: 132 }, 400)
    for (let i = 0; i < 3; i++) { await k.to(k.a, { r: 12 }, 100); await k.all(k.to(k.a, { r: 0 }, 100), k.to(dotI, { x: dotI.x + 4 }, 200)) }
    await k.gone(dotI); await k.to(k.a, { s: 1, x: HOME }, 500)
  },
  'silent-film': async (k) => {
    const s = await sky(k, '#e9e2cf', 200)
    const t = k.put('board', 120, 60, { w: 120, h: 50, t: 'Chapter 1', c: '#1c1c1c', z: 2 }); t.o = 0; await k.to(t, { o: 1 }, 200); await k.wait(700); await k.gone(t)
    const b = k.twin(-30); const tb = k.put('table', 120, G, { w: 60, z: -1 }); void tb
    for (let i = 0; i < 2; i++) await k.all(k.walk(200, 200), k.walk(200, 260, b)).then(() => k.all(k.walk(40, 200), k.walk(60, 260, b)))
    void s
  },
  'ice-rink': async (k) => {
    const ice = k.put('floor', 120, G, { c: '#d9eef0', z: -3 }); await k.fade(ice, 1, 200)
    const trail: { x: number; y: number }[] = []
    const ln = k.draw(0, 0, () => p(trail.length ? 'M' + trail.map((q) => `${q.x.toFixed(0)} ${q.y.toFixed(0)}`).join('L') : 'M0 0', 'none', C.TEAL, 2), { z: -2 })
    await k.during(3400, (t) => { k.a.x = 120 + Math.sin(t * 9) * 70; k.a.y = G - 4 + Math.sin(t * 18) * 6; k.a.r = Math.cos(t * 9) * 12; trail.push({ x: k.a.x, y: G + 8 + Math.sin(t * 18) * 6 }) })
    void ln; k.a.r = 0; await glad(k)
  },
  'circus-cannon': async (k) => {
    const c = k.put('cannon', 50, G, { s: 1.2 }); await k.all(k.fade(c, 1, 200), k.walk(50, 100))
    await k.to(k.a, { s: 0.4, y: G - 20, x: 46 }, 300); await k.wait(300)
    const cd = k.put('card', 196, 80, { w: 46, h: 30, v: 2 }); await k.fade(cd, 1, 200)
    const puff = k.put('puff', 64, G - 36, { s: 1.4 }); void k.to(puff, { o: 0, s: 2 }, 500).catch(() => {})
    await k.all(k.arc(k.a, 196, 84, 70, 700, 720), k.to(k.a, { s: 0.6 }, 700)); k.a.r = 0
    await k.squash(0.8); await k.wait(300)
  },
  'night-train-of-calls': async (k) => {
    await sky(k); stars(k, 10, 50)
    const cars = [0, 1, 2, 3].map((i) => k.put('carriage', -60 - i * 50, 100, { v: 1, s: 1.1 }))
    const ws = cars.map((c) => k.put('wave', 0, -12, { on: c, w: 18, h: 6, v: 0.6, c: C.INK }))
    await k.to(k.a, { y: G + 20 }, 300)
    await k.during(3000, (t) => { cars.forEach((c, i) => { c.x = -60 - i * 50 + t * 440 }) })
    void ws; await k.to(k.a, { y: G }, 300)
  },
  'rain-on-the-roof': async (k) => {
    const roof = k.draw(120, 30, () => p('M-110 0L0 -20L110 0', 'none', C.INK, 4), { z: -1 }); await k.fade(roof, 1, 200)
    const cups = [32, 72, 190].map((x) => k.put('cup', x, G - 8, { s: 1.2 }))
    await k.all(...cups.map((c) => k.fade(c, 1, 160)))
    let n = 0
    await k.during(3000, (_, dt) => { n -= dt; if (n < 0) { n = 0.35; const c = k.pick(cups); const d = k.put('drop', c.x, 30); void k.to(d, { y: G - 16 }, 400, 'in').then(() => { k.drop(d); const nt = k.put('note', c.x, G - 30, { c: C.GOLD, s: 0.7 }); return k.to(nt, { y: 30, o: 0 }, 800).then(() => k.drop(nt)) }).catch(() => {}) } k.a.lx = Math.sin(k.time * 3) })
    await k.wait(1400)
  },
  duel: async (k) => {
    const sun = k.put('sun', 120, 20, { s: 0.8 }); await k.fade(sun, 1, 200)
    const other = k.put('eye', 210, G - 30, { r: 90 }); await k.fade(other, 1, 200)
    await k.walk(40, 80); const e = await k.reach(60, G - 30, 200)
    await k.wait(800); await k.blink()
    const btn = k.put('card', 136, G - 30, { w: 24, h: 14, t: 'OK', s: 0 })
    await k.to(btn, { s: 1 }, 200, 'back')
    await k.all(k.to(e, { x: 124 }, 200), k.to(other, { x: 148 }, 200))
    await k.wait(300); await k.to(k.a, { wide: 1.2 }, 100); await k.gone(other, btn)
  },
  marionette: async (k) => {
    const s = k.put('strings', 120, 84, { h: 84, z: -1 }); await k.fade(s, 1, 300)
    await k.during(1400, (t) => { k.a.y = G - Math.abs(Math.sin(t * 9)) * 10; k.a.r = Math.sin(t * 7) * 8; s.x = k.a.x })
    k.a.r = 0; await k.gaze(0, -1); await k.wait(400)
    await k.to(k.a, { y: 40 }, 1200, 'io'); await k.to(k.a, { wide: 1.2 }, 120); await k.wait(400)
    await k.to(k.a, { y: G }, 600, 'in'); await k.gone(s)
  },
  kite: async (k) => {
    const e = await k.reach(140, 70, 200); const kt = k.put('kite', 140, 70, { s: 1.2 })
    const str = k.put('thread', 120, 100, { x2: 20, y2: -30, v: 8, w: 1.4 })
    await k.during(2600, (t) => { kt.x = 140 + t * 70 + Math.sin(t * 6) * 8; kt.y = 70 - t * 50; kt.r = Math.sin(t * 5) * 14; e.x = kt.x; e.y = kt.y; str.x = k.a.x + 10; str.y = k.a.y - 30; str.x2 = kt.x - str.x; str.y2 = kt.y - str.y; if (t > 0.6) k.a.y = G - (t - 0.6) * 40 })
    await k.gone(kt, str); await k.to(k.a, { y: G }, 400, 'in'); await k.back()
  },
  beekeeper: async (k) => {
    const bees = Array.from({ length: 8 }, () => k.put('eye', k.rnd(0, 240), k.rnd(0, 60), { s: 0.4 }))
    await k.during(2400, (t) => { bees.forEach((b, i) => { const a = k.time * 3 + i; b.x += (120 + Math.cos(a) * (40 - t * 30) - b.x) * 0.06; b.y += (90 + Math.sin(a) * (30 - t * 20) - b.y) * 0.06; b.r = a * 50 }) })
    k.watch(null); await k.to(k.a, { blink: 0.4 }, 300); await k.wait(600); await k.all(...bees.map((b) => k.to(b, { x: b.x + k.rnd(-200, 200), y: -20 }, 800, 'in'))); bees.forEach((b) => k.drop(b))
  },
  'robot-and-flower': async (k) => {
    const w = k.put('plant', 176, G, { v: 0.4, c: C.INK }); await k.all(k.fade(w, 1, 200), k.walk(110, 100))
    const can = await k.pop('can2', 150, 80, { s: 1.2 }); await k.to(can, { r: 30 }, 200)
    for (let i = 0; i < 6; i++) { const d = k.put('drop', 168, 90); void k.to(d, { y: G - 20, o: 0 }, 300).catch(() => {}); await k.wait(90) }
    await k.gone(can); await k.to(w, { v: 0.9 }, 900, 'out'); await glad(k)
  },
  'mail-from-himself': async (k) => {
    const l = k.put('letter', 280, 60, { s: 1.4 }); k.watch(l); await k.to(l, { x: 172 }, 600, 'out')
    await k.to(l, { v: 1 }, 200); const me = k.put('face', 172, 58, { w: 0.4, s: 0 }); await k.to(me, { s: 1 }, 200, 'back')
    await k.nod(1, undefined); await k.to(me, { y: 54 }, 100); await k.to(me, { y: 58 }, 100); await k.nod(1); await k.gone(me, l)
  },
  potter: async (k) => {
    const wh = k.put('rod', 176, G - 2, { w: 60, h: 6, c: C.INK }); const clay = k.put('ball', 176, G - 16, { w: 14, c: '#b9895b' })
    await k.all(k.fade(wh, 1, 160), k.fade(clay, 1, 160), k.walk(96, 100))
    await k.reach(176, G - 30, 300); await k.during(1600, () => { clay.sx = 1 + Math.sin(k.time * 20) * 0.04 }); await k.back()
    k.drop(clay); const me = k.put('face', 176, G - 22, { w: 0.6, t: 'happy' }); await k.fade(me, 1, 300)
    await k.look(176, G - 22); await k.to(k.a, { r: 8 }, 200); await k.wait(500); await k.to(k.a, { r: 0 }, 200)
  },
  relay: async (k) => {
    const team = [60, 120, 180].map((x) => k.twin(x, 0.7))
    await k.to(k.a, { o: 0 }, 200)
    await each(k, team, 60, (b) => k.to(b, { s: 0.7 }, 1))
    const w = k.put('wave', 40, 80, { w: 30, h: 10, v: 0.8, c: C.GOLD })
    for (const b of team) { await k.to(w, { x: b.x }, 400); await k.hop(8, b) }
    await k.to(w, { x: 260 }, 400); k.drop(w); await k.to(k.a, { o: 1 }, 300)
  },
  'snow-plough': async (k) => {
    const snow = k.draw(120, G, (i) => `<rect x="${-120 + i.v}" y="-18" width="${240 - i.v}" height="18" fill="#f4fbfb" stroke="${C.SOFT}"/>`, { z: 1 })
    const num = k.put('text', 170, G - 8, { t: String(k.int(10, 99)), h: 16, z: 0 })
    await k.fade(snow, 1, 200); k.a.x = -30
    await k.during(2400, (t) => { k.a.x = -30 + t * 290; snow.v = Math.max(0, k.a.x + 20); }); void num
    await k.look(170, G); await k.wait(200)
  },
}
void box
