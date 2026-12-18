// Writing an agent: the flow is being made.

import { G, type Item, type Script } from '../engine'
import { desk, each, glad, sky } from '../moves'
import { at, box, C, dot, gold, p, word } from '../props'

export const WRITE: Record<string, Script> = {
  'first-box': async (k) => {
    await k.walk(46, 130)
    await k.reach(104, 50)
    const a = k.put('node', 120, 50, { w: 46, t: 'Hello', s: 0 })
    await k.all(k.to(a, { s: 1 }, 300, 'back'), k.reach(146, 62, 300))
    const l = k.put('line', 143, 52, { x2: 32, y2: 34 })
    await k.all(k.to(l, { v: 1 }, 380), k.reach(176, 88, 380))
    const b = k.put('node', 190, 92, { w: 46, t: 'Help', s: 0 })
    await k.to(b, { s: 1 }, 260, 'back')
    await k.back(); await glad(k)
  },
  railway: async (k) => {
    const a = k.put('node', 44, 60, { w: 44, s: 0 }), b = k.put('node', 196, 60, { w: 44, s: 0 })
    await k.all(k.to(a, { s: 1 }, 220, 'back'), k.to(b, { s: 1 }, 220, 'back'), k.to(k.a, { x: 30, y: 49 }, 420))
    const rails: Item[] = []
    for (let i = 0; i < 5; i++) { const t = k.put('rod', 74 + i * 21, 62, { w: 22, h: 5, c: C.GOLD, s: 0 }); rails.push(t); void k.to(t, { s: 1 }, 140, 'back').catch(() => {}); await k.walk(52 + i * 24, 120) }
    await k.walk(196, 170)
    await k.hop(10); await k.walk(44, 200)
    await k.to(k.a, { x: 120, y: G }, 380, 'in'); await k.squash(0.8)
  },
  dictation: async (k) => {
    const pg = await desk(k, 'board', { w: 60, h: 44, s: 1.2 })
    for (let i = 0; i < k.int(3, 4); i++) {
      const w = k.put('wave', 108, 100, { w: 24, h: 10, v: 0.6 })
      await k.all(k.to(w, { x: 144, y: 78 + i * 11 }, 300), k.to(k.a, { sy: 1.07 }, 140).then(() => k.to(k.a, { sy: 1 }, 140)))
      k.drop(w)
      const l = k.put('line', 142, 78 + i * 11, { x2: i % 2 ? 34 : 52, w: 4 })
      await k.to(l, { v: 1 }, 220)
    }
    void pg; await glad(k)
  },
  sewing: async (k) => {
    const spots = [[40, 46], [94, 70], [146, 40], [200, 70]] as const
    const boxes = spots.map(([x, y]) => k.put('node', x, y, { w: 34, s: 0 }))
    await each(k, boxes, 60, (b) => k.to(b, { s: 1 }, 200, 'back'))
    let last: readonly [number, number] = [40, 46]
    await k.reach(40, 46)
    const ts: Item[] = []
    for (const s of spots.slice(1)) { const t = k.put('thread', last[0], last[1], { x2: 0, y2: 0, v: 26, c: C.GOLD, w: 3 }); ts.push(t); await k.all(k.to(t, { x2: s[0] - last[0], y2: s[1] - last[1] }, 330), k.reach(s[0], s[1], 330)); last = s }
    await k.all(k.reach(222, 70, 180), ...ts.map((t) => k.to(t, { v: 0 }, 200)), ...boxes.map((b) => k.to(b, { y: 56 }, 260, 'back')), ...ts.map((t) => k.to(t, { y: 56, y2: 0 }, 260, 'back')))
    await k.back(); await k.wait(250)
  },
  'two-drafts': async (k) => {
    const l = await k.pop('page', 54, 74, { v: 3 }), r = await k.pop('page', 186, 74, { v: 5 })
    for (const s of [l, r, l, r]) { await k.look(s.x, s.y, 150); await k.wait(200) }
    const worse = k.pick([l, r])
    await k.look(worse.x, worse.y)
    await k.all(k.arc(worse, 120, G - 18, 26, 320), k.to(worse, { s: 0.2 }, 320))
    k.drop(worse)
    for (let i = 0; i < 3; i++) await k.squash(0.84)
    const best = worse === l ? r : l
    k.watch(best); await k.to(best, { s: 1.35 }, 200, 'back'); await k.nod(1); await k.wait(200)
  },
  signpost: async (k) => {
    await k.walk(62, 130)
    const pole = k.put('pole', 150, G - 90, { h: 76, o: 1 })
    await k.to(pole, { y: G }, 240, 'in'); await k.shake(1, 3)
    const yes = k.put('arrow', 176, G - 66, { t: 'Yes', s: 0 }), no = k.put('arrow', 124, G - 46, { t: '', s: 0, c: C.SOFT, r: 180 })
    const noT = k.put('text', 127, G - 46, { t: 'No', h: 9, s: 0, z: 1 })
    await k.to(yes, { s: 1.1 }, 200, 'back'); await k.all(k.to(no, { s: 1.1 }, 200, 'back'), k.to(noT, { s: 1 }, 200, 'back'))
    await k.look(176, 62); await k.wait(260); await k.look(124, 82); await k.wait(260); await k.nod(1)
  },
  'dead-end': async (k) => {
    await k.walk(40, 140)
    const wall = k.draw(176, G, (i) => box(-9, -96, 18, 96, 1, C.SOFT) + [0, 1, 2, 3, 4, 5, 6, 7].map((j) => p(`M-9 ${-12 - j * 12}h18`, 'none', C.INK, 1.2)).join('') + (i.v > 0 ? `<rect x="-9" y="${-60 * i.v}" width="18" height="${60 * i.v}" fill="${C.GOLD}" stroke="${C.INK}" stroke-width="2.2"/>` : ''), {})
    await k.fade(wall, 1, 160)
    await k.walk(140, 170); await k.to(k.a, { sx: 0.8, x: 144 }, 70); await k.to(k.a, { sx: 1, x: 120, r: -8 }, 220, 'out'); await k.to(k.a, { r: 0 }, 120)
    await k.wait(250)
    await k.reach(176, G - 60); await k.all(k.to(wall, { v: 1 }, 420), k.reach(176, G - 6, 420)); await k.back()
    wall.z = -1
    await k.walk(218, 130); await glad(k)
  },
  'puppet-strings': async (k) => {
    await k.to(k.a, { y: 46, x: 120 }, 360)
    const xs = [48, 96, 144, 192]
    const ls = xs.map((x) => k.put('line', x, 34, { x2: 0, y2: 58, w: 2, z: -1 }))
    const bar = k.put('rod', 120, 34, { w: 176, h: 5, z: -1 })
    const bs = xs.map((x) => k.put('node', x, 102, { w: 34, s: 0 }))
    await k.all(k.fade(bar, 1, 150), ...ls.map((l) => k.to(l, { v: 1 }, 260)), ...bs.map((b) => k.to(b, { s: 1 }, 300, 'back')))
    for (const i of [0, 2, 1, 3]) { k.watch(bs[i]!); await k.all(k.to(ls[i]!, { y2: 40 }, 130), k.to(bs[i]!, { y: 84, r: 8 }, 130)); await k.all(k.to(ls[i]!, { y2: 58 }, 220, 'back'), k.to(bs[i]!, { y: 102, r: 0 }, 220, 'back')) }
    await k.wait(160)
  },
  'read-it-aloud': async (k) => {
    const b = await desk(k, 'board', { w: 74, h: 34, t: 'Good day', s: 1.2 })
    for (let i = 0; i < 2; i++) { await k.to(k.a, { sy: 1.08 }, 110); await k.to(k.a, { sy: 1 }, 110) }
    await k.to(k.a, { blink: 0.8, r: -8, sy: 0.94 }, 130); await k.wait(260); await k.to(k.a, { blink: 0, r: 0, sy: 1 }, 130)
    await k.to(b, { sy: 0 }, 130); b.t = k.pick(['Hello!', 'Hi there', 'Namaste']); await k.to(b, { sy: 1 }, 200, 'back')
    await k.to(k.a, { sy: 1.08 }, 110); await k.to(k.a, { sy: 1 }, 110); await glad(k)
  },
  'marble-run': async (k) => {
    await k.walk(38, 140)
    const ramps = [[50, 34, 120, 16], [196, 62, -110, 16], [86, 92, 120, 14]] as const
    const rs = ramps.map(([x, y, w, h]) => k.put('line', x, y, { x2: w, y2: h, w: 5 }))
    await each(k, rs, 90, (r) => k.to(r, { v: 1 }, 220))
    const m = k.put('ball', 54, 10, { w: 7 }); k.watch(m)
    await k.to(m, { y: 26 }, 180, 'in')
    for (const [x, y, w, h] of ramps) { await k.to(m, { x: x + (w > 0 ? 4 : -4), y: y - 8 }, 110, 'in'); await k.to(m, { x: x + w, y: y + h - 8, r: m.r + w * 6 }, 520, 'in') }
    const cup = await k.pop('cup', 222, G - 10, {}, 120)
    await k.arc(m, 222, G - 14, 8, 220); await k.shake(1, 4); void cup; await glad(k)
  },
  'marble-lost': async (k) => {
    const l = k.put('line', 10, 62, { x2: 78, y2: 14, w: 5 }), r = k.put('line', 154, 88, { x2: 78, y2: 14, w: 5 })
    await k.all(k.to(l, { v: 1 }, 220), k.to(r, { v: 1 }, 220), k.walk(196, 150))
    const roll = async (gap: boolean) => {
      const m = k.put('ball', 14, 52, { w: 7 }); k.watch(m)
      await k.to(m, { x: 88, y: 67 }, 520, 'in')
      if (gap) { await k.to(m, { x: 114, y: G - 7 }, 260, 'in'); await k.bounce(m, 30, -90, { floor: G - 7, secs: 0.7 }); await k.gone(m); return }
      await k.to(m, { x: 154, y: 79 }, 240); await k.to(m, { x: 250, y: 98 }, 500, 'line'); k.drop(m)
    }
    await roll(true)
    await k.walk(121, 150)
    await k.gaze(-0.6, -0.8)
    await roll(false)
    await glad(k)
  },
  tightrope: async (k) => {
    const rope = k.put('rope', 120, 72, { w: 92, v: 12 })
    const ends = [k.put('node', 22, 72, { w: 34 }), k.put('node', 218, 72, { w: 34 })]
    await k.all(k.fade(rope, 1, 160), ...ends.map((e) => k.fade(e, 1, 160)))
    await k.all(k.arc(k.a, 34, 60, 30, 460))
    const pole = await k.pop('rod', 0, 8, { on: k.a, w: 104, h: 4, c: C.GOLD, z: 1 }, 160)
    let w = 0
    await k.during(2300, (t, dt) => { w += dt; k.a.x = 34 + t * 172; k.a.y = 62 + Math.sin(Math.PI * t) * 5; const off = Math.sin(w * 4.2) * 11 * Math.sin(Math.PI * t); k.a.r = off; pole.r = -off * 2; k.a.lx = 0.8 })
    await k.gone(pole); await glad(k); await k.arc(k.a, 150, G, 20, 380); await k.squash(0.8)
  },
  'origami-flow': async (k) => {
    await k.walk(40, 140)
    const sq = k.draw(150, 76, (i) => { const f = Math.floor(i.v), q = i.v - f; const cols = Math.min(4, 2 ** Math.min(2, f)), rows = f >= 3 ? 2 : 1; const W2 = 30; let s = ''; for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) s += box((c - cols / 2) * W2, (r - rows / 2) * W2, W2, W2, 1, (c + r) % 2 ? C.SOFT : C.PAPER); if (i.v >= 4) for (let c = 0; c < 4; c++) s += dot((c - 1.5) * W2, c % 2 ? 14 : -14, 5 * Math.min(1, (i.v - 4) * 2), C.GOLD, C.INK) + (c < 3 && i.v > 4.5 ? p(`M${(c - 1.5) * W2} ${c % 2 ? 14 : -14}L${(c - 0.5) * W2} ${c % 2 ? -14 : 14}`, 'none', C.TEAL, 2.6) : ''); return at(0, 0, s, 0, 1 + 0.06 * Math.sin(q * 3.14)) })
    await k.fade(sq, 1, 160)
    await k.reach(166, 76)
    for (let f = 1; f <= 3; f++) { await k.all(k.to(sq, { v: f }, 300), k.reach(166 + f * 16, 76, 300)) }
    await k.to(sq, { v: 5 }, 600, 'line')
    await k.back(); await glad(k)
  },
  'the-understudy': async (k) => {
    await k.walk(34, 140)
    const row = [92, 134, 176, 218].map((x) => { const b = k.twin(x, 0); return b })
    await each(k, row, 70, (b) => k.to(b, { s: 0.6 }, 200, 'back'))
    for (const b of row) { k.watch(b); const s = k.put('bubble', b.x - 6, 66, { w: 40, v: k.rnd(0, 3), s: 0 }); await k.to(s, { s: 0.8 }, 150, 'back'); await k.hop(5, b); await k.wait(160); await k.gone(s) }
    const star = k.pick(row)
    await k.look(star.x, star.y); await k.nod(2)
    const hat = k.put('hat', 0, -26, { on: star, t: 'crown', s: 0 }); await k.to(hat, { s: 1 }, 200, 'back'); star.face = 'happy'; await k.hop(12, star); await k.wait(300)
  },
  'symphony-of-lines': async (k) => {
    const s = await sky(k)
    const ls = [0, 1, 2, 3].map((i) => k.draw(120, 34 + i * 15, (it, t) => { let d = 'M-104 0'; for (let x = -104; x <= 104; x += 6) d += `L${x} ${(Math.sin(x * 0.12 + t * 22) * it.v * Math.cos((x / 104) * 1.57)).toFixed(1)}`; return p(d, 'none', i % 2 ? C.GOLD : '#4fb3a9', 2.4) }, { z: -1 }))
    await each(k, ls, 80, (l) => k.fade(l, 1, 260))
    const bow = await k.reach(60, 34, 300)
    for (let n = 0; n < 8; n++) {
      const i = k.int(0, 3), l = ls[i]!
      await k.reach(k.rnd(30, 210), l.y, 210)
      l.v = 8; void k.to(l, { v: 0 }, 1100, 'out').catch(() => {})
      const note = k.put('note', bow.x, l.y - 12, { c: C.GOLD }); void k.to(note, { y: 0, o: 0 }, 900).catch(() => {})
      void k.to(k.a, { r: n % 2 ? 7 : -7 }, 180).catch(() => {}); await k.wait(120)
    }
    await k.to(k.a, { r: 0 }, 160); await k.back(); k.face('happy'); await k.wait(500); void s
  },
}
void word; void gold
