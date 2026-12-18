// Testing an agent before a customer does.

import { G, type Item, type Script } from '../engine'
import { desk, each, glad, sky } from '../moves'
import { C } from '../props'

export const TEST: Record<string, Script> = {
  'take-one': async (k) => {
    const s = await k.pop('slate', 120, 62, { s: 1.6, v: 1 })
    await k.gaze(0, -0.8); await k.wait(260); await k.to(s, { v: 0 }, 90, 'in')
    await k.to(k.a, { blink: 1 }, 60); await k.to(k.a, { blink: 0, wide: 1.1 }, 120); await k.wait(420)
  },
  'mirror-practice': async (k) => {
    const m = k.put('mirror', 178, G, { s: 1.3, z: -2 })
    await k.all(k.walk(90, 140), k.fade(m, 1, 160))
    const me = k.put('face', 178, 84, { w: 0.62, z: -1 })
    await k.fade(me, 1, 140); await k.gaze(1, -0.2)
    const both = (v: { sy?: number; r?: number }, ms: number) => k.all(k.to(k.a, v, ms), k.to(me, { ...v, ...(v.r ? { r: -v.r } : {}) }, ms))
    for (const tilt of [false, true, false]) {
      if (tilt) { await both({ r: 10 }, 180); await k.wait(260); await both({ r: 0 }, 160) } else for (let i = 0; i < 2; i++) { await both({ sy: 1.09 }, 110); await both({ sy: 1 }, 110) }
    }
    k.face('happy'); me.t = 'happy'; await k.wait(520)
  },
  'plays-the-customer': async (k) => {
    const b = k.twin(190, 0)
    await k.all(k.walk(62, 140), k.to(b, { s: 1 }, 220, 'back')); await k.gaze(-1, 0, 100, b)
    const m = await k.pop('moustache', 0, 12, { on: k.a }, 200)
    await k.gaze(1, 0)
    const q = await k.pop('bubble', 92, 54, { w: 50, t: '???', s: 1.2 }, 160)
    await k.to(b, { wide: 1.18 }, 120); await k.wait(420); await k.gaze(0.2, -0.9, 160, b); await k.wait(360)
    const a = await k.pop('bubble', 160, 38, { w: 50, t: '!', c: C.GOLD, s: 1.2 }, 160)
    await k.gaze(-1, 0, 100, b); await k.to(b, { wide: 1 }, 100); await k.nod(2); await k.wait(160); await k.gone(q, a)
    await k.to(m, { y: 60, o: 0, r: 60 }, 300, 'in'); k.drop(m); await k.wait(120)
  },
  'plays-both': async (k) => {
    const line = k.put('line', 120, 24, { y2: 104, w: 2, v: 1 })
    await k.fade(line, 1, 120)
    for (let i = 0; i < 2; i++) {
      await k.walk(56, 260); await k.gaze(1, 0, 80)
      const h = k.put('hat', 0, -24, { on: k.a, t: 'cap' }), a = await k.pop('bubble', 70, 46, { w: 44 }, 120)
      await k.during(420, (t) => { a.v = t }); await k.gone(a, h)
      await k.walk(184, 260); await k.gaze(-1, 0, 80)
      const b = await k.pop('bubble', 176, 46, { w: 44, c: C.GOLD }, 120)
      await k.during(420, (t) => { b.v = t }); await k.gone(b)
    }
  },
  'angry-customer': async (k) => {
    const c = await k.pop('cloud', 170, 34, { s: 1.5, c: C.TEAL }, 260)
    await k.look(170, 34)
    const rain = (heavy: number, ms: number) => {
      let n = 0
      return k.during(ms, (_, dt) => {
        n -= dt; c.r = Math.sin(k.time * 30) * 4 * heavy
        if (n < 0) { n = 0.05 / heavy; const d = k.put('drop', c.x + k.rnd(-30, 30), 50); void k.to(d, { x: d.x - 12, y: G }, 420, 'in').then(() => k.drop(d)).catch(() => {}) }
      })
    }
    await k.to(c, { x: 120 }, 400); await rain(1.3, 900); await k.blink(); await rain(0.8, 700)
    c.c = C.SOFT; await k.nod(1); await rain(0.3, 600); c.r = 0
    const s = k.put('sun', 150, 26, { z: -1, s: 0 })
    await k.all(k.to(s, { s: 1.1 }, 300, 'back'), k.to(c, { x: 92, s: 1.1 }, 400)); await glad(k)
  },
  stopwatch: async (k) => {
    const s = await desk(k, 'stopwatch', { s: 1.7 })
    await k.reach(168, 54, 220); await k.tap(1); await k.to(s, { v: k.rnd(0.6, 0.95) }, 900, 'line'); await k.tap(1); await k.back()
    await k.pop('text', 168, 40, { t: `0.${k.int(4, 8)} s`, h: 18 }, 180); await k.nod(1); await k.wait(400)
  },
  'poke-test': async (k) => {
    const ns = [[50, 40], [120, 56], [190, 40]].map(([x, y]) => k.put('node', x!, y!, { w: 46, s: 0 }))
    await each(k, ns, 60, (n) => k.to(n, { s: 1 }, 180, 'back'))
    const weak = k.int(0, 2)
    for (const [i, n] of ns.entries()) {
      const y = n.y
      await k.reach(n.x, y + 18, 220); await k.to(n, { y: y - 4 }, 70)
      if (i !== weak) { await k.to(n, { y }, 140, 'back'); continue }
      await k.during(800, (t) => { n.r = Math.sin(t * 34) * 16 * (1 - t) })
      n.r = 0; n.y = y
      const f = k.put('flag', n.x + 10, y - 8, { s: 0 }); await k.to(f, { s: 0.55 }, 180, 'back')
    }
    await k.back(); await k.look(ns[weak]!.x, 40); await k.nod(1)
  },
  'crash-helmet': async (k) => {
    const h = k.put('hat', 0, -90, { on: k.a, t: 'bowl', s: 1.35 })
    await k.gaze(0, -1); await k.to(h, { y: -17 }, 340, 'in'); await k.squash(0.86)
    const b = k.draw(190, G - 12, (i) => `<rect x="-18" y="0" width="36" height="12" rx="3" fill="${C.INK}"/><rect x="-13" y="${-9 + i.v * 7}" width="26" height="11" rx="5" fill="${C.GOLD}" stroke="${C.INK}" stroke-width="2"/>`)
    await k.fade(b, 1, 140); await k.look(190, 110); await k.to(k.a, { blink: 0.5 }, 160)
    await k.reach(190, G - 24, 300); b.v = 1; await k.tap(1); await k.back()
    await k.to(k.a, { blink: 1, sy: 0.88 }, 120); await k.wait(520); await k.to(k.a, { blink: 0, sy: 1 }, 160)
    await k.gaze(-1, 0); await k.gaze(1, 0); await glad(k)
  },
  'dress-rehearsal': async (k) => {
    const c = k.put('curtain', 120, 75, { v: 1, z: 4 })
    await k.fade(c, 1, 160); await k.to(c, { v: 0 }, 420)
    const s = k.put('spot', 120, 12, { v: 1, h: 116, z: -2 })
    await k.wait(160); await k.to(c, { v: 1 }, 520)
    const b = await k.pop('bubble', 176, 52, { w: 52, s: 1.1 }, 160)
    await k.during(1000, (t) => { b.v = t * 2; k.a.sy = 1 + Math.abs(Math.sin(t * 18)) * 0.08 })
    k.a.sy = 1; await k.gone(b)
    await k.to(k.a, { r: 22, sy: 0.86 }, 260); await k.to(k.a, { r: 0, sy: 1 }, 260)
    await k.to(c, { v: 0 }, 420); k.drop(s); await k.to(c, { v: 1 }, 420)
  },
  'hard-exam': async (k) => {
    const cs = Array.from({ length: 14 }, (_, i) => k.put('card', 22 + (i % 7) * 33, 22 + Math.floor(i / 7) * 32, { w: 26, h: 24, t: '?', s: 0 }))
    await each(k, cs, 25, (c) => k.to(c, { s: 1 }, 150, 'back'))
    await k.to(k.a, { wide: 1.18 }, 120); await k.wait(260); k.a.wide = 1
    for (const c of [...cs].sort(() => Math.random() - 0.5)) {
      await k.look(c.x, c.y, 60); await k.wait(40); c.t = '✓'; c.c = C.GOLD
      void k.to(c, { s: 1.15 }, 70).then(() => k.to(c, { s: 1 }, 90)).catch(() => {})
    }
    await glad(k)
  },
  'hold-to-talk': async (k) => {
    const b = await k.pop('mic', 180, 100, { s: 1.2 }, 160)
    await k.look(180, 90); await k.to(k.a, { sx: 1.14, sy: 1.08 }, 420)
    await k.during(1100, () => { b.s = 1.2 + k.level() * 0.18 })
    await k.to(k.a, { sx: 0.94, sy: 0.94, blink: 0.7 }, 180, 'out'); await k.to(k.a, { sx: 1, sy: 1, blink: 0 }, 240)
  },
  'echo-chamber': async (k) => {
    const cave = k.draw(206, G, () => `<path d="M-40 0V-40A40 46 0 0 1 40 -40V0z" fill="${C.TEAL}"/><path d="M-26 0V-36A26 32 0 0 1 26 -36V0z" fill="${C.NIGHT}"/>`, { z: -2 })
    await k.all(k.fade(cave, 1, 180), k.walk(40, 140)); await k.gaze(1, 0)
    const say = async (from: number, to: number, size: number) => { const t = k.put('text', from, 92, { t: 'Hello', h: size }); await k.to(t, { x: to, o: 0.1 }, 620, 'line'); k.drop(t) }
    await k.to(k.a, { sy: 1.1 }, 110); await k.to(k.a, { sy: 1 }, 110)
    await say(96, 206, 18); await k.wait(700); await k.to(k.a, { r: 8 }, 160)
    await say(200, 96, 15); await k.to(k.a, { r: 0, wide: 1.15 }, 120); await say(200, 110, 12); await say(200, 130, 9); await glad(k)
  },
  'test-crowd': async (k) => {
    await sky(k, C.NIGHT, 300); await k.to(k.a, { y: 66 }, 260); await k.gaze(0, 1)
    const tiny = Array.from({ length: 30 }, (_, i) => k.put('face', 18 + (i % 15) * 14.6, 110 + Math.floor(i / 15) * 20, { w: 0.23, s: 0, z: 1 }))
    await each(k, tiny, 20, (f) => k.to(f, { s: 1 }, 140, 'back'))
    let n = 0
    await k.during(1900, (_, dt) => {
      n -= dt
      if (n < 0) {
        n = 0.07
        const f = k.pick(tiny), l: Item = k.put('line', f.x, f.y - 6, { x2: 120 - f.x, y2: 60 - f.y, w: 1.6, c: C.GOLD, z: -1 })
        void k.to(l, { v: 1 }, 220).then(() => k.to(l, { o: 0 }, 420)).then(() => k.drop(l)).catch(() => {})
      }
      k.a.lx = Math.sin(k.time * 14); k.a.sy = 1 + Math.sin(k.time * 20) * 0.04
    })
    k.a.sy = 1; tiny.forEach((f) => { f.t = 'happy' }); k.face('happy')
    await each(k, tiny, 14, (f) => { const y = f.y; return k.to(f, { y: y - 5 }, 90).then(() => k.to(f, { y }, 90)) }); await k.wait(200)
  },
}
