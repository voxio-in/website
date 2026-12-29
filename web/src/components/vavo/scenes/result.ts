// What he makes of a finished conversation or test. The facts come first; he never mocks a result.

import { G, type Script } from '../engine'
import { glad } from '../moves'
import { C } from '../props'

export const RESULT: Record<string, Script> = {
  'good-call': async (k) => { await glad(k) },
  'very-good-call': async (k) => {
    const fr = k.draw(176, 70, () => `<rect x="-36" y="-50" width="72" height="100" rx="6" fill="${C.PAPER}" stroke="${C.INK}" stroke-width="2.6"/><path d="M-36 -10H36" stroke="${C.INK}" stroke-width="2"/>`, { z: -2 })
    await k.all(k.fade(fr, 1, 160), k.walk(80, 130))
    const sc = await k.pop('card', 110, 60, { w: 30, h: 24, t: '90%+' })
    await k.arc(sc, 176, 40, 20, 300)
    const mg = await k.pop('ball', 176, 28, { w: 4, c: C.GOLD }, 140); void mg
    await glad(k)
  },
  'perfect-score': async (k) => {
    const s = await k.pop('card', 120, 40, { w: 44, h: 26, t: '10/10', c: C.GOLD, s: 1.2 })
    void s
    await k.to(k.a, { r: 40, sy: 0.9 }, 300); await k.roll(150, 600); await k.to(k.a, { x: 120 }, 300); await glad(k)
  },
  'better-than-last-time': async (k) => {
    const dp = k.draw(166, G, () => `<rect x="-6" y="-110" width="12" height="110" fill="${C.SOFT}" stroke="${C.INK}" stroke-width="2"/>`, { z: -2 })
    const old = k.put('rod', 166, G - 56, { w: 20, h: 3, c: C.TEAL })
    await k.all(k.fade(dp, 1, 160), k.fade(old, 1, 160), k.walk(140, 130))
    await k.to(k.a, { sy: 1.22, y: G }, 300)
    const nw = await k.pop('rod', 166, G - 64, { w: 20, h: 3, c: C.GOLD })
    void nw; await k.to(k.a, { sy: 1 }, 200); await k.look(166, G - 64); await glad(k)
  },
  'same-as-last-time': async (k) => {
    const a = await k.pop('card', 60, 70, { w: 34, h: 24, t: '=' }), b = await k.pop('card', 180, 70, { w: 34, h: 24, t: '=' })
    await k.look(60, 70); await k.wait(300); await k.look(180, 70); await k.wait(300)
    await k.to(k.a, { y: G - 5, sy: 1.06 }, 120); await k.to(k.a, { y: G, sy: 1 }, 200); void a; void b
  },
  'needs-work': async (k) => {
    const sc = await k.pop('card', 176, 80, { w: 40, h: 26, t: '< 50%', s: 1.2 })
    const ch = k.put('chair', 60, G, { s: 1.1, z: -1 }); await k.fade(ch, 1, 160)
    await k.to(ch, { x: 124 }, 360); await k.arc(k.a, 124, G - 18, 14, 260); await k.look(176, 80); await k.wait(400); await k.nod(1); void sc
  },
  'caller-was-upset': async (k) => {
    await k.to(k.a, { y: G + 2, sy: 0.92, ly: 0.8, blink: 0.3 }, 500); await k.wait(1200); await k.to(k.a, { sy: 1, y: G, ly: 0, blink: 0 }, 500)
  },
  'very-short-call': async (k) => { const c = await k.pop('card', 120, 50, { w: 42, h: 24, t: '< 0:20' }); void c; await k.gaze(0, -0.8); await k.wait(600) },
  'very-long-call': async (k) => {
    const ph = await k.pop('phone', 30, 4, { on: k.a }, 160)
    k.face('sleep'); await k.to(k.a, { r: -8 }, 600)
    const z = k.put('zed', 150, 70); await k.to(z, { y: 40, o: 0 }, 900)
    k.face('eyes'); await k.to(k.a, { r: 0, wide: 1.2 }, 120); await k.to(k.a, { wide: 1 }, 200); void ph
  },
  'funny-line': async (k) => {
    const pg = await k.pop('page', 176, 80, { v: 5, s: 1.3 })
    await k.look(176, 80); await k.wait(300)
    await k.during(800, (t) => { k.a.y = G - Math.abs(Math.sin(t * 40)) * 2; k.a.blink = 0.6 }); k.a.blink = 0; void pg
  },
  'caller-said-thank-you': async (k) => {
    const s = k.put('spark', 131, 104, { w: 10, s: 0, z: 2 })
    await k.to(s, { s: 1.4 }, 300, 'back'); await k.to(s, { s: 0 }, 400)
  },
  'promise-kept': async (k) => {
    const l = await k.pop('page', 176, 76, { v: 4, s: 1.4 })
    const st = k.put('line', 160, 66, { x2: 32, w: 3, c: C.GOLD }); await k.to(st, { v: 1 }, 300)
    void l; await k.nod(1)
  },
  'something-went-wrong': async (k) => { await k.gaze(0, 1, 160); await k.wait(400); await k.nod(1) },
  'connection-back': async (k) => {
    for (const x of [-1, 1, -1]) { await k.gaze(x, -0.4, 200); await k.wait(120) }
    const r = k.put('rings', 160, 60, { z: -1 }); await k.to(r, { v: 1 }, 500); k.drop(r)
    await k.to(k.a, { sy: 0.92 }, 200); await k.to(k.a, { sy: 1 }, 260)
  },
  'low-on-credit': async (k) => { await k.gaze(0, 1, 200); await k.wait(400); await k.gaze(0, 0, 200) },
}
