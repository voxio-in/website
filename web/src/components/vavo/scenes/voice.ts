// Choosing voices and faces. He stands beside the choice, never on the 3D avatar.

import { G, type Script } from '../engine'
import { desk, glad } from '../moves'
import { at, box, C, p } from '../props'

export const VOICE: Record<string, Script> = {
  'throat-clear': async (k) => {
    await k.gaze(0, -0.4); await k.shake(1, 5); await k.wait(120); await k.shake(1, 5); await k.to(k.a, { sy: 1.1 }, 140)
    const w = k.put('wave', 186, 104, { w: 60, h: 16, v: 0.7 })
    await k.to(w, { x: 200, o: 0 }, 520); k.drop(w); await k.to(k.a, { sy: 1 }, 160)
  },
  vinyl: async (k) => {
    await desk(k, 'record', { s: 1.5 }, 168, 88); await k.reach(190, 74, 320)
    let t = 0
    await k.loop((dt) => {
      t += dt
      const e = k.eye!
      e.x = 190 - t * 4; e.y = 74 + Math.sin(t * 12) * 1.2; k.a.r = Math.sin(t * 5) * 5
      if (k.chance(dt * 2)) { const n = k.put('note', 168, 50, { c: C.TEAL }); void k.to(n, { x: n.x + k.rnd(-40, 40), y: 4, o: 0 }, 900).then(() => k.drop(n)).catch(() => {}) }
      return t < 2.2
    })
    k.a.r = 0; await k.back()
  },
  'tuning-fork': async (k) => {
    const f = await desk(k, 'fork', { s: 1.5 }, 160, 84)
    await k.reach(146, 70, 220); await k.tap(1)
    const r = k.put('rings', 160, 60, { z: -1 })
    await k.all(k.back(), k.during(1300, (t) => { f.x = 160 + Math.sin(t * 160) * 2.4 * (1 - t); r.v = t * 3; r.o = 1 - t }))
    k.drop(r); await k.shake(2, 3)
  },
  'high-and-low': async (k) => {
    const pole = k.draw(196, G, (i) => Array.from({ length: 7 }, (_, j) => box(-16 + j * 1.5, -12 - j * 14, 32 - j * 3, 10, 2, Math.round(i.v) === j ? C.GOLD : C.SOFT, C.INK, 1.8)).join(''))
    await k.fade(pole, 1, 160)
    let t = 0
    await k.loop((dt) => {
      t += dt
      const h = (Math.sin(t * 2.4) + 1) / 2
      pole.v += (h * 6 - pole.v) * 0.2; k.a.y = G - h * 62; k.a.sx = 1.12 - h * 0.22; k.a.sy = 0.92 + h * 0.16; k.a.lx = 0.8
      return t < 3
    })
    await k.to(k.a, { y: G, sx: 1, sy: 1 }, 260)
  },
  'tuning-the-radio': async (k) => {
    const r = await desk(k, 'radio', { s: 1.6, v: 0 }, 170, 88)
    await k.reach(152, 90, 240)
    const w = k.put('wave', 150, 30, { w: 70, h: 16, v: 1, c: C.SOFT })
    for (const v of [0.8, 0.3, 0.62]) await k.all(k.to(r, { v }, 480), k.to(k.eye!, { r: v * 300 }, 480), k.during(480, () => { w.v = k.rnd(0.2, 1.2) }))
    w.c = C.GOLD
    await k.during(900, (t) => { w.v = 0.6 + Math.sin(t * 9) * 0.3; k.a.r = Math.sin(t * 12) * 5 })
    k.a.r = 0; await k.back(); k.face('happy'); await k.wait(260)
  },
  'choir-of-one': async (k) => {
    const l = k.twin(120), r = k.twin(120)
    await k.all(k.to(l, { x: 56 }, 320, 'back'), k.to(r, { x: 184 }, 320, 'back'))
    for (const [who, y] of [[l, 0], [k.a, 8], [r, 16]] as const) {
      const n = k.put('note', who.x, 72 - y, { c: C.TEAL, s: 1.3 })
      void k.to(n, { y: 20 - y, o: 0 }, 900).catch(() => {})
      await k.to(who, { sy: 1.14, blink: 0.9 }, 180); await k.wait(120)
    }
    await k.wait(500)
    await k.all(...[l, k.a, r].map((w) => k.to(w, { sy: 1, blink: 0 }, 160)))
    await k.all(k.to(l, { x: 120 }, 300, 'in'), k.to(r, { x: 120 }, 300, 'in'))
    k.others = []; await k.squash(0.86); await k.nod(1)
  },
  'wardrobe-rail': async (k) => {
    const rail = k.put('rod', 120, 22, { w: 210, h: 4 })
    const hats = ['hard', 'top', 'cap', 'chef', 'party'].map((t, i) => k.put('hat', 40 + i * 40, 50, { t }))
    await k.all(...[rail, ...hats].map((h) => k.fade(h, 1, 160)))
    await k.look(40, 40)
    for (const s of [1, -1]) await k.all(...hats.map((h) => k.to(h, { x: h.x + s * 22, r: -8 * s }, 280).then(() => k.to(h, { r: 0 }, 120))))
    const h = hats[k.int(1, 3)]!
    k.watch(h); await k.walk(h.x, 110); await k.to(h, { y: G - 46 }, 260, 'in')
    h.on = k.a; h.x = 0; h.y = -26; k.watch(null)
    await k.gaze(0, -0.5); await k.nod(1); await k.wait(400)
  },
  photographer: async (k) => {
    const c = await k.pop('camera', 96, G - 10, { s: 1.3 }, 180)
    await k.walk(40, 140)
    const s = k.put('plant', 196, G, { v: 1 })
    const cloth = k.draw(44, G - 22, (i) => `<path d="M-36 26V-10Q-30 -32 0 -32T36 -10V26z" fill="${C.TEAL}" stroke="${C.INK}" stroke-width="2.4" opacity="${i.v}"/>`)
    await k.fade(s, 1, 160); await k.to(cloth, { v: 1 }, 160); await k.wait(360)
    c.v = 1; await k.wait(90); c.v = 0; await k.to(cloth, { v: 0 }, 160)
    const ph = k.put('frame', 96, 70, { w: 34, h: 36, s: 0 }), mini = k.put('plant', 0, 14, { v: 1, s: 0.7, on: ph, o: 0 })
    await k.to(ph, { s: 1, y: 34 }, 260, 'back'); await k.to(mini, { o: 1 }, 260)
    await k.look(96, 34); await k.nod(1); await k.wait(260)
  },
  'spotlight-check': async (k) => {
    await k.walk(36, 140)
    const s = k.put('spot', 120, 14, { v: 0.6, h: 114, z: -2 })
    await k.pop('stool', 168, G, {}, 140); await k.fade(s, 1, 160)
    for (const x of [210, 140, 176, 168]) { await k.all(k.look(x, 100, 300), k.to(s, { x }, 420)); await k.wait(120) }
    await k.to(s, { v: 0.9 }, 220, 'back'); await glad(k)
  },
  'shadow-play': async (k) => {
    const l = k.put('torch', 24, G - 30, { r: -10, s: 1.2 })
    await k.all(k.walk(84, 140), k.fade(l, 1, 160))
    const shapes = ['M-30 30V-10Q-30 -34 0 -34T30 -10V30z', 'M-30 30V-4L-34 -40L-14 -22H14L34 -40L30 -4V30z', 'M-34 30Q-40 -10 -16 -30L-6 -50L6 -30Q44 -10 34 30z', 'M-40 30Q-30 0 -14 -8Q-34 -40 0 -44T14 -8Q30 0 40 30z']
    const back = k.put('board', 178, 76, { w: 96, h: 104, c: C.SOFT, z: -2 })
    const sh = k.draw(178, 94, (i) => p(shapes[Math.round(i.v) % 4]!, C.INK, C.INK), { z: -1 })
    await k.all(k.fade(back, 1, 200), k.fade(sh, 1, 200), k.gaze(1, -0.2))
    for (let i = 1; i <= 4; i++) { await k.to(k.a, { sy: 1.1 }, 130); await k.to(sh, { sy: 0.1 }, 110); sh.v = i; await k.to(sh, { sy: 1 }, 170, 'back'); await k.to(k.a, { sy: 1 }, 100); await k.wait(300) }
    await k.to(k.a, { wide: 1.14 }, 100); await k.wait(240)
  },
  opera: async (k) => {
    await k.walk(66, 140)
    const gl = k.draw(198, G, (i) => at(0, 0, p('M-9 0H9M0 0V-18M-12 -42Q-12 -18 0 -18T12 -42z', 'rgba(127,190,186,.4)', C.INK, 2.4), i.v))
    await k.fade(gl, 1, 160); await k.gaze(0.6, -0.5); await k.to(k.a, { sx: 1.16, sy: 0.96 }, 420)
    const w = k.put('wave', 134, 84, { w: 70, h: 24 })
    await k.during(1700, (t) => { w.v = t * 1.1; k.a.sy = 1.16 + Math.sin(t * 60) * 0.02; k.a.sx = 0.94; k.a.blink = 0.85; gl.v = Math.sin(t * 90) * 9 * t; gl.x = 198 + t * 14 })
    await k.gone(w); await k.to(k.a, { sx: 1, sy: 1, blink: 0 }, 160); k.watch(gl); await k.wait(260)
    gl.v = 14; await k.to(gl, { v: -8 }, 220); await k.to(gl, { v: 0 }, 220); await k.wait(260)
    await k.to(k.a, { r: 18, sy: 0.9 }, 260); await k.to(k.a, { r: 0, sy: 1 }, 220)
  },
}
