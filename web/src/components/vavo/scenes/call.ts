// Calls. Calm and true: what he shows is what the call is really doing.

import { G, type Script } from '../engine'
import { glad, sky, stars } from '../moves'
import { at, box, C, dot, p, word } from '../props'

/** The caller is the phone on the right. `side` is who speaks: 1 the caller, -1 him. */
const talk = (secs: number, side: -1 | 1): Script => async (k) => {
  await k.walk(64, 140)
  const ph = k.put('phone', 190, 92, { s: 1.5 })
  const w = k.put('wave', 126, 92, { w: 72, h: 20, c: side > 0 ? C.TEAL : C.GOLD })
  await k.all(k.fade(ph, 1, 160), k.fade(w, 1, 160), k.gaze(1, 0))
  let t = 0
  await k.loop((dt) => {
    t += dt
    const l = k.level()
    w.v += (l - w.v) * 0.3
    if (side > 0) { k.a.r += (5 - k.a.r) * 0.1; ph.s = 1.5 + l * 0.12 } else { k.a.sy = 1 + l * 0.1; k.a.sx = 1 - l * 0.04 }
    return t < secs
  })
  await k.to(k.a, { r: 0, sx: 1, sy: 1 }, 120)
}

export const CALL: Record<string, Script> = {
  dial: async (k) => {
    await k.walk(66, 140)
    const pad = k.draw(164, 80, (i) => box(-34, -42, 68, 84, 6, C.PAPER) + Array.from({ length: 9 }, (_, j) => {
      const x = (j % 3 - 1) * 20, y = (Math.floor(j / 3) - 1) * 23
      return dot(x, y, 8.5, Math.round(i.v) === j + 1 ? C.GOLD : C.SOFT, C.INK, 1.6) + word(String(j + 1), x, y + 3.6, 10)
    }).join(''))
    await k.fade(pad, 1, 180)
    for (let n = 0, more = k.int(4, 6); n < more; n++) {
      const j = k.int(0, 8)
      await k.reach(164 + (j % 3 - 1) * 20 + 4, 80 + (Math.floor(j / 3) - 1) * 23 + 6, 190)
      pad.v = j + 1; await k.tap(1); pad.v = 0
    }
    await k.back(); await k.nod(1)
  },
  'ringing-out': async (k) => {
    await k.walk(56, 140)
    const ph = k.put('phone', 186, 88, { s: 1.5 })
    await k.fade(ph, 1, 160); k.watch(ph)
    for (let i = 0; i < 2; i++) {
      const r = k.put('rings', 186, 88, { z: -1 })
      await k.during(900, (t) => { r.v = t * 2; r.o = Math.min(1, (1 - t) * 3); ph.r = Math.sin(t * 70) * 7 })
      k.drop(r); ph.r = 0
      await k.wait(420)
    }
  },
  'waiting-politely': async (k) => {
    await k.walk(74, 140)
    const ph = k.put('deskphone', 176, G - 18, { s: 1.4 })
    await k.fade(ph, 1, 160); await k.look(176, 104); await k.to(k.a, { sy: 1.05 }, 200)
    for (let i = 0; i < 3; i++) { await k.during(420, (t) => { ph.r = Math.sin(t * 50) * 4 }); ph.r = 0; await k.wait(260); if (i === 1) await k.blink() }
    await k.to(k.a, { sy: 1 }, 200)
  },
  'picked-up': async (k) => {
    const ph = k.put('deskphone', 184, G - 18, { s: 1.3 })
    await k.fade(ph, 1, 120); await k.look(184, 100)
    await k.all(k.to(ph, { v: 1 }, 200, 'back'), k.to(k.a, { wide: 1.2, y: G - 5 }, 140, 'out'))
    await k.to(k.a, { wide: 1, y: G }, 260); k.face('happy'); await k.wait(400)
  },
  'line-out': async (k) => {
    await k.walk(46, 140)
    const so = k.put('socket', 214, 74, { s: 1.4 })
    await k.fade(so, 1, 140)
    const c = k.put('thread', 72, 106, { w: 3 }), pl = k.put('plug', 78, 106, { c: C.GOLD, s: 1.2 })
    k.watch(pl)
    await k.to(k.a, { r: -10 }, 140)
    await k.all(k.to(k.a, { r: 0 }, 200), k.during(760, (t) => { pl.x = 78 + t * 108; pl.y = 106 - Math.sin(t * Math.PI) * 60 - t * 32; pl.r = -40 + t * 40; c.x2 = pl.x - 80; c.y2 = pl.y - 106; c.v = 50 * t }))
    await k.to(pl, { x: 182 }, 120); await k.to(pl, { x: 194 }, 90, 'in')
    so.r = 5
    const s = k.put('spark', 210, 54, { w: 12 })
    await k.all(k.to(so, { r: 0 }, 200, 'back'), k.to(s, { s: 1.6, o: 0 }, 320)); await k.nod(1)
  },
  listening: talk(3, 1),
  'their-turn': async (k) => {
    const b = await k.pop('bubble', 188, 60, { w: 70, s: 1.2 })
    await k.look(188, 70)
    let t = 0
    await k.loop((dt) => { t += dt; b.v += dt * (0.4 + k.level()); b.s = 1.2 + k.level() * 0.07; return t < 2.4 })
    await k.nod(1)
  },
  'my-turn': talk(2.6, -1),
  interrupted: async (k) => {
    await k.walk(76, 150)
    const mine = k.put('wave', 134, 100, { w: 60, h: 18, v: 0.8, c: C.GOLD })
    await k.during(600, (t) => { k.a.sy = 1 + Math.abs(Math.sin(t * 16)) * 0.08 })
    const b = k.put('bubble', 196, 48, { w: 50, s: 0 })
    await k.all(k.to(b, { s: 1.2 }, 140, 'back'), k.to(mine, { v: 0 }, 110), k.to(k.a, { sy: 1 }, 90))
    await k.look(196, 48, 90)
    await k.during(900, (t) => { b.v = t * 2 }); await k.nod(1)
  },
  switchboard: async (k) => {
    await k.walk(34, 140)
    const bd = k.put('switchboard', 150, 74, { s: 1.6 })
    await k.fade(bd, 1, 180)
    const hole = (i: number) => ({ x: 150 + (-24 + (i % 4) * 16) * 1.6, y: 74 + (i < 4 ? -16 : 16) })
    for (const [a, b] of k.pick([[[0, 6], [3, 5], [1, 4]], [[2, 4], [0, 7], [1, 5]]])) {
      const f = hole(a!), g = hole(b!)
      await k.reach(f.x, f.y, 200)
      const l = k.put('thread', f.x, f.y, { c: C.GOLD, w: 3.4, v: 18 })
      await k.all(k.to(l, { x2: g.x - f.x, y2: g.y - f.y }, 260), k.reach(g.x, g.y, 260)); await k.tap(1)
    }
    await k.back(); await k.nod(1); await k.wait(200)
  },
  'queue-of-calls': async (k) => {
    await k.walk(40, 140)
    let q = [0, 1, 2, 3].map((i) => k.put('phone', 108 + i * 34, 96, { s: 1.05 }))
    await k.all(...q.map((x) => k.fade(x, 1, 160)))
    for (let n = 0; n < 4; n++) {
      const f = q[0]!
      k.watch(f)
      await k.during(220, (t) => { f.r = Math.sin(t * 40) * 8 }); f.r = 0
      await k.nod(1)
      await k.all(k.arc(f, 60, -24, 20, 380), ...q.slice(1).map((x) => k.to(x, { x: x.x - 34 }, 300)))
      k.drop(f); q = q.slice(1)
    }
    await glad(k)
  },
  'other-side-of-the-world': async (k) => {
    const m = k.put('map', 120, 56, { w: 200, h: 96, z: -3 })
    const night = k.draw(170, 56, () => `<rect x="-50" y="-47" width="98" height="94" fill="${C.NIGHT}" opacity=".45"/>`, { z: -2 })
    const su = k.put('sun', 40, 24, { s: 0.5 }), mo = k.put('moon', 202, 24, { s: 0.6 })
    await k.all(...[m, night, su, mo].map((i) => k.fade(i, 1, 220)))
    k.put('mappin', 62, 56); k.put('mappin', 178, 62)
    const l = k.put('thread', 62, 56, { c: C.GOLD, w: 3, v: -50 }), d = k.put('ball', 62, 56, { w: 4 })
    k.watch(d)
    await k.during(1300, (t) => { l.x2 = 116 * t; l.y2 = 6 * t; l.v = -50 * t; d.x = 62 + 116 * t; d.y = 56 + 6 * t - Math.sin(Math.PI * t) * 25 * t })
    await k.hop(8); await k.hop(8); await k.wait(200); await k.to(night, { o: 0 }, 160); k.drop(night)
  },
  'language-change': async (k) => {
    await k.walk(52, 140)
    for (const t of k.pick([['Hello', 'नमस्ते', 'வணக்கம்'], ['Hello', 'Hola', 'Bonjour'], ['Hi', 'নমস্কার', 'Hallo']])) {
      const b = await k.pop('bubble', 184, 52, { w: 76, t, s: 1.2 }, 180)
      await k.look(184, 52); await k.wait(280)
      await k.to(k.a, { sy: 1.1 }, 110); await k.to(k.a, { sy: 1 }, 110)
      const m = await k.pop('bubble', 124, 92, { w: 64, t, c: C.GOLD }, 180)
      await k.wait(420); await k.gone(b, m)
    }
  },
  'handing-over': async (k) => {
    const d = k.put('door', 198, G, { s: 1.25, z: -2 })
    await k.all(k.fade(d, 1, 180), k.walk(50, 140))
    const ph = await k.pop('phone', 36, 4, { on: k.a }, 160)
    await k.walk(138, 90)
    for (let i = 0; i < 2; i++) { await k.to(k.a, { x: 144, r: 6 }, 80); await k.to(k.a, { x: 138, r: 0 }, 110) }
    await k.to(d, { v: 1 }, 260)
    const man = k.draw(202, G - 30, () => dot(0, -14, 9, C.PAPER, C.INK) + p('M-13 28V8Q-13 -2 0 -2T13 8V28z', C.GOLD), { z: -1 })
    await k.fade(man, 1, 160)
    ph.on = undefined; ph.x = 174; ph.y = G - 18
    await k.to(ph, { x: 198, y: G - 20 }, 260)
    await k.walk(92, 90); await k.look(200, 90); await k.nod(1)
  },
  voicemail: async (k) => {
    const d = k.put('door', 196, G, { s: 1.2 })
    await k.all(k.fade(d, 1, 160), k.walk(50, 140))
    const c = await k.pop('letter', 36, 10, { on: k.a, s: 0.8 }, 140)
    await k.walk(130, 80)
    c.on = undefined; c.x = 166; c.y = G - 12
    await k.to(c, { sy: 0.25, y: G - 3 }, 180); await k.to(c, { x: 192, o: 0 }, 300); await k.wait(200)
    await k.to(k.a, { sy: 0.9 }, 120)
    for (let i = 0; i < 5; i++) { await k.to(k.a, { x: k.a.x - 15, y: G - 5, lx: -0.7 }, 130, 'out'); await k.to(k.a, { y: G }, 110, 'in') }
    await k.to(k.a, { sy: 1 }, 100)
  },
  'tin-cans': async (k) => {
    await k.walk(36, 140)
    const b = k.twin(204, 0)
    await k.to(b, { s: 1 }, 220, 'back')
    await k.pop('can', 74, 100, { r: -8 }, 120); await k.pop('can', 166, 100, { r: 8 }, 120)
    const s = k.draw(120, 100, (i, t) => { let d = 'M-37 0'; for (let x = -37; x <= 37; x += 3) d += `L${x} ${(Math.sin(x * 0.35 + t * 24) * i.v).toFixed(1)}`; return p(d, 'none', C.GOLD, 2.4) })
    for (const [who, other] of [[k.a, b], [b, k.a], [k.a, b]] as const) {
      await k.gaze(who === b ? -1 : 1, 0.1, 80, who)
      await k.during(700, (t) => { who.sy = 1 + Math.abs(Math.sin(t * 14)) * 0.08; s.v = 6 * Math.sin(Math.PI * t) })
      who.sy = 1
      await k.to(other, { wide: 1.15 }, 90); await k.nod(1, other); other.wide = 1
    }
    k.face('happy'); k.face('happy', b); await k.wait(400)
  },
  lighthouse: async (k) => {
    await sky(k); stars(k, 16, 60)
    const sea = k.put('water', 120, 112, { c: '#124f57', z: -8 })
    const rock = k.draw(60, 114, () => p('M-34 8Q-20 -14 0 -12T34 8z', '#0d3a41', 'none') + p('M-12 -10L-8 -58H8L12 -10z', '#d5e6e3', '#05262b') + p('M-11 -26H11M-10 -42H10', 'none', '#2f7d84', 6), { z: -6 })
    const beam = k.draw(60, 36, (i) => at(0, 0, `<path d="M0 0L190 -26V30z" fill="${C.GOLD}" opacity=".42"/>`, i.v), { z: -7, v: -30 })
    const ship = k.put('boat', 206, 104, { s: 0.75, z: -5, o: 0.14 })
    await k.all(k.fade(sea, 1, 260), k.fade(rock, 1, 260), k.fade(beam, 1, 260), k.to(k.a, { x: 60, y: 58, s: 0.62 }, 420))
    for (const a of [-50, 44]) await k.all(k.gaze(1, a / 60, 600), k.to(beam, { v: a }, 900))
    await k.to(beam, { v: 25 }, 420); await k.to(ship, { o: 1 }, 300); k.watch(ship); await k.to(k.a, { wide: 1.15 }, 100)
    await k.all(k.to(ship, { x: 140 }, 1500), k.to(beam, { v: 42 }, 1500)); await k.nod(1); await k.wait(300)
  },
}
