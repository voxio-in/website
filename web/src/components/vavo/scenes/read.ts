// Reading the documents an agent will answer from.

import { G, type Item, type Script } from '../engine'
import { desk, each, file, glad, sky } from '../moves'
import { at, box, C, gold, p } from '../props'

export const READ: Record<string, Script> = {
  'speed-reader': async (k) => {
    await k.walk(60, 140)
    await k.during(1700, (t) => { if (k.items.length < Math.floor(t * 11)) { const s = k.put('page', 250, 70 + k.rnd(-6, 6), { v: 6, r: k.rnd(-10, 10) }); void k.to(s, { x: 96, s: 0.35 }, 420, 'line').then(() => k.to(s, { o: 0 }, 40)).catch(() => {}) } k.a.lx = 0.5 + Math.sin(t * 70) * 0.5; k.a.ly = -0.2 })
    await k.wait(300); await k.blink(2)
  },
  bookmark: async (k) => {
    const b = await desk(k, 'book', { v: 0, s: 1.6 })
    await k.to(b, { v: 1 }, 260, 'back')
    for (let i = 0; i < 3; i++) { const pg = k.draw(168, 92, (i2) => at(0, 0, p(`M0 -17Q${24 * i2.v} -24 ${34 * i2.v} -17V17Q${24 * i2.v} 12 0 17z`, C.PAPER)), { v: 1 }); await k.to(pg, { v: -1 }, 210); k.drop(pg) }
    await k.reach(184, 76); await k.tap(1)
    const mark = k.draw(184, 76, () => gold(C.GOLD, 1.4)); await k.back(); await k.to(b, { s: 1.7 }, 120); void mark; await k.nod(1)
  },
  'paper-meal': async (k) => {
    const pg = await k.pop('page', 182, 60, { v: 6 })
    await k.look(182, 60); await k.all(k.arc(pg, 120, G - 18, 22, 340), k.to(pg, { s: 0.2 }, 340)); k.drop(pg)
    for (let i = 0; i < k.int(3, 4); i++) { await k.to(k.a, { sy: 0.86, sx: 1.1 }, 120); await k.to(k.a, { sy: 1.03, sx: 0.98 }, 120) }
    await k.gaze(0.4, -0.8); await k.wait(350)
    const b = await k.pop('bubble', 176, 56, { w: 62, t: ' ', s: 1.15 })
    const ls = [0, 1, 2].map((i) => k.put('line', 154, 46 + i * 8, { x2: 44 - i * 8, w: 3.4, c: C.GOLD })); await each(k, ls, 160, (l) => k.to(l, { v: 1 }, 180)); void b; await glad(k)
  },
  'sorting-hats': async (k) => {
    const hats = [40, 120, 200].map((x) => k.draw(x, 50, () => p('M-22 8H22M-13 8L-15 -14H15L13 8', C.TEAL, C.INK, 3), { r: 180 }))
    await k.all(...hats.map((h) => k.fade(h, 1, 160)))
    for (let i = 0; i < 4; i++) {
      const h = hats[i === 3 ? 1 : k.int(0, 2)]!
      const pg = await k.pop('card', 120, 84, { w: 26, h: 20 }, 110)
      if (i === 3) { await k.look(h.x, h.y); await k.wait(260) } else void k.gaze(h.x > 120 ? -0.7 : 0.7, 0.3).catch(() => {})
      await k.all(k.arc(pg, h.x, h.y - 10, 34, 300, 160), k.to(pg, { s: 0.4 }, 300)); k.drop(pg)
      await k.to(h, { y: 54 }, 60); await k.to(h, { y: 50 }, 110)
    }
    await k.nod(1)
  },
  'small-print': async (k) => {
    const pg = await desk(k, 'page', { v: 6, s: 2.1 }, 182, 78)
    await k.to(k.a, { x: 122, r: 10, squint: 0.8 }, 420)
    const g = await k.pop('glass', 158, 84, {}, 160)
    await k.to(g, { y: 98, x: 176 }, 500); await k.to(g, { x: 158 }, 420)
    await k.to(k.a, { wide: 1.2, squint: 0, r: 0, x: 92 }, 160, 'out'); await k.wait(350); void pg
  },
  'upside-down': async (k) => {
    const pg = await desk(k, 'page', { v: 6, r: 180, s: 1.7 })
    pg.t = 'A'
    await k.to(k.a, { r: 26, x: 88 }, 360); await k.wait(400); await k.to(k.a, { r: 52 }, 260); await k.wait(380)
    await k.to(k.a, { r: 0, wide: 1.12 }, 180)
    await k.reach(pg.x, 66, 260); await k.all(k.to(pg, { r: 360 }, 340, 'back')); await k.back(); await k.nod(1); await k.wait(150)
  },
  'page-400': async (k) => {
    const st = k.put('stack', 168, G - 4, { v: 1, s: 1.2 }); await k.walk(84, 140)
    await k.to(st, { v: 14 }, 620, 'line')
    await k.look(168, 20); await k.wait(300)
    for (const [x, y] of [[132, 96], [150, 70], [168, 46]]) { await k.arc(k.a, x!, y!, 14, 280); await k.to(k.a, { sy: 0.9 }, 60); await k.to(k.a, { sy: 1 }, 80) }
    const pg = await k.pop('page', 214, 26, { v: 6 }); await k.look(214, 26); await k.wait(600); await k.nod(1); await k.gone(pg)
    await k.arc(k.a, 110, G, 30, 460); await k.squash(0.76)
  },
  'two-that-disagree': async (k) => {
    const l = await k.pop('page', 52, 78, { t: '9 am', s: 1.5 }), r = await k.pop('page', 188, 78, { t: '10 am', s: 1.5 })
    for (const s of [l, r, l, r]) { await k.look(s.x, s.y, 130); await k.wait(230) }
    await k.to(k.a, { r: 8, squint: 0.4 }, 160); await k.wait(200)
    const fl = k.put('flag', 66, 60, { s: 0 }), fr = k.put('flag', 202, 60, { s: 0 })
    await k.to(fl, { s: 0.7 }, 200, 'back'); await k.to(fr, { s: 0.7 }, 200, 'back'); await k.to(k.a, { r: 0, squint: 0 }, 160); await k.gaze(0, 0); await k.wait(400)
  },
  sponge: async (k) => {
    const pg = await k.pop('page', 120, 46, { v: 6, s: 1.2 }); await k.look(120, 40)
    await k.all(k.to(pg, { v: 0 }, 1000), k.to(k.a, { sx: 1.26, sy: 1.16 }, 1000), k.during(1000, (t) => { if (k.chance(0.2)) { const d = k.put('drop', 108 + k.rnd(0, 24), 60 + t * 4); void k.to(d, { y: 92, o: 0 }, 300, 'in').catch(() => {}) } }))
    await k.gone(pg); await k.shake(3, 4); await k.to(k.a, { sx: 1, sy: 1 }, 300, 'back'); await k.blink()
  },
  dust: async (k) => {
    const f = await desk(k, 'folder', { s: 1.6, t: '1998' })
    await k.to(k.a, { sx: 1.1, blink: 0.4 }, 300); await k.to(k.a, { sx: 0.94 }, 120)
    const puffs = Array.from({ length: 6 }, () => k.put('puff', f.x + k.rnd(-16, 16), f.y - 14, { s: 0.4 }))
    await k.all(k.to(k.a, { sx: 1, blink: 0 }, 260), ...puffs.map((c, i) => k.to(c, { x: i < 3 ? 110 + i * 12 : 200 + i * 8, y: 40 + i * 6, s: 1, o: 0.8 }, 620, 'out')))
    for (const h of [4, 8]) { await k.to(k.a, { y: G - h, blink: 0.6 }, 130); await k.to(k.a, { y: G }, 90) }
    await k.all(k.to(k.a, { sy: 0.66, sx: 1.22, blink: 1 }, 80), ...puffs.map((c) => k.to(c, { o: 0 }, 260))); await k.to(k.a, { sy: 1, sx: 1, blink: 0 }, 300, 'back'); await k.wait(200)
  },
  'pop-up-book': async (k) => {
    const b = await desk(k, 'book', { v: 0, s: 2 }, 164, 106); await k.to(b, { v: 1 }, 300, 'back')
    const ts = [[128, 34], [146, 56], [166, 72], [186, 48], [202, 28]].map(([x, h], i) => k.put('tower', x!, 98, { w: 15, h: h!, sy: 0, c: i % 2 ? C.SOFT : C.TEAL, v: 1 }))
    await each(k, ts, 110, (t) => k.to(t, { sy: 1 }, 280, 'back'))
    await k.to(k.a, { wide: 1.16 }, 120); await k.wait(800)
    await each(k, ts, 50, (t) => k.to(t, { sy: 0 }, 160)); await k.to(b, { v: 0 }, 200); await k.nod(1)
  },
  librarian: async (k) => {
    const rows = [34, 72].map((y) => k.put('shelf', 120, y, { w: 220, z: -5 }))
    const spines: Item[] = []
    for (const y of [34, 72]) for (let i = 0; i < 20; i++) if (k.chance(0.86)) spines.push(k.put('spine', 18 + i * 10.6, y, { h: k.rnd(16, 28), c: k.pick([C.TEAL, C.SOFT, C.PAPER]), z: -5 }))
    await k.all(...[...rows, ...spines].map((s) => k.fade(s, 1, 220)))
    const lad = k.put('ladder', 120, G, { h: 110, z: -1 }); await k.fade(lad, 1, 140)
    await k.to(k.a, { y: 84 }, 360)
    for (const x of [k.rnd(40, 80), k.rnd(160, 205)]) { await k.all(k.to(k.a, { x, lx: x > 120 ? 1 : -1 }, 520), k.to(lad, { x }, 520)); await k.gaze(0.4, -0.8, 100); const s = k.put('spine', x + 10, 72, { h: 24, c: C.GOLD, z: 1 }); await k.arc(s, x + 4, 46, 16, 260, 360); await k.wait(160); await k.arc(s, x + 10, 72, 12, 220); k.drop(s) }
    await k.all(k.to(k.a, { x: 120 }, 340), k.to(lad, { x: 120 }, 340)); await k.to(k.a, { y: G }, 260, 'in')
  },
  'inside-the-page': async (k) => {
    const pg = await k.pop('page', 186, 84, { v: 6 }); await k.look(186, 84); await k.walk(150, 120)
    await k.to(k.a, { s: 0.2, x: 186, y: 90 }, 360)
    await sky(k, C.PAPER, 260); k.drop(pg)
    const ls = [0, 1, 2, 3].map((i) => k.draw(120, 34 + i * 30, () => [0, 1, 2, 3, 4, 5].map((j) => box(-118 + j * 42 + (i % 2) * 14, -5, 30 + ((j * 7 + i * 5) % 9), 8, 2, (j + i) % 5 === 0 ? C.GOLD : C.SOFT, 'none')).join(''), { z: -2 }))
    await k.all(...ls.map((l) => k.fade(l, 1, 200)))
    k.a.x = -20; k.a.y = 60; k.a.s = 0.62
    await k.walk(250, 120); k.a.y = 120; await k.walk(120, 120); await k.look(120, 70); await k.hop(10); await k.wait(250)
  },
}
void file
