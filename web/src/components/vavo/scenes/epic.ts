// Epic stories: one wait in two hundred, only when the wait is long.

import { G, HOME, type Item, type Script } from '../engine'
import { each, glad, sky, stars } from '../moves'
import { box, C, dot, p } from '../props'

export const EPIC: Record<string, Script> = {
  'deep-sea': async (k) => {
    await sky(k, '#0b3640', 500)
    const lights = Array.from({ length: 9 }, () => k.put('ball', k.rnd(16, 224), k.rnd(160, 420), { w: 3.4, c: C.GOLD, o: 0.3 }))
    const bubbles = Array.from({ length: 6 }, () => k.put('ball', k.rnd(20, 220), k.rnd(20, 150), { w: 2, c: 'none', z: 1 }))
    await k.to(k.a, { y: 80 }, 500)
    const pick = lights[k.int(0, 8)]!
    await k.during(3600, (t, dt) => {
      for (const l of lights) { l.y -= dt * 90; l.o = 0.3 + 0.7 * Math.max(0, Math.sin(k.time * 3 + l.x)) }
      for (const b of bubbles) { b.y -= dt * 40; if (b.y < -5) b.y = 150 }
      k.a.x = HOME + Math.sin(t * 6) * 10
      if (t > 0.7) { k.watch(pick); pick.o = 1; pick.w = 3.4 + Math.sin(k.time * 12) * 1.4 }
    })
    await k.to(k.a, { wide: 1.2 }, 140); await k.blink(); await k.to(k.a, { y: G }, 500)
  },
  'northern-lights': async (k) => {
    await sky(k); stars(k, 16, 40)
    const au = k.put('aurora', 120, 40, { z: -10, o: 0 }); await k.to(au, { o: 1 }, 800)
    await k.to(k.a, { r: -70, y: G - 2 }, 500, 'out')
    await k.during(3600, (t) => { au.v = t * 6; k.a.lx = Math.sin(t * 4) * 0.6; k.a.ly = -1 })
    await k.to(k.a, { r: 0 }, 400); await glad(k)
  },
  'the-orchestra-pit': async (k) => {
    await k.to(k.a, { x: 120, y: 66, s: 0.6 }, 400)
    const stick = k.put('rod', 18, -6, { on: k.a, w: 26, h: 2, r: -30 })
    const band: Item[] = []
    for (let i = 0; i < 16; i++) band.push(k.put('face', 22 + (i % 8) * 28, 96 + Math.floor(i / 8) * 22, { w: 0.3, s: 0 }))
    await each(k, band, 30, (f) => k.to(f, { s: 1 }, 120, 'back'))
    // tuning: everyone at a different time
    await k.during(1400, () => { band.forEach((f, i) => { f.y = 96 + Math.floor(i / 8) * 22 - Math.abs(Math.sin(k.time * (5 + i % 7) + i)) * 4 }) })
    await k.to(stick, { r: -80 }, 300); await k.wait(300)
    // one bar: all together
    await k.during(2000, (t) => { const beat = Math.abs(Math.sin(t * 25)); band.forEach((f, i) => { f.y = 96 + Math.floor(i / 8) * 22 - beat * 4 }); stick.r = -30 - beat * 50; const n = Math.floor(t * 8); if (n !== stick.v) { stick.v = n; const nt = k.put('note', k.rnd(20, 220), 80, { s: 0.7, c: C.GOLD }); void k.to(nt, { y: 20, o: 0 }, 700).then(() => k.drop(nt)).catch(() => {}) } })
    await k.wait(700); band.forEach((f) => { f.t = 'happy' }); await k.wait(500)
    await k.all(...band.map((f) => k.to(f, { s: 0 }, 200))); k.drop(stick)
  },
  'paper-city': async (k) => {
    const sheet = k.put('rod', 120, G, { w: 200, h: 3, c: C.PAPER })
    await k.all(k.fade(sheet, 1, 200), k.walk(30, 140))
    const hs = Array.from({ length: 7 }, (_, i) => ({ x: 60 + i * 26, h: k.rnd(30, 86), lit: [] as number[], up: 0 }))
    const city = k.draw(0, 0, () => hs.map((b) => {
      const top = G - b.h * b.up
      let w = box(b.x - 11, top, 22, b.h * b.up, 1, C.PAPER, C.INK, 1.8)
      for (const n of b.lit) { const r = Math.floor(n / 2), c = n % 2; const y = top + 6 + r * 10; if (y < G - 6) w += box(b.x - 7 + c * 8, y, 5, 6, 0, C.GOLD, 'none') }
      return w
    }).join(''), { z: -1 })
    void city
    for (const b of hs) await k.during(220, (t) => { b.up = t })
    await k.wait(300); await k.gaze(0, -0.6)
    const sun = k.put('sky', 120, 75, { c: C.NIGHT, o: 0, z: -20 }); await k.to(sun, { o: 1 }, 600)
    for (let i = 0; i < 14; i++) { const b = k.pick(hs); b.lit.push(k.int(0, Math.floor(b.h / 10) * 2 - 1)); await k.wait(k.rnd(80, 220)) }
    await glad(k); await k.to(sun, { o: 0 }, 400)
    for (const b of [...hs].reverse()) await k.during(120, (t) => { b.up = 1 - t })
  },
  'the-great-clock': async (k) => {
    const c = k.put('clock', 120, 75, { w: 70, v: 0.7, z: -2 }); await k.fade(c, 1, 300)
    await k.to(k.a, { y: 120, s: 0.45 }, 400)
    await k.during(4200, (t) => { c.v = 0.7 + t * 0.6; const a = c.v * 6.283 - 1.57; const lead = a - 0.5; k.a.x = 120 + Math.cos(lead) * 56; k.a.y = 75 + Math.sin(lead) * 56 + 12; k.a.r = (lead + 1.57) * 57; k.a.y -= Math.abs(Math.sin(t * 50)) * 3 })
    const rings = k.put('rings', 120, 75, { s: 2, z: -1 }); await k.to(rings, { v: 1 }, 600); k.drop(rings)
    await k.to(k.a, { x: HOME, y: G, s: 1, r: 0 }, 500)
  },
  whale: async (k) => {
    const cards = [0, 1, 2].map((i) => k.put('card', 50 + i * 70, 50, { w: 54, h: 30, v: 3, z: 2 }))
    await k.all(...cards.map((c) => k.fade(c, 1, 200)))
    const w = k.put('whale', -100, 100, { s: 2, z: 1, c: 'rgba(47,125,132,.55)' }); k.watch(w)
    await k.during(4500, (t) => { w.x = -100 + t * 440; w.y = 100 + Math.sin(t * 6) * 6; w.r = Math.cos(t * 6) * 4; cards.forEach((c) => { const d = Math.abs(c.x - w.x); c.y = 50 - Math.max(0, 1 - d / 60) * 8 }) })
    await k.to(k.a, { wide: 1.2 }, 140); await k.wait(300)
  },
  'moon-walk': async (k) => {
    await sky(k); stars(k, 20, 60)
    const ground = k.put('hill', 120, G + 10, { h: 30, c: '#cfd6d6', z: -2 }); await k.fade(ground, 1, 300)
    const earth = k.draw(200, 32, () => dot(0, 0, 18, '#2f7d84', C.INK, 2.4) + p('M-13 -7Q-6 -15 2 -10T4 -1Q-3 4 -8 1zM4 5Q10 1 14 5Q11 13 5 13z', '#9fd3c7', 'none')); await k.fade(earth, 1, 300)
    for (const x of [80, 40, 90]) await k.arc(k.a, x, G, 40, 1200, 0)
    const e = await k.reach(110, G - 4, 400); await k.to(e, { y: G + 2 }, 200)
    const r = k.put('rings', 200, 32, { s: 0.8 }); await k.to(r, { v: 1 }, 700); k.drop(r)
    await k.look(200, 30); await k.wait(500); await k.back()
  },
  'trains-at-night': async (k) => {
    await sky(k)
    const st = { x: 140, y: 74 }
    const starts = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 6.283; return { x: st.x + Math.cos(a) * 160, y: st.y + Math.sin(a) * 110 } })
    const lines = starts.map((s) => k.put('line', s.x, s.y, { x2: st.x - s.x, y2: st.y - s.y, w: 1.4, c: '#2f7d84', z: -5 }))
    await k.all(...lines.map((l) => k.to(l, { v: 1 }, 600)))
    const station = k.put('ball', st.x, st.y, { w: 6, c: C.GOLD, z: -4 })
    await k.to(k.a, { x: 40, y: G }, 300)
    const trains = starts.map((s) => k.put('ball', s.x, s.y, { w: 3, c: C.PAPER, z: -3 }))
    await k.during(3000, (t) => { trains.forEach((tr, i) => { const q = Math.min(1, t * (0.9 + (i % 4) * 0.05) + 0.05); tr.x = starts[i]!.x + (st.x - starts[i]!.x) * q; tr.y = starts[i]!.y + (st.y - starts[i]!.y) * q }) })
    await k.to(station, { w: 12 }, 300, 'back'); await glad(k)
  },
  'the-workshop': async (k) => {
    const heads = Array.from({ length: 8 }, (_, i) => k.put('face', 30 + (i % 4) * 32, 60 + Math.floor(i / 4) * 40, { w: 0.42, t: 'sleep' }))
    await k.all(...heads.map((h) => k.fade(h, 1, 200)))
    await k.walk(200, 140)
    const one = k.pick(heads)
    await k.look(one.x, one.y); await k.wait(300)
    const e = await k.reach(one.x + 6, one.y, 700)
    await k.to(e, { s: 0.5 }, 200); one.t = 'eyes'; await k.back()
    for (let i = 0; i < 2; i++) { await k.to(one, { r: 8 }, 140); await k.to(one, { r: -8 }, 140) }
    one.r = 0; await k.wait(300); await glad(k)
  },
  'time-lapse': async (k) => {
    const s = k.put('sky', 120, 75, { c: C.NIGHT, o: 0, z: -20 }), sun = k.put('sun', 0, 80, {}), tree = k.put('tree', 196, G, { s: 1.3, c: C.TEAL })
    await k.fade(tree, 1, 200)
    k.watch(sun)
    await k.during(5200, (t) => {
      const day = (t * 4) % 1
      sun.x = day * 260 - 10; sun.y = 80 - Math.sin(day * Math.PI) * 60; sun.o = day < 0.95 ? 1 : 0
      s.o = Math.max(0, Math.cos(day * Math.PI * 2)) * 0.9
      const season = Math.floor(t * 4) % 4
      tree.c = [C.TEAL, '#2f9a6a', C.GOLD, '#bfe6e9'][season]!
    })
    k.watch(null); await k.gone(sun, s, tree); await k.blink()
  },
  'river-of-words': async (k) => {
    const rows = Array.from({ length: 12 }, (_, i) => k.put('card', -40 - i * 50, 50 + (i % 3) * 22, { w: 40, h: 12, t: ' ', c: C.SOFT, z: -1 }))
    const shine = rows[7]!; shine.c = C.GOLD
    await k.during(2600, (_, dt) => { rows.forEach((r) => { r.x += dt * 120 }) })
    k.watch(shine); const e = await k.reach(shine.x, shine.y, 300)
    await k.all(k.to(shine, { x: 120, y: 30, s: 1.6 }, 500), k.to(e, { x: 120, y: 30 }, 500))
    await k.during(1200, (_, dt) => { rows.forEach((r) => { if (r !== shine) r.x += dt * 120 }) })
    await k.back(); await glad(k)
  },
  'the-vault': async (k) => {
    const door = k.put('door', 180, G, { s: 1.6, c: C.INK }); await k.all(k.fade(door, 1, 200), k.walk(90, 130))
    const locks = Array.from({ length: 10 }, (_, i) => k.put('lock', 166 + (i % 2) * 28, 40 + Math.floor(i / 2) * 16, { s: 0.6 }))
    await k.all(...locks.map((l) => k.fade(l, 1, 200)))
    const faces = ['eyes', 'happy', 'sleep'] as const
    for (const l of locks) { k.face(k.pick([...faces])); k.a.r = k.rnd(-10, 10); await k.look(l.x, l.y, 80); await k.to(l, { v: 1 }, 120) }
    k.face('eyes'); k.a.r = 0
    await k.to(door, { v: 1 }, 500); const g = k.put('spot', 180, 60, { v: 0.4, h: 70, z: -2 }); await k.to(k.a, { wide: 1.2 }, 140); await k.fade(g, 1, 400); await k.wait(500)
  },
  'garden-of-darts': async (k) => {
    const darts = Array.from({ length: 22 }, (_, i) => k.put('eye', 16 + (i % 11) * 21, 108 + Math.floor(i / 11) * 14, { s: 0.55 }))
    await each(k, darts, 30, (d) => k.fade(d, 1, 120))
    await k.to(k.a, { x: 120, y: 60 }, 400)
    const sun = k.put('sun', -20, 40, { z: -1 })
    await k.during(4000, (t) => { sun.x = -20 + t * 280; sun.y = 40 - Math.sin(t * Math.PI) * 26; darts.forEach((d) => { d.r = Math.atan2(sun.y - d.y, sun.x - d.x) * 57 + 90 }); k.a.lx = (sun.x - 120) / 120 })
    k.drop(sun); await k.to(k.a, { y: G }, 400)
  },
  'film-credits': async (k) => {
    await sky(k, '#071d22', 400)
    const names = [...k.names, 'VAvo'].slice(0, 8)
    await k.to(k.a, { y: G + 20, s: 0.7, x: 200 }, 300)
    const lines = names.map((n, i) => k.put('text', 120, 170 + i * 24, { t: n, h: i === names.length - 1 ? 12 : 10 }))
    const title = k.put('text', 120, 140, { t: 'Starring', h: 8, c: C.GOLD })
    await k.during(4400, (_, dt) => { title.y -= dt * 40; lines.forEach((l) => { l.y -= dt * 40 }) })
    await k.gone(...lines, title); await k.to(k.a, { y: G, s: 1, x: HOME }, 400)
  },
}
void dot; void p
