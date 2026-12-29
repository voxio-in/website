// Saving and publishing: the answer to something you just did, so most are over in about a second.

import { G, type Script } from '../engine'
import { desk, glad, sky, stars } from '../moves'
import { C, gold, p } from '../props'

export const SAVE: Record<string, Script> = {
  'tucked-in': async (k) => {
    const c = k.put('card', 210, G - 5, { w: 64, h: 12, t: ' ', z: -1 })
    await k.to(k.a, { y: G - 15 }, 130, 'out'); await k.to(c, { x: 120 }, 200, 'out')
    await k.to(k.a, { y: G - 11, sy: 0.88 }, 90, 'in'); await k.to(k.a, { sy: 1 }, 140, 'back'); k.face('happy'); await k.wait(300)
  },
  'button-up': async (k) => {
    const f = await k.pop('folder', 186, 98, { s: 1.5 }, 140)
    await k.look(186, 98, 90)
    const c = k.put('card', 186, 46, { w: 34, h: 22, z: -1 })
    await k.to(c, { y: 96 }, 200, 'in'); k.drop(c)
    await k.to(f, { sy: 0.9 }, 60); await k.to(f, { sy: 1 }, 110, 'back'); await k.nod(1)
  },
  'stamp-of-gold': async (k) => {
    await k.pop('page', 184, 88, { v: 6, s: 1.4 }, 140)
    await k.reach(190, 60, 180); await k.to(k.eye!, { y: 102, s: 1.1 }, 90, 'in')
    k.draw(190, 102, () => `<circle r="13" fill="none" stroke="${C.GOLD}" stroke-width="2.6"/>` + gold(C.GOLD, 1.2))
    await k.back(220); await k.wait(360)
  },
  'version-shelf': async (k) => {
    const s = k.put('shelf', 190, 84, { w: 76 }), b = [0, 1, 2].map((i) => k.put('spine', 164 + i * 11, 84, { h: 28, c: C.SOFT }))
    await k.all(...[s, ...b].map((x) => k.fade(x, 1, 110)))
    const n = k.put('spine', 138, 60, { h: 30, c: C.GOLD })
    k.watch(n); await k.arc(n, 197, 84, 24, 300); await k.nod(1); await k.wait(200)
  },
  undo: async (k) => {
    const ar = k.draw(120, 42, () => p('M-16 -2H8a11 11 0 0 1 0 22H-4M-7 -12L-17 -2L-7 8', 'none', C.TEAL, 5)); await k.fade(ar, 1, 120)
    for (let i = 0; i < 3; i++) { await k.to(k.a, { x: k.a.x - 18, y: G - 5, lx: 0.8, r: 4 }, 110, 'out'); await k.to(k.a, { y: G, r: 0 }, 90, 'in') }
    await k.wait(200)
  },
  'open-sign': async (k) => {
    const s = await desk(k, 'hang', { t: 'Closed', w: 56, s: 1.5 }, 172, 78)
    await k.reach(172, 84, 200); await k.to(s, { sx: 0 }, 140); s.t = 'Open'; s.c = C.GOLD; await k.to(s, { sx: 1 }, 200, 'back')
    await k.all(k.back(240), k.during(600, (t) => { s.r = Math.sin(t * 14) * 8 * (1 - t) })); await glad(k)
  },
  ribbon: async (k) => {
    const r = k.put('ribbon', 120, 66, { s: 1.7 })
    await k.fade(r, 1, 200)
    const s = await k.pop('scissors', 160, 92, { r: -100, v: 1, s: 1.2 }, 160)
    await k.look(130, 80); await k.to(s, { x: 122, y: 84 }, 260)
    for (let i = 0; i < 2; i++) { await k.to(s, { v: 0.2 }, 90); await k.to(s, { v: 1 }, 90) }
    await k.to(s, { v: 0 }, 80); await k.to(r, { v: 1 }, 200, 'in')
    await k.all(k.to(r, { y: 190 }, 420, 'in'), k.to(s, { o: 0 }, 160))
    for (let i = 0; i < 18; i++) { const c = k.put('rod', 120, 60, { w: 8, h: 4.5, c: i % 2 ? C.GOLD : C.TEAL, z: -1 }); void k.arc(c, k.rnd(10, 230), 170, k.rnd(30, 70), k.rnd(700, 1100), k.rnd(-400, 400)).catch(() => {}) }
    await glad(k, 2)
  },
  'flag-on-the-hill': async (k) => {
    const h = k.put('hill', 176, 132, { h: 64, s: 0.6, z: -2 }), f = k.put('flag', 168, 106, { c: C.SOFT, z: -3 })
    await k.all(k.fade(h, 1, 160), k.fade(f, 1, 160), k.walk(64, 140)); await k.look(180, 56)
    await k.to(f, { s: 0 }, 300, 'in'); f.c = C.GOLD; await k.to(f, { s: 1 }, 460, 'back'); await k.nod(1); await k.wait(300)
  },
  'take-off': async (k) => {
    const run = k.draw(120, G + 4, () => p('M-130 0H130', 'none', C.INK, 2.4) + Array.from({ length: 8 }, (_, j) => p(`M${-120 + j * 34} 8h16`, 'none', C.GOLD, 3)).join(''), { z: -4 })
    await k.all(k.fade(run, 1, 140), k.walk(206, 160))
    const c = k.put('card', -30, G - 12, { w: 40, h: 16 }), w = k.put('wing', 0, 2, { on: c, s: 1.1 })
    k.watch(c); await k.to(c, { x: 96 }, 620, 'in')
    await k.all(k.to(c, { x: 280, y: -20, r: -24 }, 900), k.to(k.a, { blink: 0.5, sy: 0.9 }, 300).then(() => k.to(k.a, { blink: 0, sy: 1 }, 300)))
    k.drop(c, w); await k.hop(10); await k.wait(240)
  },
  'ship-launch': async (k) => {
    const wa = k.put('water', 190, 114, { z: 3, s: 0.7 }), ramp = k.put('line', 52, 96, { x2: 70, y2: 18, w: 5, v: 1 }), b = k.put('boat', 84, 84, { r: 14, s: 1.1 })
    await k.all(...[wa, ramp, b].map((i) => k.fade(i, 1, 200)), k.walk(30, 140))
    const bo = await k.pop('bottle', 44, 64, { s: 0.7 }, 140)
    await k.arc(bo, 62, 86, 14, 260, 200); k.drop(bo)
    const sp = k.put('spark', 62, 86, { w: 16 })
    k.watch(b); await k.all(k.to(sp, { s: 1.6, o: 0 }, 320), k.to(b, { x: 138, y: 100 }, 620, 'in'))
    for (let i = 0; i < 8; i++) { const d = k.put('drop', 140, 108, { z: 4 }); void k.arc(d, 140 + k.rnd(-40, 50), 130, k.rnd(20, 50), 520).then(() => k.drop(d)).catch(() => {}) }
    await k.to(b, { r: -8, y: 106 }, 260); await k.to(b, { r: 5, y: 100 }, 260); await k.to(b, { x: 290, r: 0 }, 1200, 'in'); await k.nod(1)
  },
  lantern: async (k) => {
    await sky(k); stars(k, 14, 60)
    const others = Array.from({ length: 9 }, () => k.put('lantern', k.rnd(10, 230), k.rnd(100, 170), { s: k.rnd(0.28, 0.55), z: -5 }))
    const me = k.put('lantern', 164, 96, { s: 0 })
    await k.to(me, { s: 1 }, 320, 'back'); k.watch(me); await k.wait(260)
    await k.during(3000, (t, dt) => { me.y = 96 - t * t * 130; me.x = 164 + Math.sin(t * 5) * 9; others.forEach((o, i) => { o.y -= dt * (14 + i * 2.4); o.x += Math.sin(k.time + i) * 0.12 }) })
    await k.gaze(0, -0.7); await k.wait(300)
  },
}
