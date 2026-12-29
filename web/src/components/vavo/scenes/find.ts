// Finding, sharing, uploading and removing: the small jobs around the dashboard.

import { G, type Script } from '../engine'
import { desk, glad } from '../moves'
import { at, box, C, p } from '../props'

export const FIND: Record<string, Script> = {
  'dog-on-a-trail': async (k) => {
    const dots = Array.from({ length: 9 }, (_, i) => k.put('ball', 30 + i * 16, G - 2 - Math.sin(i) * 4, { w: 2, c: C.TEAL }))
    await k.all(...dots.map((d) => k.fade(d, 1, 120)))
    const end = k.put('card', 212, 96, { w: 30, h: 22, v: 2, s: 0 })
    await k.to(k.a, { x: 30, r: 20, ly: 1 }, 300)
    for (const d of dots) { await k.to(k.a, { x: d.x, r: 20 + k.rnd(-4, 4) }, 120, 'line'); d.c = C.GOLD }
    await k.to(k.a, { r: 0, ly: 0 }, 140)
    await k.to(end, { s: 1.4 }, 220, 'back'); k.watch(end); await glad(k)
  },
  torch: async (k) => {
    await k.walk(30, 140)
    const b = k.put('beam', 46, 86, { w: 190, v: 1, z: -1 }), rows = [0, 1, 2].map((i) => k.put('card', 140, 54 + i * 30, { w: 90, h: 20, v: 1, c: C.SOFT, z: -2 }))
    await k.all(k.fade(b, 1, 160), ...rows.map((r) => k.fade(r, 1, 160)))
    const hit = k.int(0, 2)
    for (const r of [-14, 14, -14, 0]) await k.to(b, { r }, 380)
    await k.to(b, { r: [-14, 0, 14][hit]! }, 300); rows[hit]!.c = C.GOLD; await k.nod(1); await k.wait(260)
  },
  'lift-the-rug': async (k) => {
    const rug = k.draw(150, G, (i) => at(-60, 0, `<path d="M0 0H120V-6H0z" fill="${C.TEAL}" stroke="${C.INK}" stroke-width="2"/>`, -i.v), { z: 1 })
    const key = k.put('key', 196, G - 6, { s: 0.9 })
    await k.all(k.fade(rug, 1, 160), k.walk(60, 140))
    await k.reach(92, G - 6, 240); await k.all(k.to(rug, { v: 10 }, 300), k.reach(92, G - 26, 300))
    await k.look(196, G - 6); await k.to(k.a, { wide: 1.15 }, 100); await k.back(); await k.to(rug, { v: 0 }, 220)
    await k.wait(200); void key
  },
  'nothing-here': async (k) => {
    const b = await desk(k, 'box', { s: 1.4 }, 166, 96)
    await k.to(b, { v: 1 }, 200)
    await k.look(166, 80); await k.wait(300)
    await k.to(b, { r: 180, y: 64 }, 300)
    await k.during(500, (t) => { b.x = 166 + Math.sin(t * 50) * 4 })
    await k.to(b, { r: 360, y: 96 }, 300); b.r = 0
    await k.to(b, { v: 0 }, 160); await k.gaze(-0.2, 0); await k.to(k.a, { r: 8 }, 160); await k.to(k.a, { r: 0 }, 160)
  },
  'magnet-fishing': async (k) => {
    await k.walk(40, 140)
    const items = [0, 1, 2, 3, 4].map((i) => k.put('card', 120 + (i % 3) * 36, 104 + Math.floor(i / 3) * 14, { w: 26, h: 12, t: ' ', c: i === 2 ? C.GOLD : C.SOFT, z: -1 }))
    await k.all(...items.map((i) => k.fade(i, 1, 140)))
    const m = k.put('magnet', 150, 10, { s: 0.8 }), l = k.put('line', 60, 6, { x2: 90, y2: 0, w: 2, v: 1 })
    const line = k.draw(0, 0, () => p(`M${m.x} 6V${m.y - 8}`, 'none', C.TEAL, 1.8), { z: -1 })
    k.watch(m); await k.all(k.fade(m, 1, 120), k.fade(l, 1, 120), k.fade(line, 1, 120))
    for (const x of [130, 180, 192]) { await k.all(k.to(m, { x, y: 86 }, 380), k.to(l, { x2: x - 60 }, 380)); await k.to(m, { y: 40 }, 260) }
    const g = items[2]!
    await k.all(k.to(m, { x: g.x, y: g.y - 14 }, 360), k.to(l, { x2: g.x - 60 }, 360))
    await k.all(k.to(m, { y: 30 }, 420), k.to(g, { y: 44 }, 420)); await glad(k)
  },
  'link-bridge': async (k) => {
    const gap = k.draw(120, G, () => `<rect x="-40" y="0" width="80" height="30" fill="${C.NIGHT}"/>`, { z: -1 })
    await k.all(k.fade(gap, 1, 140), k.walk(46, 140))
    const plank = k.put('rod', 84, G - 46, { w: 90, h: 7, c: C.GOLD, r: -80, z: -1 })
    await k.fade(plank, 1, 120); await k.to(plank, { r: 0, x: 120, y: G - 2 }, 360, 'in'); await k.squash(0.9)
    await k.walk(194, 110); await glad(k)
  },
  'key-copy': async (k) => {
    const a = await desk(k, 'key', { s: 1.6 }, 150, 90)
    const b = k.put('key', 150, 90, { s: 1.6, c: C.GOLD })
    await k.wait(200); await k.to(b, { x: 196, y: 70 }, 400, 'back')
    for (let i = 0; i < 3; i++) { await k.to(b, { r: 6 }, 70); await k.to(b, { r: -6 }, 70) }
    b.r = 0; void a; await k.nod(1); await k.wait(200)
  },
  'melting-link': async (k) => {
    const s = k.put('sun', 206, 26, { s: 0 }), key = await desk(k, 'key', { s: 1.7, c: '#bfe6e9' }, 150, 96)
    await k.to(s, { s: 1 }, 260, 'back')
    await k.during(1800, (t) => { key.sy = 1 - t * 0.6; key.y = 96 + t * 10; key.o = 1 - t * 0.5; if (k.chance(0.1)) { const d = k.put('drop', 150 + k.rnd(-14, 14), 104); void k.to(d, { y: G, o: 0 }, 300).catch(() => {}) } })
    await k.look(206, 26); await k.nod(1)
  },
  postcard: async (k) => {
    const c = await desk(k, 'card', { w: 52, h: 34, t: ' ', s: 1.4 }, 166, 86)
    const l = k.put('line', 144, 84, { x2: 38, w: 2.4 })
    await k.reach(150, 92, 200); await k.all(k.to(l, { v: 1 }, 400), k.reach(186, 92, 400)); await k.back()
    const st = k.put('box3', 186, 70, { w: 10, h: 12, c: C.GOLD, s: 0 })
    await k.to(st, { s: 1 }, 180, 'back'); st.on = c; st.x = 14; st.y = -9; l.on = c; l.x = -22; l.y = -2
    await k.to(c, { r: -10 }, 100); await k.arc(c, 300, 40, 30, 600, 20); k.drop(c); await k.nod(1)
  },
  'boxes-up-the-stairs': async (k) => {
    const st = k.draw(150, G, () => [0, 1, 2, 3].map((i) => box(-60 + i * 30, -14 - i * 14, 30, 14 + i * 14, 0, C.SOFT)).join(''), { z: -1 })
    await k.all(k.fade(st, 1, 160), k.walk(54, 140))
    const b = k.put('box3', 80, G - 12)
    for (let i = 0; i < 4; i++) {
      await k.to(k.a, { r: 12 }, 100)
      await k.all(k.arc(b, 104 + i * 30, G - 26 - i * 14, 10, 260), k.to(k.a, { r: 0 }, 200))
      await k.all(k.arc(k.a, 80 + i * 30, G - 14 * (i + 1) + (i === 0 ? 14 : 0) - (i ? 0 : 14), 10, 240))
    }
    await k.nod(1); await k.to(b, { o: 0 }, 200); k.drop(b)
  },
  'pneumatic-tube': async (k) => {
    const tube = k.draw(176, 74, () => `<rect x="-11" y="-80" width="22" height="160" rx="10" fill="rgba(160,210,206,.4)" stroke="${C.INK}" stroke-width="2.4"/>`, { z: 2 })
    await k.all(k.fade(tube, 1, 160), k.walk(90, 140))
    const f = await k.pop('page', 176, 124, { s: 0.5, v: 4 }, 160)
    k.watch(f); await k.to(f, { y: -40 }, 380, 'in')
    await k.to(k.a, { r: -8, wide: 1.15 }, 100); await k.to(k.a, { r: 0, wide: 1 }, 220)
  },
  'big-file': async (k) => {
    const door = k.put('door', 196, G, { s: 1.1, v: 1, z: -1 })
    const b = k.put('box3', 120, G - 46, { w: 50, h: 92, c: C.GOLD })
    await k.all(k.fade(door, 1, 160), k.fade(b, 1, 160), k.walk(54, 140))
    await k.to(b, { x: 170 }, 400); await k.to(b, { x: 164 }, 120); await k.wait(300)
    await k.gaze(0.6, -0.4); await k.to(b, { r: 90, y: G - 25 }, 400, 'back')
    await k.to(b, { x: 196, s: 0.25, o: 0 }, 600, 'in'); k.drop(b); await glad(k)
  },
  'quiet-goodbye': async (k) => {
    const c = await desk(k, 'card', { w: 44, h: 30, v: 3, s: 1.3 }, 166, 90)
    await k.to(c, { y: 108 }, 320); await k.gaze(-0.4, 0.2); await k.wait(260)
    await k.to(c, { o: 0.25 }, 500); await k.blink(); await k.to(c, { o: 0 }, 300); k.drop(c)
  },
  unplug: async (k) => {
    const so = k.put('socket', 200, 80, { s: 1.2 }), pl = k.put('plug', 182, 80, { c: C.GOLD, s: 1.1 }), cab = k.put('thread', 60, 106, { x2: 116, y2: -26, v: 20 })
    await k.all(k.fade(so, 1, 140), k.fade(pl, 1, 140), k.fade(cab, 1, 140), k.walk(54, 140))
    await k.reach(176, 80, 260); await k.all(k.to(pl, { x: 160 }, 300), k.reach(154, 80, 300)); await k.back()
    await k.all(k.to(cab, { x2: 30, y2: -6, v: 0 }, 400), k.to(pl, { x: 92, y: 100 }, 400))
    await k.gone(pl, cab); await k.nod(1)
  },
  'new-key': async (k) => {
    const anvil = k.draw(166, G, () => p('M-22 0L-14 -14H14L22 0zM-26 -14H30L24 -24H-30z', C.INK, C.INK), { z: -1 })
    const key = k.put('key', 166, G - 32, { c: '#ff9a3c', s: 1.4 })
    await k.all(k.fade(anvil, 1, 140), k.fade(key, 1, 140), k.walk(80, 140))
    for (let i = 0; i < 3; i++) { await k.reach(170, G - 56, 180); await k.reach(170, G - 38, 90); const sp = k.put('spark', 176, G - 40, { w: 6 }); void k.to(sp, { y: G - 60, o: 0 }, 300).catch(() => {}) }
    await k.back(); key.c = C.GOLD; await k.to(k.a, { sx: 1.12 }, 260); await k.to(k.a, { sx: 1 }, 220); await k.nod(1)
  },
  'two-plugs': async (k) => {
    const so = k.put('socket', 196, 76, { s: 1.4 })
    await k.all(k.fade(so, 1, 140), k.walk(70, 140))
    const bad = await k.pop('plug', 140, 76, { c: C.SOFT, r: 90, s: 1.2 }, 160)
    await k.to(bad, { x: 170 }, 260); await k.shake(1, 4); await k.to(bad, { x: 150 }, 160); await k.gone(bad)
    const good = await k.pop('plug', 140, 76, { c: C.GOLD, s: 1.2 }, 160)
    await k.to(good, { x: 178 }, 260, 'in'); await glad(k)
  },
  'handshake-of-wires': async (k) => {
    const a = k.put('plug', 30, 72, { c: C.TEAL, s: 1.2 }), b = k.put('plug', 210, 72, { c: C.GOLD, s: 1.2, r: 180 })
    await k.all(k.fade(a, 1, 140), k.fade(b, 1, 140)); await k.gaze(0, -0.6)
    await k.all(k.to(a, { x: 106 }, 600), k.to(b, { x: 134 }, 600))
    for (let i = 0; i < 2; i++) await k.all(k.to(a, { y: 66 }, 100), k.to(b, { y: 66 }, 100)).then(() => k.all(k.to(a, { y: 72 }, 100), k.to(b, { y: 72 }, 100)))
    const sp = k.put('spark', 120, 72, { w: 10 }); await k.to(sp, { s: 1.6, o: 0 }, 300); await glad(k)
  },
  'post-office': async (k) => {
    const slots = [0, 1, 2].map((i) => k.put('tray', 60 + i * 60, 50, { t: ['A', 'B', 'C'][i]!, s: 1.3 }))
    await k.all(...slots.map((s) => k.fade(s, 1, 140)))
    for (let i = 0; i < 4; i++) {
      const s = k.pick(slots)
      const pkt = await k.pop('box3', 120, 74, { w: 16, h: 12, t: '' }, 120)
      const lbl = k.put('text', 0, 3, { t: s.t, h: 8, on: pkt })
      await k.look(s.x, s.y, 120); await k.arc(pkt, s.x, s.y - 2, 20, 300); await k.gone(pkt, lbl)
    }
    await k.nod(1)
  },
}
