// Moments: each plays once, when the real thing happens.

import { G, type Item, type Script } from '../engine'
import { each, glad, sky, stars } from '../moves'
import { C, p } from '../props'

/** Faces that fill the stage, then turn to look at you. */
const crowd = (n: number, size: number, card = ''): Script => async (k) => {
  await k.to(k.a, { y: G + 30, o: 0 }, 260)
  const cols = Math.ceil(Math.sqrt(n * 1.6))
  const fs = Array.from({ length: n }, (_, i) => k.put('face', 20 + (i % cols) * (200 / Math.max(1, cols - 1)), 24 + Math.floor(i / cols) * (100 / Math.max(1, Math.ceil(n / cols) - 1 || 1)), { w: size, s: 0 }))
  await each(k, fs, Math.min(60, 1400 / n), (f) => k.to(f, { s: 1 }, 160, 'back'))
  if (card) { const c = await k.pop('card', 120, 75, { w: 90, h: 34, t: card, c: C.GOLD, s: 1.3 }); void c }
  fs.forEach((f) => { f.t = 'happy' }); await k.wait(900)
}

export const MOMENT: Record<string, Script> = {
  hello: async (k) => {
    k.a.x = -40; await k.roll(110, 800)
    const e = await k.reach(140, G - 6, 200); await k.to(e, { x: 190 }, 400, 'out')
    await k.gaze(-1, 0.6); await k.wait(300); await k.gaze(1, 0.6); await k.to(k.a, { wide: 1.2 }, 120)
    await k.walk(150, 100); await k.reach(150, 60, 300)
    for (let i = 0; i < 3; i++) { await k.to(e, { x: 160, r: 20 }, 140); await k.to(e, { x: 140, r: -20 }, 140) }
    await k.back(); await glad(k)
  },
  'first-agent': async (k) => { const c = await k.pop('card', 120, 40, { w: 52, h: 34, v: 3, s: 1.2 }); const l = k.put('beam', 120, 0, { w: 50, v: 1, r: 90, z: -1 }); await k.fade(l, 1, 300); k.watch(c); await k.to(c, { y: 34 }, 600, 'out'); await glad(k); void l },
  'first-call-ever': async (k) => {
    await sky(k, C.NIGHT, 400); const ph = await k.pop('phone', 180, 92, { s: 1.5 })
    await k.wait(700); const r = k.put('rings', 180, 92, { z: -1 }); await k.during(800, (t) => { r.v = t; ph.r = Math.sin(t * 60) * 8 }); ph.r = 0
    await k.to(k.a, { wide: 1.3 }, 120); await k.wait(700); k.drop(r)
  },
  'first-stranger': async (k) => { const d = k.put('door', 200, G, { s: 1.2 }); await k.fade(d, 1, 160); await k.to(d, { v: 1 }, 400); const q = k.put('text', 200, 70, { t: '?', h: 30, c: C.GOLD }); await k.fade(q, 1, 200); await k.walk(150, 80); await k.nod(2); await glad(k) },
  '10-conversations': async (k) => {
    await k.walk(36, 140)
    const cups: Item[] = []
    let n = 0
    for (const row of [4, 3, 2, 1]) for (let i = 0; i < row; i++) { const c = k.put('cup', 140 + (i - (row - 1) / 2) * 22, -10, { s: 1.1 }); cups.push(c); await k.to(c, { y: G - 12 - (4 - row) * 17 }, 160, 'in'); n++ }
    void n; await glad(k)
  },
  '100-conversations': crowd(100, 0.17),
  '1-000-conversations': crowd(40, 0.27, '1,000'),
  '10-000-conversations': crowd(40, 0.27, '10,000'),
  'first-full-hour': async (k) => { const c = k.put('clock', 120, 66, { w: 52, z: -1 }); await k.fade(c, 1, 200); await k.to(k.a, { y: 30, s: 0.5 }, 300); await k.during(2200, (t) => { const a = t * 6.283 - 1.57; k.a.x = 120 + Math.cos(a) * 40; k.a.y = 66 + Math.sin(a) * 40 + 10; c.v = t }); await k.to(k.a, { x: 120, y: G, s: 1 }, 400) },
  '1-000-minutes': async (k) => { const c = k.put('clock', 120, 66, { w: 52, z: -1 }); await k.fade(c, 1, 200); await k.to(k.a, { y: 30, s: 0.5 }, 300); await k.during(2800, (t) => { const a = t * 12.57 - 1.57; k.a.x = 120 + Math.cos(a) * 40; k.a.y = 76 + Math.sin(a) * 40; c.v = t * 2 }); await k.to(k.a, { x: 120, y: G, s: 1 }, 400); await k.during(900, (t) => { k.a.lx = Math.cos(t * 30) * (1 - t); k.a.ly = Math.sin(t * 30) * (1 - t) }) },
  'best-day-so-far': async (k) => { const ax = k.put('axis', 40, G, { w: 170, h: 90 }); const top = k.put('rod', 125, 38, { w: 170, h: 2, c: C.SOFT }); const b = k.put('bar', 180, G, { w: 26, v: 10, c: C.GOLD }); await k.all(k.fade(ax, 1, 160), k.fade(top, 1, 160), k.fade(b, 1, 160), k.walk(150, 100)); await k.to(b, { v: 120 }, 900, 'back'); top.c = C.GOLD; await glad(k) },
  'first-perfect-score': async (k) => { const f = await k.pop('frame', 180, 60, { w: 56, h: 40, t: '10/10' }); await k.walk(130, 100); for (const r of [8, -5, 2, 0]) await k.to(f, { r }, 200); await glad(k) },
  'first-document': async (k) => { const s = k.put('shelf', 160, 70, { w: 100 }), r = k.put('ribbon', 160, 50, { s: 0.6 }); await k.all(k.fade(s, 1, 160), k.fade(r, 1, 160)); const d = await k.pop('page', 140, 52, { v: 5, s: 0.7 }); await k.to(r, { v: 1 }, 300); await k.to(r, { y: 160 }, 400, 'in'); void d; await glad(k) },
  'first-shared-link': async (k) => { const road = k.draw(120, G, () => p('M-120 0L-10 -60H10L120 0', C.SOFT, C.INK), { z: -2 }); await k.all(k.fade(road, 1, 200), k.walk(34, 140)); const l = await k.pop('link', 120, 110, { s: 1.2 }); await k.to(l, { y: 70, s: 0.1 }, 1600, 'out'); k.watch({ x: 120, y: 68 }); await k.wait(400) },
  'first-visitor-on-a-link': async (k) => { const d = k.put('door', 200, G, { s: 1.2, z: -1 }); await k.fade(d, 1, 160); await k.during(300, (t) => { d.r = Math.sin(t * 40) * 2 }); d.r = 0; await k.walk(170, 220); await k.to(d, { v: 1 }, 300); await glad(k) },
  'first-teammate': async (k) => { const c1 = k.put('chair', 90, G, { z: -1 }), c2 = k.put('chair', 170, G, { o: 0, z: -1 }); await k.fade(c1, 1, 160); await k.walk(150, 100); await k.to(c2, { o: 1 }, 300); await k.walk(110, 100); await glad(k) },
  'new-number': async (k) => { const ph = k.put('deskphone', 180, 76, { s: 1.3 }); await k.fade(ph, 1, 200); const s = k.put('spark', 196, 56, { w: 10 }); await k.to(s, { s: 1.6, o: 0 }, 400); await k.nod(1) },
  'tenth-agent': async (k) => { await k.to(k.a, { o: 0 }, 200); const fs = Array.from({ length: 10 }, (_, i) => k.put('face', 18 + i * 22.5, 96, { w: 0.34, s: 0 })); await each(k, fs, 60, (f) => k.to(f, { s: 1 }, 160, 'back')); const odd = fs[k.int(2, 8)]!; await k.to(odd, { sx: -1 }, 200); await k.wait(500); await k.to(odd, { sx: 1 }, 200); await k.wait(400) },
  'one-year-together': async (k) => { const dr = k.put('drawer', 180, 96, { s: 1.2 }); await k.all(k.fade(dr, 1, 160), k.walk(110, 100)); await k.to(dr, { v: 1 }, 300); const ph = k.put('frame', 180, 90, { w: 40, h: 30 }); const me = k.put('face', 0, 0, { on: ph, w: 0.4 }); await k.to(ph, { y: 50, s: 1.4 }, 500); await k.look(180, 50); await k.wait(900); void me; await glad(k) },
  'your-hundredth-visit': async (k) => { const ch = k.put('chair', 170, G, { c: C.GOLD }); await k.fade(ch, 1, 200); await k.walk(130, 100); await k.look(170, 100); await k.wait(300); await k.gaze(0, 0.2); await k.nod(1) },
  'back-after-a-month': async (k) => { const dust = Array.from({ length: 10 }, () => k.put('ball', 120 + k.rnd(-26, 26), G - 44 + k.rnd(-4, 4), { w: 1.6, c: C.SOFT })); await k.wait(300); await k.shake(3, 8); await k.all(...dust.map((d) => k.arc(d, d.x + k.rnd(-40, 40), G, 20, 500))); await k.blink(2) },
  'late-night': async (k) => { await sky(k); const l = k.put('lamp', 170, G, { v: 1 }); await k.fade(l, 1, 200); await k.to(l, { v: 0.4 }, 600); await k.gaze(1, 0.6); await k.wait(1400) },
  'very-early': async (k) => { await sky(k); k.face('sleep'); await k.wait(500); k.face('eyes'); await k.to(k.a, { squint: 0.8 }, 200); await k.wait(400); const s = k.put('sky', 120, 75, { c: '#f3d98b', z: -19, o: 0 }); await k.to(s, { o: 1 }, 700); await k.to(k.a, { squint: 0 }, 200); const sun = k.put('sun', 196, 50, { s: 0 }); await k.to(sun, { s: 1 }, 400, 'back') },
  'friday-evening': async (k) => { const t = k.put('table', 120, G, { w: 120, z: -1 }); await k.fade(t, 1, 160); for (const x of [80, 160]) { const c = k.put('chair', x, G, { z: -1 }); await k.fade(c, 1, 100); await k.to(c, { y: G - 46, r: 180 }, 300, 'back') } await glad(k) },
  'monday-morning': async (k) => { const c = await k.pop('calendar', 180, 60, { t: 'Sun', s: 1.5 }); await k.to(c, { sy: 0 }, 160); c.t = 'Mon'; await k.to(c, { sy: 1 }, 200); await k.during(700, (t) => { k.a.r = Math.sin(t * 12.6) * 10 }); k.a.r = 0 },
  weekend: async (k) => { const s = [k.put('card', -12, 22, { on: k.a, w: 16, h: 8, t: ' ', c: C.GOLD }), k.put('card', 12, 22, { on: k.a, w: 16, h: 8, t: ' ', c: C.GOLD })]; await k.wait(600); await k.gaze(0, 1); await k.to(k.a, { wide: 1.2 }, 100); await k.gone(...s); await k.gaze(1, 0) },
  'new-year': async (k) => { const y = new Date().getFullYear(); const c = await k.pop('card', 0, -6, { on: k.a, w: 40, h: 14, t: String(y), c: C.GOLD }); await k.to(c, { sy: 0 }, 200); c.t = String(y + 1); await k.to(c, { sy: 1 }, 300, 'back'); await glad(k, 2) },
  holi: async (k) => { const puffs = Array.from({ length: 14 }, (_, i) => k.put('puff', 120, 90, { c: i % 2 ? C.GOLD : '#2f9a6a', s: 0.2 })); await k.all(...puffs.map((f) => k.to(f, { x: k.rnd(30, 210), y: k.rnd(20, 110), s: k.rnd(1, 1.8) }, 600, 'out'))); for (let i = 0; i < 2; i++) await k.squash(0.7); await k.all(...puffs.map((f) => k.to(f, { o: 0 }, 600))) },
  diwali: async (k) => { await sky(k); const ds = [0, 1, 2, 3, 4].map((i) => k.put('candle', 40 + i * 40, G - 4, { s: 1.2 })); await k.all(...ds.map((d) => k.fade(d, 1, 200))); for (const d of ds) { await k.reach(d.x, d.y - 14, 220); d.v = 1 } await k.back(); await glad(k) },
  eid: async (k) => { await sky(k); stars(k, 12, 60); const t = await k.pop('telescope', 90, 80, { r: -30, s: 1.1 }); void t; await k.walk(60, 100); await k.gaze(1, -0.8); const m = k.put('moon', 200, 26, { v: 1.4, o: 0 }); await k.to(m, { o: 1 }, 600); await k.to(k.a, { wide: 1.2 }, 120); await k.gaze(0, 0.5); await glad(k) },
  christmas: async (k) => { const tr = k.put('pine', 180, G, { s: 2 }); await k.all(k.fade(tr, 1, 200), k.walk(110, 100)); const e = await k.reach(180, 30, 500); void e; await k.wait(600); await k.back(); await glad(k) },
  'independence-day': async (k) => { const f = k.put('tri', 170, G, { s: 1.2 }); await k.fade(f, 1, 200); await k.walk(130, 100); await k.look(186, 60); await k.to(k.a, { sy: 1.06 }, 300); await k.wait(1000); await k.to(k.a, { sy: 1 }, 200) },
  'first-rain': async (k) => { const c = await k.pop('cloud', 150, 40, { s: 1.4 }); void c; await k.gaze(0.3, -1); const d = k.put('drop', 136, 46); await k.to(d, { y: G - 46 }, 600, 'in'); k.drop(d); await k.to(k.a, { blink: 1 }, 80); await k.to(k.a, { blink: 0 }, 200); await glad(k) },
  'leap-day': async (k) => { const c = await k.pop('calendar', 170, 66, { t: '29', s: 1.6 }); await k.look(170, 66); await k.to(k.a, { r: 10, squint: 0.4 }, 200); const b = await k.pop('book', 60, 90, { v: 1, s: 1.3 }); void b; await k.look(60, 90); await k.wait(600); await k.to(k.a, { r: 0, squint: 0 }, 200); await k.nod(2); void c },
  'shortest-day': async (k) => { const s = k.put('sun', -20, 60, {}); await k.during(1300, (t) => { s.x = -20 + t * 280; s.y = 60 - Math.sin(t * Math.PI) * 30; k.a.lx = (s.x - 120) / 120 }); k.drop(s); await k.blink() },
  'cricket-final': async (k) => { const sc = await k.pop('card', 200, 36, { w: 50, h: 22, t: 'Final' }); const w = await k.pop('page', 60, 90, { v: 5, s: 1.2 }); void w; for (let i = 0; i < 3; i++) { await k.to(k.a, { arot: 60 }, 200); await k.wait(400); sc.t = i === 1 ? '6' : '4'; await k.to(k.a, { arot: 0 }, 200); await k.wait(400) } },
  'new-version': async (k) => { await k.walk(260, 160); await k.wait(300); k.a.x = 260; const sh = k.put('spark', 0, -40, { on: k.a, w: 8 }); await k.walk(120, 100); await k.to(sh, { s: 1.5, o: 0 }, 400); await glad(k) },
}
