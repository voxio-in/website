// Legendary: one wait in a thousand. The whole card is the scene.

import { G, H, HOME, W, type Item, type Script } from '../engine'
import { each, glad, sky, stars } from '../moves'
import { box, C, p } from '../props'

export const LEGENDARY: Record<string, Script> = {
  'the-first-voice': async (k) => {
    await k.to(k.a, { o: 0 }, 300); await sky(k, '#020c0e', 600)
    const line = k.draw(120, 75, (i) => { let d = 'M-110 0'; for (let x = -110; x <= 110; x += 3) d += `L${x} ${(Math.sin(x * 0.12 + k.time * 6) * i.v * Math.exp(-((x / 60) ** 2)) * 26).toFixed(1)}`; return p(d, 'none', C.TEAL, 2.2) }, { v: 0 })
    await k.to(line, { v: 1 }, 2600, 'io'); await k.wait(800)
    const word = k.put('text', 120, 80, { t: 'Hello', h: 22, c: C.GOLD, o: 0 })
    await k.all(k.to(line, { o: 0 }, 800), k.to(word, { o: 1 }, 800)); await k.wait(1500)
    await k.gone(word, line); await k.to(k.a, { o: 1 }, 500); await k.blink()
  },
  'two-stars': async (k) => {
    await sky(k); stars(k, 24, 70)
    await k.to(k.a, { blink: 1 }, 500)
    const a = k.put('ball', 96, 120, { w: 4, c: C.PAPER, z: 4 }), b = k.put('ball', 132, 120, { w: 4, c: C.GOLD, z: 4 })
    await k.all(k.to(a, { x: 70, y: 22, w: 8 }, 2000, 'out'), k.to(b, { x: 170, y: 22, w: 8 }, 2000, 'out'))
    await k.during(2600, (t) => { a.r = t * 200; b.r = -t * 200; a.y = 22 + Math.sin(t * 6) * 3; b.y = 22 + Math.cos(t * 6) * 3 })
    await k.all(k.to(a, { x: 110, y: 112, w: 3 }, 1600, 'in'), k.to(b, { x: 130, y: 112, w: 3 }, 1600, 'in'))
    await k.gone(a, b); await k.to(k.a, { blink: 0 }, 300)
  },
  'the-letter-v': async (k) => {
    await k.walk(20, 140)
    const stops: [number, Item][] = [
      [60, k.put('text', 60, 80, { t: 'V', h: 44, c: C.TEAL })],
      [110, k.put('text', 110, 80, { t: 'A', h: 44, c: C.TEAL })],
      [160, k.put('text', 160, 80, { t: '|', h: 44, c: C.INK })],
      [210, k.put('face', 210, 62, { w: 0.6 })],
    ]
    for (const [, it] of stops) it.o = 0
    for (const [x, it] of stops) { await k.walk(x - 20, 90); await k.to(it, { o: 1 }, 400); await k.look(it.x, it.y); await k.wait(500); if (x === 160) await k.during(700, (t) => { it.o = Math.sin(t * 20) > 0 ? 1 : 0 }) }
    await k.wait(400); await glad(k); await k.gone(...stops.map(([, i]) => i))
  },
  'the-other-vavo': async (k) => {
    await k.walk(60, 130)
    const b = k.twin(200); b.gold = true; b.sx = -1
    await k.to(b, { x: 180 }, 300)
    await k.look(180, 104); await k.look(60, 104, 200, b); await k.wait(600)
    await k.all(k.to(k.a, { wide: 1.2 }, 140), k.to(b, { wide: 1.2 }, 140)); await k.wait(400)
    await k.all(k.arc(k.a, 180, G, 40, 900), k.arc(b, 60, G, 40, 900))
    await k.nod(1); await k.nod(1, b); await k.to(b, { x: -40 }, 900)
  },
  escape: async (k) => {
    const edge = k.draw(0, 0, () => box(4, 4, W - 8, H - 8, 10, 'none', C.INK, 2.4), { z: 3 })
    await k.fade(edge, 1, 300)
    await k.walk(220, 140)
    await k.to(k.a, { y: 40, r: -20 }, 500); await k.to(k.a, { x: 280, y: 20 }, 600, 'in')
    await k.wait(1400)
    k.a.x = 120; k.a.y = -40; k.a.r = 0
    const menu = k.put('card', 120, 12, { w: 80, h: 18, t: 'Menu', z: 2 }); await k.fade(menu, 1, 200)
    await k.to(k.a, { y: G }, 700, 'in'); await k.squash(0.8); await k.gone(menu, edge); await k.gaze(0, 0)
  },
  'the-long-fall': async (k) => {
    await k.to(k.a, { y: -40 }, 500, 'in')
    const screens = ['Home', 'Agents', 'Calls', 'Numbers', 'Settings', 'Home']
    for (const s of screens) {
      const card = k.put('card', 120, 220, { w: 200, h: 120, t: s, c: C.PAPER, z: -3 })
      k.a.y = -20
      await k.all(k.to(card, { y: -80 }, 700, 'line'), k.to(k.a, { y: 70, r: k.rnd(-40, 40) }, 700))
      k.drop(card)
    }
    const chair = k.put('chair', 120, G, { z: -1 }); await k.fade(chair, 1, 160)
    await k.to(k.a, { y: G - 12, r: 0 }, 400, 'in'); await k.squash(0.75); await k.wait(400); await k.gone(chair); await k.to(k.a, { y: G }, 200)
  },
  comet: async (k) => {
    await sky(k); stars(k, 22, 80)
    const e = await k.reach(200, 20, 100); e.o = 0; await k.back(10); k.a.gold = false
    await k.gaze(0.8, -0.8); await k.wait(700)
    const c = k.put('eye', -20, 10, { s: 1.2 })
    const tail = k.draw(0, 0, () => p(`M${c.x} ${c.y}L${c.x - 60} ${c.y - 20}`, 'none', 'rgba(255,200,20,.5)', 5), { z: -2 })
    k.watch(c)
    await k.during(2200, (t) => { c.x = -20 + t * 160; c.y = 10 + t * 70; c.r = t * 400 })
    await k.to(k.a, { wide: 1.3 }, 200); await k.to(c, { x: 133, y: 104, s: 0.7 }, 400, 'in'); k.drop(c, tail)
    k.a.gold = true; await k.blink(2); await glad(k)
  },
  'orchestra-of-callers': async (k) => {
    await sky(k)
    const n = k.int(9, 18)
    const notes: Item[] = []
    for (let i = 0; i < n; i++) notes.push(k.put('note', 20 + (i / (n - 1)) * 200, 110, { s: 0, c: i % 3 ? C.TEAL : C.GOLD }))
    await each(k, notes, 140, async (nt) => { await k.to(nt, { s: 0.9, y: 40 + Math.sin(nt.x * 0.04) * 30 }, 300, 'back'); k.watch(nt) })
    await k.to(k.a, { r: -10 }, 300); await k.wait(400)
    await k.during(2600, (t) => { notes.forEach((nt, i) => { nt.y = 40 + Math.sin(nt.x * 0.04 + t * 8 + i) * 20 }); k.a.r = Math.sin(t * 14) * 10 })
    k.a.r = 0; await k.gone(...notes)
  },
  'the-sleeping-city': async (k) => {
    await sky(k); stars(k, 12, 40)
    const ws: Item[] = []
    const city = k.draw(0, 0, () => [20, 46, 72, 168, 194, 220].map((x, i) => box(x - 12, G - 40 - (i % 3) * 18, 24, 40 + (i % 3) * 18, 1, '#0d3a41', '#1c5a62')).join(''), { z: -5 })
    void city
    for (const x of [20, 46, 72, 168, 194, 220]) for (let j = 0; j < 4; j++) ws.push(k.put('card', x, G - 12 - j * 10, { w: 6, h: 5, t: ' ', c: '#0d3a41', z: -4 }))
    const bell = k.put('bell', 120, 52, { s: 1.4 }); await k.fade(bell, 1, 300)
    await k.reach(120, 66, 400); for (let i = 0; i < 3; i++) { await k.to(bell, { r: 20 }, 120); await k.to(bell, { r: -20 }, 120) } bell.r = 0; await k.back()
    const sorted = [...ws].sort((a, b) => Math.abs(a.x - 120) - Math.abs(b.x - 120))
    await each(k, sorted, 50, async (w) => { w.c = C.GOLD })
    await k.wait(900); await glad(k)
    await each(k, [...sorted].reverse(), 20, async (w) => { w.c = '#0d3a41' })
  },
  'garden-at-dawn': async (k) => {
    await sky(k, '#0b2a24')
    const e = await k.reach(120, G - 4, 400); await k.to(e, { y: G + 4 }, 200); await k.back(); k.a.x = 60
    await k.walk(40, 200)
    const trees = Array.from({ length: 9 }, (_, i) => k.put('pine', 20 + i * 25, G, { s: 0, c: '#174f3e', z: -3 }))
    await each(k, trees, 120, (t) => k.to(t, { s: k.rnd(1.2, 2.1) }, 600, 'out'))
    const light = k.put('beam', 200, 0, { w: 240, v: 1, r: 120, z: -2, o: 0 }); await k.to(light, { o: 1 }, 1400)
    const sky2 = k.put('sky', 120, 75, { c: '#c89d1e', o: 0, z: -19 }); await k.to(sky2, { o: 0.4 }, 1200)
    await k.wait(900); await glad(k)
  },
  'the-painter': async (k) => {
    const canvas = k.put('easel', 170, G, { s: 1.6 }); await k.all(k.fade(canvas, 1, 200), k.walk(90, 130))
    const strokes: Item[] = []
    for (let i = 0; i < 6; i++) { const y = 50 + i * 8; await k.reach(152, y, 140); const s = k.put('rod', 170, y, { w: 0, h: 4, c: i % 2 ? C.TEAL : C.SOFT }); strokes.push(s); await k.all(k.to(s, { w: 40 }, 260), k.reach(190, y, 260)) }
    await k.back(); await k.wait(300)
    const frame = k.draw(170, 70, () => box(-26, -30, 52, 60, 2, 'none', C.GOLD, 3)); await k.fade(frame, 1, 300)
    await k.walk(170, 100); await k.to(k.a, { s: 0.5, y: 98 }, 500); await k.wait(700)
    await k.to(k.a, { s: 1, y: G }, 500); await k.gone(frame, ...strokes)
  },
  'last-one-out': async (k) => {
    const lamps = [40, 100, 160, 220].map((x) => k.put('lamp', x, G, { v: 1 }))
    await k.all(...lamps.map((l) => k.fade(l, 1, 200)))
    const dark = k.put('sky', 120, 75, { c: C.NIGHT, o: 0, z: -20 })
    for (const [i, l] of lamps.entries()) { await k.walk(l.x - 14, 140); await k.reach(l.x, G - 40, 160); l.v = 0; await k.back(60); dark.o = (i + 1) * 0.22 }
    await k.wait(500); await k.gaze(-0.2, 0.2, 400); await k.to(k.a, { wide: 1.25 }, 120); await k.wait(400)
    await k.reach(lamps[3]!.x, G - 40, 200); lamps[3]!.v = 1; await k.back(); await k.wait(400); await glad(k)
  },
  'the-impossible-shot': async (k) => {
    const bin = k.put('bin', 214, G, { s: 1.1 }); await k.all(k.fade(bin, 1, 200), k.walk(30, 140))
    const b = k.put('ball', 50, 90, { w: 6, c: C.PAPER })
    let vx = 140, vy = -150
    let hits = 0
    const target = { x: 214, y: G - 16 }
    k.watch(b)
    await k.loop((dt) => {
      vy += 400 * dt; b.x += vx * dt; b.y += vy * dt; b.r += vx * dt * 3
      if (b.y > G - 6) { b.y = G - 6; vy = -Math.abs(vy) * 0.92; hits++ }
      if (b.y < 6) { b.y = 6; vy = Math.abs(vy); hits++ }
      if (b.x > W - 6) { b.x = W - 6; vx = -Math.abs(vx); hits++ }
      if (b.x < 6) { b.x = 6; vx = Math.abs(vx); hits++ }
      return hits < 11
    })
    await k.arc(b, target.x, target.y - 6, 40, 600, 300); k.drop(b)
    await k.to(k.a, { wide: 1.3 }, 140); await k.wait(500); await glad(k, 2)
  },
  parade: async (k) => {
    const cast = ['bird', 'snail', 'whale', 'kite', 'carriage', 'face', 'trophy', 'tent', 'robot'] as const
    await k.to(k.a, { x: 120, y: 60, s: 0.6 }, 400)
    const line = cast.map((c, i) => k.put(c === 'robot' ? 'machine' : c, -40 - i * 48, G - 4, { s: c === 'whale' ? 0.6 : 0.9, v: 1 }))
    await k.during(6500, (t, dt) => { line.forEach((it, i) => { it.x += dt * 70; it.y = G - 4 - Math.abs(Math.sin(k.time * 6 + i)) * 4 }); k.a.lx = Math.sin(t * 6) })
    line.forEach((it) => k.drop(it)); await k.to(k.a, { x: HOME, y: G, s: 1 }, 400)
  },
  'the-old-machine': async (k) => {
    const ph = k.put('deskphone', 170, G - 20, { s: 1.6, c: '#5a3a1c' }); await k.all(k.fade(ph, 1, 200), k.walk(100, 120))
    const crank = k.put('rod', 200, G - 30, { w: 4, h: 18, c: C.INK }); await k.fade(crank, 1, 200)
    await k.reach(200, G - 40, 300); await k.during(1600, (t) => { crank.r = t * 1080; k.eye!.x = 200 + Math.sin(t * 19) * 8; k.eye!.y = G - 30 + Math.cos(t * 19) * 8 }); await k.back()
    const bubble = k.put('bubble', 170, 46, { t: 'Hello', w: 50 }); await k.to(bubble, { s: 1.2 }, 300, 'back')
    await k.to(k.a, { wide: 1.25 }, 120); await k.wait(1200); await k.gone(bubble, crank); await glad(k)
  },
  'gold-eclipse': async (k) => {
    const sun = k.put('sun', 180, 40, { s: 1.6 }); await k.fade(sun, 1, 300)
    const e = await k.reach(60, 40, 400)
    await k.to(e, { x: 180, s: 2.4 }, 1600, 'io')
    const gold = k.put('sky', 120, 75, { c: '#1d1400', o: 0, z: -19 }); await k.to(gold, { o: 1 }, 300)
    const outline = k.draw(0, 0, () => box(6, 6, W - 12, H - 12, 12, 'none', C.GOLD, 2), { z: 5 }); await k.fade(outline, 1, 200)
    await k.wait(1000)
    await k.all(k.to(gold, { o: 0 }, 400), k.to(outline, { o: 0 }, 400)); await k.to(e, { s: 1 }, 400); await k.back(); k.drop(sun, gold, outline); await k.blink()
  },
}
void stars
