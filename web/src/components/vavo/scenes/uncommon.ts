// Uncommon stories: any wait over two seconds, and the Home card. Seen now and then.

import { G, type Script } from '../engine'
import { each, glad } from '../moves'
import { box, C, dot, p } from '../props'

export const UNCOMMON: Record<string, Script> = {
  jigsaw: async (k) => {
    const pz = k.draw(170, 74, (i) => [0, 1, 2, 3].map((j) => (j === 3 && i.v < 1 ? box(j % 2 * 30 - 30, Math.floor(j / 2) * 30 - 30, 30, 30, 2, 'none', C.SOFT, 2) : box(j % 2 * 30 - 30, Math.floor(j / 2) * 30 - 30, 30, 30, 2, j % 2 ? C.SOFT : C.TEAL))).join(''), { z: -1 })
    await k.all(k.fade(pz, 1, 200), k.walk(80, 130))
    await k.look(185, 89); await k.wait(300); await k.gaze(-1, 0); await k.gaze(1, 0); await k.to(k.a, { r: 10 }, 200); await k.wait(300)
    const e = await k.reach(185, 89, 500); await k.to(e, { s: 2.4 }, 200); pz.v = 1; await k.wait(400); await k.back(); await glad(k)
  },
  'snail-race': async (k) => {
    const a = k.put('snail', 20, 60, { c: C.TEAL, s: 1.4 }), b = k.put('snail', 20, 96, { c: C.GOLD, s: 1.4 })
    await k.all(k.fade(a, 1, 160), k.fade(b, 1, 160)); k.watch(b)
    await k.during(3000, (t) => { a.x = 20 + t * 180; b.x = 20 + t * 140 + Math.sin(t * 8) * 4; k.a.y = G - Math.abs(Math.sin(t * 14)) * 6 })
    await k.to(b, { x: 220 }, 700); await glad(k)
  },
  'vending-machine': async (k) => {
    const m = k.put('machine', 170, G, { s: 1.3 }); await k.all(k.fade(m, 1, 160), k.walk(96, 130))
    await k.reach(190, 62, 300); await k.tap(1); await k.back()
    const c = k.put('card', 155, 66, { w: 20, h: 14, t: ' ', c: C.GOLD, z: 1 }); await k.to(c, { y: 74 }, 400); await k.wait(400)
    await k.to(k.a, { x: 132, r: 10 }, 120); await k.all(k.to(k.a, { x: 96, r: 0 }, 260), k.to(c, { y: 108 }, 300, 'in'))
    await k.reach(155, 108, 300); await k.all(k.reach(120, 60, 300), k.to(c, { x: 120, y: 60 }, 300)); await k.back(); k.drop(c); await glad(k)
  },
  'hat-in-the-wind': async (k) => {
    const h = k.put('hat', 0, -24, { on: k.a, t: 'cap' }); await k.wait(400)
    h.on = undefined; h.x = 120; h.y = G - 50
    const puffs = [0, 1, 2].map((i) => k.put('wave', 20 + i * 30, 50 + i * 20, { w: 30, h: 4, v: 0.5, c: C.SOFT }))
    await k.all(...puffs.map((w) => k.to(w, { x: w.x + 200, o: 0 }, 900)), k.arc(h, 210, G - 10, 40, 900, 200))
    await k.walk(180, 160); await k.all(k.arc(h, 120, G - 50, 30, 700, -200), k.walk(120, 120))
    h.on = k.a; h.x = 0; h.y = -24; await k.to(k.a, { wide: 1.2 }, 120); await k.to(k.a, { wide: 1 }, 200); await k.wait(300)
  },
  'wind-up': async (k) => {
    const key = await k.pop('key', -32, -2, { on: k.a, r: 90, s: 0.8 })
    for (let i = 0; i < 4; i++) await k.to(key, { sx: -1 }, 120).then(() => k.to(key, { sx: 1 }, 120))
    let sp = 120
    await k.during(2600, (t, dt) => { k.a.x += Math.sin(k.time * 2) * sp * dt; sp = 120 * (1 - t); k.a.y = G - Math.abs(Math.sin(k.time * 14)) * 5 * (1 - t); key.sx = Math.cos(k.time * 10) })
    await k.to(k.a, { r: 10 }, 400)
  },
  'spring-box': async (k) => {
    const a = k.put('box', 70, G - 12, { v: 0 }), b = k.put('box', 180, G - 12, { v: 0 })
    await k.all(k.fade(a, 1, 160), k.fade(b, 1, 160), k.walk(70, 130))
    await k.to(a, { v: 1 }, 200); await k.look(70, 110); await k.to(k.a, { y: G + 30, o: 0 }, 200)
    await k.wait(400); k.a.x = 180; await k.to(b, { v: 1 }, 100)
    const s = k.put('spring', 180, G - 20, { v: 0, z: -1 }); await k.all(k.to(k.a, { y: G - 70, o: 1 }, 260, 'back'), k.to(s, { v: 1 }, 260, 'back'))
    await k.gaze(-1, 0.4); await k.wait(400); await k.all(k.to(k.a, { y: G }, 300, 'in')); k.drop(s)
  },
  'ping-pong': async (k) => {
    const wall = k.put('board', 226, 80, { w: 10, h: 96, c: C.SOFT }); const pd = k.put('paddle', 26, 0, { on: k.a, s: 0.9 }); const b = k.put('ball', 150, 70, { w: 4 })
    await k.all(k.fade(wall, 1, 160), k.walk(60, 130)); k.watch(b)
    let vx = 160; let n = 0
    await k.loop((dt) => { b.x += vx * dt; b.y = 70 + Math.sin(b.x * 0.05) * 14; if (b.x > 214) vx = -Math.abs(vx) * 1.06; if (b.x < 92 && vx < 0) { n++; vx = Math.abs(vx) * 1.06; pd.r = -30 } pd.r *= 0.9; return n < 4 || b.x > 92 })
    await k.to(b, { x: -20 }, 200); k.drop(b, pd); await k.gaze(-1, 0); await k.wait(300)
  },
  limbo: async (k) => {
    const bar = k.put('rod', 120, G - 50, { w: 80, h: 4, c: C.GOLD }); await k.all(k.fade(bar, 1, 160), k.walk(30, 130))
    for (const [y, sy] of [[G - 50, 1], [G - 34, 0.7], [G - 20, 0.42]] as const) { await k.to(bar, { y }, 200); await k.to(k.a, { sy, sx: 2 - sy, r: -8 }, 200); await k.walk(210, 120); await k.to(k.a, { sy: 1, sx: 1, r: 0 }, 200); await k.walk(30, 200) }
    await glad(k)
  },
  stilts: async (k) => {
    k.a.x = -40; k.a.y = 60
    const st = [-10, 10].map(() => k.put('pole', 0, G, { h: 0, w: 3 }))
    const legs = () => st.forEach((s, i) => { s.x = k.a.x + (i ? 10 : -10) + Math.sin(k.time * 10 + i * 3) * 4; s.h = G - k.a.y })
    await k.during(1600, (t) => { k.a.x = -40 + t * 160; k.a.r = Math.sin(t * 20) * 6; legs() })
    k.a.r = 0
    for (let i = 0; i < 3; i++) await k.during(260, (t) => { k.a.y = 60 + (i + t) * 22; legs() })
    await k.gone(...st); await k.to(k.a, { y: G }, 200); await glad(k)
  },
  'bubble-wrap': async (k) => {
    const w = k.draw(170, 92, (i) => Array.from({ length: 12 }, (_, j) => dot((j % 4) * 14 - 21, Math.floor(j / 4) * 14 - 14, 5.5, j < i.v ? 'none' : 'rgba(170,215,212,.6)', C.TEAL, 1.6)).join(''))
    await k.all(k.fade(w, 1, 160), k.walk(90, 130))
    await k.reach(149, 78, 300); w.v = 1; await k.tap(1); await k.gaze(-1, -0.4); await k.wait(300); await k.gaze(1, -0.4)
    for (let n = 2; n <= 12; n++) { await k.reach(149 + ((n - 1) % 4) * 14, 78 + Math.floor((n - 1) / 4) * 14, 70); w.v = n }
    await k.back(); await glad(k)
  },
  'photo-booth': async (k) => {
    const cur = k.draw(120, G, () => box(-44, -92, 88, 92, 3, C.SOFT), { z: -2 }); await k.fade(cur, 1, 160)
    const faces = ['eyes', 'happy', 'sleep', 'eyes'] as const
    for (const f of faces) { k.face(f); k.a.r = k.rnd(-10, 10); const fl = k.put('sky', 120, 75, { c: '#fff', z: 9 }); await k.to(fl, { o: 0 }, 260); k.drop(fl); await k.wait(400) }
    k.face('eyes'); k.a.r = 0
    const strip = k.draw(196, 60, () => box(-11, -44, 22, 88, 2, C.PAPER) + [0, 1, 2, 3].map((j) => box(-8, -41 + j * 21, 16, 18, 2, C.TEAL, 'none')).join(''))
    await k.fade(strip, 1, 300); await k.look(196, 60); await k.nod(1)
  },
  'lost-eye': async (k) => {
    const e = await k.reach(150, G - 6, 300); await k.all(k.to(e, { x: 200, r: 360 }, 600, 'out'))
    k.watch(null); await k.to(k.a, { squint: 0.9 }, 200); await k.gaze(-0.8, 0.5); await k.walk(160, 70); await k.gaze(0.8, 0.5); await k.wait(300)
    await k.walk(190, 70); await k.to(k.a, { squint: 0, wide: 1.2 }, 120); await k.back(); await k.walk(120, 130)
  },
  'hula-hoop': async (k) => {
    const h = k.put('hoop', 120, G - 70, { w: 36 }); await k.fade(h, 1, 160); await k.to(h, { y: G - 22 }, 300, 'in')
    await k.during(2400, (t) => { const w = t * 40; k.a.x = 120 + Math.sin(w) * 5; h.x = 120 - Math.sin(w) * 9; h.r = Math.sin(w) * 8; if (t > 0.85) h.y = G - 22 + (t - 0.85) * 120 })
    await k.gone(h)
  },
  'paper-round': async (k) => {
    const hs = [70, 140, 210].map((x) => k.put('house', x, G, { s: 1.1, z: -2 }))
    await k.all(...hs.map((h) => k.fade(h, 1, 160))); k.a.x = -30
    for (const [i, h] of hs.entries()) {
      await k.walk(h.x - 40, 140)
      const pp = k.put('card', k.a.x + 10, G - 40, { w: 12, h: 6, t: ' ' })
      if (i === 2) { await k.arc(pp, h.x, G - 22, 30, 400); h.v = 1; await k.to(k.a, { wide: 1.2, r: -6 }, 100); await k.wait(300); await k.to(k.a, { wide: 1, r: 0 }, 160) } else await k.arc(pp, h.x, G - 4, 20, 400)
    }
  },
  pigeon: async (k) => {
    const b = k.put('bird', 260, 20, { v: 1 }); k.watch(b); await k.to(b, { x: 128, y: G - 52 }, 1000, 'out'); b.v = 0
    k.watch(null); await k.to(k.a, { blink: 0.2, sy: 0.96 }, 300); await k.gaze(0, -1); await k.wait(1400)
    for (let i = 0; i < 2; i++) { await k.to(b, { r: 10 }, 120); await k.to(b, { r: 0 }, 120) }
    b.v = 1; await k.to(b, { x: -30, y: 10 }, 800, 'in'); await k.gaze(-1, -0.6)
  },
  'spinning-plates': async (k) => {
    const sticks = [60, 120, 180].map((x) => k.put('pole', x, G - 30, { h: 50 }))
    const plates = [60, 120, 180].map((x) => k.put('plate', x, G - 82, {}))
    await k.all(k.to(k.a, { x: 30 }, 300), ...[...sticks, ...plates].map((s) => k.fade(s, 1, 160)))
    const wob = [0, 0, 0]
    await k.during(3600, (_, dt) => {
      wob.forEach((w, i) => { wob[i] = w + dt * 0.5; plates[i]!.r = Math.sin(k.time * 9 + i) * wob[i]! * 18; plates[i]!.sx = 0.6 + 0.4 * Math.abs(Math.cos(k.time * 8 + i)) })
      const worst = wob.indexOf(Math.max(...wob)); if (wob[worst]! > 0.8) { k.a.x += ((worst * 60 + 60) - k.a.x) * 0.2; if (Math.abs(k.a.x - (worst * 60 + 60)) < 6) wob[worst] = 0 }
    })
    await glad(k)
  },
  sleepwalking: async (k) => {
    const ob = [70, 150].map((x) => k.put('box3', x, G - 10, { w: 20, h: 20, c: C.SOFT }))
    await k.all(...ob.map((o) => k.fade(o, 1, 160))); k.face('sleep'); k.a.x = -30
    for (const x of [50, 90, 130, 170]) { if (x === 90 || x === 170) { await k.arc(k.a, x, G, 26, 400) } else await k.walk(x, 50) }
    await k.walk(260, 50); k.face('eyes')
  },
  'statue-game': async (k) => {
    for (let i = 0; i < 5; i++) { const still = k.chance(0.5); if (still) { await k.wait(500); continue } await k.walk(k.rnd(60, 180), 160); k.a.r = k.rnd(-15, 15); await k.wait(400); k.a.r = 0 }
  },
  ironing: async (k) => {
    const ch = k.draw(170, 92, (i) => { let d = 'M-40 0'; for (let x = -40; x <= 40; x += 8) d += `L${x} ${((x / 8) % 2 ? -6 : 6) * (1 - i.v)}`; return p(d, 'none', C.TEAL, 3) })
    await k.all(k.fade(ch, 1, 160), k.walk(80, 130))
    const ir = await k.pop('card', 130, 76, { w: 30, h: 14, t: ' ', c: C.GOLD })
    await k.all(k.to(ir, { x: 210 }, 900), k.to(ch, { v: 1 }, 900)); await k.gone(ir); await glad(k)
  },
  'snow-globe': async (k) => {
    const g = await k.pop('globe', 170, 84, { s: 1.2 }); await k.walk(110, 130)
    for (let i = 0; i < 4; i++) { await k.to(g, { r: 14 }, 80); await k.to(g, { r: -14 }, 80) } g.r = 0
    const fl = Array.from({ length: 30 }, () => k.put('flake', k.rnd(10, 230), k.rnd(-20, 0), { w: 1.8 }))
    await k.during(2200, (_, dt) => { fl.forEach((f) => { f.y += dt * 40; f.x += Math.sin(k.time + f.y) * 0.3 }) })
    await k.shake(2, 6)
  },
  'glass-door': async (k) => {
    const gd = k.draw(170, G, () => `<rect x="-6" y="-90" width="12" height="90" fill="rgba(170,215,212,.4)" stroke="${C.INK}" stroke-width="2"/>`, { z: 1 })
    await k.all(k.fade(gd, 1, 160), k.walk(60, 130))
    await k.walk(142, 160); await k.squash(0.8); await k.to(k.a, { x: 130 }, 120)
    const rag = await k.pop('card', 160, 90, { w: 14, h: 10, t: ' ', c: C.GOLD }); for (const y of [80, 100, 86]) await k.to(rag, { y }, 160); await k.gone(rag)
    await k.reach(160, 80, 200); await k.to(gd, { sx: 0.1 }, 200); await k.back(); await k.walk(200, 120); await k.to(gd, { sx: 1 }, 200); await k.walk(260, 140)
  },
  recharge: async (k) => {
    const b = k.put('battery', 0, -46, { on: k.a, v: 0.12 }); await k.fade(b, 1, 160); await k.to(k.a, { blink: 0.6, sy: 0.92 }, 400)
    const so = k.put('socket', 200, 100, {}), c = k.put('thread', 140, 112, { x2: 52, y2: -12, v: 10 }); await k.all(k.fade(so, 1, 160), k.fade(c, 1, 160))
    await k.all(k.to(b, { v: 1 }, 1400), k.to(k.a, { blink: 0, sy: 1 }, 1400)); await k.gone(c, so, b); await glad(k)
  },
  'yo-yo': async (k) => {
    const e = await k.reach(140, 60, 200); const s = k.put('line', 140, 46, { x2: 0, y2: 14, v: 1, w: 1.4 })
    for (let i = 0; i < 3; i++) { await k.all(k.to(e, { y: G - 8, r: 720 }, 360, 'in'), k.to(s, { y2: G - 54 }, 360, 'in')); await k.all(k.to(e, { y: 60, r: 0 }, 360, 'out'), k.to(s, { y2: 14 }, 360, 'out')) }
    k.drop(s)
  },
  'bad-magician': async (k) => {
    const cups = [80, 120, 160].map((x) => k.put('cup', x, G - 6, { s: 1.8, r: 180 }))
    await k.all(...cups.map((c) => k.fade(c, 1, 160)))
    const e = await k.reach(120, G - 6, 300); await k.to(cups[1]!, { y: G - 10 }, 60); e.o = 0
    for (let i = 0; i < 5; i++) { const [a, b] = k.pick([[0, 1], [1, 2], [0, 2]] as const); await k.all(k.to(cups[a]!, { x: cups[b]!.x }, 220), k.to(cups[b]!, { x: cups[a]!.x }, 220)) }
    for (const c of cups) { await k.to(c, { y: G - 30 }, 150); await k.wait(150); await k.to(c, { y: G - 6 }, 150) }
    await k.to(k.a, { squint: 0.8, r: 10 }, 200); await k.wait(400); e.o = 1; e.x = 230; await k.look(230, 60); await k.to(k.a, { squint: 0, r: 0 }, 200)
  },
  'dog-walk': async (k) => {
    const e = await k.reach(160, G - 10, 300); const l = k.put('thread', 132, G - 24, { w: 1.6, v: 6 })
    await k.during(2600, (t) => { k.a.x = 60 + t * 80; e.x = k.a.x + 40 + Math.sin(t * 20) * 6; e.y = G - 10 - Math.abs(Math.sin(t * 12)) * 6; l.x = k.a.x + 12; l.x2 = e.x - l.x; l.y2 = e.y - l.y; k.a.y = G - Math.abs(Math.sin(t * 10)) * 3 })
    k.drop(l)
  },
  'wet-paint': async (k) => {
    const w = k.put('board', 170, 86, { w: 60, h: 70, c: C.TEAL }), s = k.put('sign', 210, G, { t: 'Wet', w: 34 })
    await k.all(k.fade(w, 1, 160), k.fade(s, 1, 160), k.walk(110, 130)); await k.look(210, 80); await k.wait(400)
    await k.reach(150, 86, 300); await k.tap(1); k.eye!.c = C.TEAL; await k.to(k.a, { wide: 1.2 }, 100); await k.back(); await k.gaze(-1, 0); await k.gaze(1, 0)
  },
}
void each
