// Numbers and reports: Home, Conversations and Dashboards loading.

import { G, type Item, type Script } from '../engine'
import { desk, each, glad, sky, stars } from '../moves'
import { C, p } from '../props'

export const NUMBERS: Record<string, Script> = {
  'bar-carpenter': async (k) => {
    await k.walk(30, 140)
    const bars = [0, 1, 2, 3].map((i) => k.put('bar', 76 + i * 40, G, { w: 26, v: 4, c: i === 3 ? C.GOLD : C.TEAL }))
    await k.all(...bars.map((b) => k.fade(b, 1, 140)))
    for (const b of bars) {
      await k.walk(b.x - 4, 150)
      const h = k.rnd(30, 96)
      await k.to(k.a, { sy: 0.82 }, 100)
      await k.all(k.to(k.a, { sy: 1.1, y: G - 8 }, 160, 'out'), k.to(b, { v: h }, 260, 'back'))
      await k.to(k.a, { sy: 1, y: G }, 140, 'in')
      b.z = -1
    }
    await k.walk(30, 150); await glad(k)
  },
  abacus: async (k) => {
    const a = await desk(k, 'beads', { s: 1.4 }, 168, 80)
    for (let n = 1; n <= k.int(6, 10); n++) { await k.reach(168 + 24, 80 - 17 + Math.floor((n - 1) / 4) * 17, 120); await k.to(a, { v: n }, 120) }
    await k.back(); await k.nod(1)
  },
  'weighing-scoop': async (k) => {
    const j = await desk(k, 'jar', { s: 1.5 }, 172, 96)
    const line = k.put('rod', 172, 74, { w: 50, h: 2, c: C.GOLD })
    for (let i = 0; i < 4; i++) {
      const c = k.put('coin', 110, 50, { s: 0.9 })
      await k.arc(c, 172, 76, 26, 300, 200); k.drop(c)
      await k.to(j, { v: Math.min(1, j.v + k.rnd(0.18, 0.3)) }, 160, 'out')
    }
    await k.to(j, { v: 0.76 }, 300)
    void line; await k.nod(1); await k.wait(200)
  },
  telescope: async (k) => {
    const t = await k.pop('telescope', 88, 84, { r: -14, s: 1.2 })
    await k.walk(60, 140); await k.gaze(1, -0.6)
    const far = k.put('calendar', 212, 28, { t: k.pick(['May', 'Jun', 'Jul']), s: 0.3, o: 0 })
    await k.all(k.to(far, { o: 1, s: 0.75 }, 900), k.to(t, { r: -18 }, 900))
    await k.to(k.a, { wide: 1.15, squint: 0.4 }, 140); await k.wait(400); await k.nod(1)
  },
  'line-walker': async (k) => {
    const pts = [[20, 110], [70, 82], [110, 96], [160, 52], [222, 30]]
    const path = k.draw(0, 0, () => p('M' + pts.map((q) => q.join(' ')).join('L'), 'none', C.TEAL, 3.4), { z: -1 })
    await k.fade(path, 1, 200)
    await k.to(k.a, { x: 20, y: 110, s: 0.62 }, 400)
    for (const [x, y] of pts.slice(1)) await k.to(k.a, { x: x!, y: y!, r: y! < k.a.y ? -10 : 10 }, 520, 'line')
    k.a.r = 0; await k.hop(8); await k.wait(200)
  },
  'map-pins': async (k) => {
    const m = k.put('map', 120, 60, { w: 210, h: 100, z: -2 })
    await k.all(k.fade(m, 1, 200), k.to(k.a, { x: 40, y: G }, 300))
    for (let i = 0; i < k.int(4, 6); i++) { const pin = k.put('mappin', k.rnd(36, 206), -10); k.watch(pin); await k.to(pin, { y: k.rnd(30, 98) }, 280, 'in'); await k.to(pin, { sy: 0.8 }, 50); await k.to(pin, { sy: 1 }, 100) }
    await k.nod(1)
  },
  sieve: async (k) => {
    const s = await k.pop('sieve', 120, 52, { s: 1.6 })
    const bits = Array.from({ length: 10 }, (_, i) => k.put('card', 92 + (i % 5) * 14, 42, { w: 10, h: 7, t: ' ', c: i === 4 ? C.GOLD : C.SOFT }))
    k.watch(s)
    await k.during(1400, (t, dt) => {
      s.x = 120 + Math.sin(t * 40) * 6
      bits.forEach((b, i) => { b.x = 92 + (i % 5) * 14 + Math.sin(t * 40) * 6; if (i !== 4 && t > i * 0.08) { b.y += dt * 140; b.o = Math.max(0, b.o - dt * 2) } })
    })
    const gold = bits[4]!
    await k.reach(gold.x, gold.y, 260); await k.all(k.to(gold, { x: 174, y: 96, s: 2.4 }, 380), k.reach(174, 96, 380)); await k.back(); await glad(k)
  },
  'night-watch': async (k) => {
    await sky(k)
    const rows = [0, 1, 2, 3, 4].map((i) => k.put('card', 30 + i * 46, 92, { w: 38, h: 26, v: 2, c: '#0d3a41', z: -1 }))
    await k.all(...rows.map((r) => k.fade(r, 1, 200)))
    const lamp = k.put('lantern', 18, -14, { on: k.a, s: 0.9 })
    await k.to(k.a, { x: 20, s: 0.8 }, 300)
    const pick = k.int(1, 3)
    for (const [i, r] of rows.entries()) {
      await k.walk(r.x, 70)
      r.c = 'var(--vs-paper)'
      if (i === pick) { await k.look(r.x, r.y); await k.wait(300); await k.nod(1) }
      r.c = '#0d3a41'
    }
    void lamp
  },
  'ticket-machine': async (k) => {
    const m = k.put('machine', 172, G, { s: 1.2 })
    const t = k.put('ticket', 160, 116, { v: 0, z: -1 })
    await k.all(k.fade(m, 1, 160), k.walk(84, 140))
    await k.reach(186, 64, 260); await k.tap(1); await k.back()
    await k.to(t, { v: k.rnd(60, 110) }, 900, 'line'); await k.look(160, 140)
    await k.wait(200); await k.reach(160, 128, 200)
    const piece = k.put('card', 160, 128, { w: 18, h: 10, t: String(k.int(10, 99)) })
    await k.to(t, { v: t.v - 12 }, 10)
    await k.all(k.reach(110, 52, 360), k.to(piece, { x: 110, y: 52, s: 1.6 }, 360)); await k.back(); await k.nod(1)
  },
  'surf-the-line': async (k) => {
    const wv = k.draw(120, 100, (_i, t) => { let d = 'M-130 0'; for (let x = -130; x <= 130; x += 5) d += `L${x} ${(Math.sin(x * 0.04 - t * 3) * 18).toFixed(1)}`; return p(d + 'V60H-130z', 'rgba(47,125,132,.35)', C.TEAL, 3) }, { z: -1 })
    await k.fade(wv, 1, 200)
    const board = k.put('rod', 0, 22, { on: k.a, w: 60, h: 5, c: C.GOLD })
    await k.during(2600, (t) => { const x = 120 + Math.sin(t * 4) * 50; const y = 100 + Math.sin(x * 0.04 - k.time * 3) * 18; k.a.x = x; k.a.y = y - 4; k.a.r = Math.cos(x * 0.04 - k.time * 3) * 14 })
    await k.gone(board); await k.to(k.a, { r: 0 }, 120)
  },
  'mountain-range': async (k) => {
    const ps = [[50, 60], [104, 84], [160, 104], [212, 70]].map(([x]) => k.put('peak', x!, G, { w: 64, h: 4, z: -2, v: 0 }))
    for (const [i, pk] of ps.entries()) await k.to(pk, { h: [60, 84, 104, 70][i]! }, 300, 'out')
    await each(k, ps, 80, (pk) => k.to(pk, { v: 1 }, 260))
    await k.reach(160, 30, 380)
    const flag = k.put('flag', 160, 30, { s: 0 }); await k.to(flag, { s: 0.5 }, 200, 'back')
    await k.back(); await glad(k)
  },
  'star-map': async (k) => {
    await sky(k)
    const ss: Item[] = stars(k, 30, 110)
    await k.to(k.a, { y: G + 4 }, 200); await k.gaze(0, -1)
    const today = [...ss].sort(() => Math.random() - 0.5).slice(0, 6).sort((a, b) => a.x - b.x)
    for (const s of today) { s.c = C.GOLD; s.w = 5; await k.look(s.x, s.y, 120); await k.to(s, { s: 1.6 }, 140); await k.to(s, { s: 1 }, 140) }
    for (let i = 1; i < today.length; i++) { const a = today[i - 1]!, b = today[i]!; const l = k.put('line', a.x, a.y, { x2: b.x - a.x, y2: b.y - a.y, w: 1.6, c: C.GOLD, z: -18 }); await k.to(l, { v: 1 }, 220) }
    k.face('happy'); await k.wait(700)
  },
}
