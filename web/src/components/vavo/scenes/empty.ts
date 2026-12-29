// Empty screens: one calm scene, then he rests and looks at the one button to press.

import { G, type Script } from '../engine'
import { glad, sky, stars } from '../moves'
import { C, p } from '../props'

/** He looks down to where the page's button is. */
const point = async (k: Parameters<Script>[0]) => { await k.gaze(0, 1, 200); await k.nod(1); await k.wait(500) }

export const EMPTY: Record<string, Script> = {
  'blank-canvas': async (k) => {
    const e = k.put('easel', 170, G, { s: 1.3, v: 0 })
    await k.all(k.fade(e, 1, 200), k.walk(84, 120))
    await k.look(170, 70); await k.wait(700); await k.to(k.a, { r: 8 }, 200); await k.wait(400); await k.to(k.a, { r: 0 }, 200)
    await k.gaze(-0.3, 0.2); await k.wait(400); await point(k)
  },
  'empty-stage': async (k) => {
    const fl = k.put('floor', 120, G, { z: -3, c: C.SOFT }), s = k.put('spot', 120, 10, { v: 0.8, h: 118, z: -2 })
    await k.all(k.fade(fl, 1, 200), k.fade(s, 1, 200))
    const br = k.put('broom', 32, -2, { on: k.a, s: 0.7, z: 1 })
    await k.walk(40, 120)
    for (const x of [80, 140, 60]) { await k.walk(x, 90); await k.to(br, { r: 20 }, 100); await k.to(br, { r: -10 }, 100) }
    await k.gone(br)
    const m = await k.pop('mic', 150, G - 22, { s: 1.2 })
    await k.walk(100, 100); await k.look(150, 90); await k.nod(1); void m; await point(k)
  },
  'shop-before-opening': async (k) => {
    const sign = k.put('hang', 186, 46, { t: 'Soon', w: 50 }), mat = k.put('rod', 140, G + 2, { w: 50, h: 6, c: C.GOLD, r: 8 })
    await k.all(k.fade(sign, 1, 160), k.fade(mat, 1, 160), k.walk(90, 120))
    await k.look(140, G); await k.reach(140, G - 4, 240); await k.all(k.to(mat, { r: 0 }, 300), k.reach(150, G - 4, 300)); await k.back()
    await k.look(186, 46); await k.wait(300); await point(k)
  },
  'quiet-phone': async (k) => {
    const ph = k.put('deskphone', 170, G - 18, { s: 1.4 })
    await k.all(k.fade(ph, 1, 160), k.walk(90, 120))
    const rag = k.put('card', 150, G - 30, { w: 20, h: 12, t: ' ', c: C.GOLD })
    for (const x of [190, 150, 180]) await k.to(rag, { x, r: k.rnd(-20, 20) }, 260)
    await k.gone(rag); await k.look(170, 104); await k.wait(400); await point(k)
  },
  'empty-shelf': async (k) => {
    const s = k.put('shelf', 120, 70, { w: 160 }); await k.fade(s, 1, 160)
    const end = await k.pop('text', 60, 58, { t: '▕', h: 26 })
    await k.look(60, 60); await k.wait(300); await k.look(180, 60); await k.wait(500)
    void end; await point(k)
  },
  'first-seed': async (k) => {
    const pot = k.put('pot', 170, G, { s: 1.3 })
    await k.all(k.fade(pot, 1, 160), k.walk(90, 120))
    await k.reach(170, 90, 260); await k.to(k.eye!, { y: G - 22 }, 220, 'in'); await k.back()
    const can = await k.pop('can2', 140, 78, { s: 1.3 }, 160)
    await k.to(can, { r: 30 }, 200)
    for (let i = 0; i < 5; i++) { const d = k.put('drop', 160, 86); void k.to(d, { y: G - 20, o: 0 }, 300).catch(() => {}); await k.wait(80) }
    await k.gone(can)
    const pl = k.put('plant', 170, G - 18, { v: 0 }); await k.to(pl, { v: 0.5 }, 700, 'out')
    await glad(k)
  },
  'paper-crown': async (k) => {
    const c = await k.pop('hat', 150, 70, { t: 'crown', c: C.SOFT, s: 1.3 })
    await k.look(150, 70); c.on = k.a; c.x = 0; c.y = -60
    await k.to(c, { y: -26 }, 300, 'in'); await k.gaze(0, -0.8); await k.wait(400)
    await k.to(k.a, { r: 6 }, 140); await k.to(k.a, { r: 0 }, 140)
    await k.to(c, { y: -60, o: 0 }, 300); k.drop(c); await k.wait(200); await point(k)
  },
  tumbleweed: async (k) => {
    const t = k.draw(-30, G - 12, (i) => `<g transform="rotate(${i.v})">${p('M-12 0a12 12 0 1 0 24 0a12 12 0 1 0 -24 0M-8 -6l16 12M-8 6l16 -12M0 -12v24', 'none', C.TEAL, 1.8)}</g>`, { z: -1 })
    k.watch(t)
    await k.during(2600, (tt) => { t.x = -30 + tt * 300; t.v = tt * 900; t.y = G - 12 - Math.abs(Math.sin(tt * 12)) * 10 })
    k.drop(t); await k.gaze(0, 0); await k.blink(); await point(k)
  },
  camping: async (k) => {
    await sky(k, C.NIGHT); stars(k, 14, 50)
    const tn = k.put('tent', 166, G, { v: 0 }), f = k.put('candle', 100, G - 2, { v: 1, s: 1.3 })
    await k.to(tn, { v: 1 }, 600, 'back'); await k.fade(f, 1, 200)
    await k.walk(70, 100); await k.look(100, G - 10)
    for (let i = 0; i < 3; i++) { await k.to(k.a, { blink: 0.6 }, 600); await k.to(k.a, { blink: 0 }, 300) }
    tn.c = 'lit'; await k.wait(600)
  },
  'message-in-a-bottle': async (k) => {
    const sea = k.put('water', 190, 116, { s: 0.7, z: 2 })
    await k.all(k.fade(sea, 1, 200), k.walk(50, 120))
    const b = await k.pop('bottle', 66, 84, { s: 0.8, v: 1 })
    await k.arc(b, 200, 108, 40, 600, 270); await k.to(b, { x: 280, o: 0 }, 800); k.drop(b)
    await k.wait(500)
    const back = k.put('bottle', 260, 108, { s: 0.8, v: 1, r: 90 }); k.watch(back)
    await k.to(back, { x: 140 }, 1200, 'out')
    await k.to(k.a, { wide: 1.2 }, 120); await glad(k)
  },
  'desert-signal': async (k) => {
    const dune = k.put('hill', 120, G + 6, { h: 40, c: '#e8d9a8', z: -2 })
    await k.fade(dune, 1, 200)
    const ae = await k.pop('pole', 0, -22, { on: k.a, h: 28, w: 2.4 }, 160)
    await k.walk(40, 80); await k.walk(200, 60)
    for (let i = 0; i < 3; i++) await k.during(300, (t) => { ae.r = Math.sin(t * 20) * 10 })
    const r = k.put('rings', 200, 66, { z: -1 }); await k.to(r, { v: 1 }, 500)
    await k.gone(ae, r); await glad(k)
  },
}
