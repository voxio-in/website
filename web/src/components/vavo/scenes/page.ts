// A page loading. Short, and each can be stopped at any moment, because the page comes first.

import { G, type Script } from '../engine'

export const PAGE: Record<string, Script> = {
  fetch: async (k) => {
    await k.gaze(1, -0.2)
    await k.reach(262, 70, 380)
    const card = k.put('card', 262, 86, { w: 40, h: 28, v: 3 })
    await k.all(k.reach(178, 66, 520), k.to(card, { x: 178, y: 84 }, 520, 'out'))
    await k.back()
    await k.nod(1)
    await k.arc(card, 120, 84, 18, 320)
    await k.all(k.to(card, { s: 0 }, 160), k.squash(0.86))
  },
  elevator: async (k) => {
    const doors = k.draw(120, G - 34, (i) => `<rect x="-42" y="-36" width="84" height="70" rx="4" fill="var(--vs-soft)" stroke="var(--vs-ink)" stroke-width="2.4"/><path d="M0 -36v70" stroke="var(--vs-ink)" stroke-width="2"/>${[0, 1, 2, 3, 4].map((f) => `<circle cx="${-24 + f * 12}" cy="-46" r="3.6" fill="${Math.round(i.v) === f ? '#ffc814' : 'var(--vs-soft)'}" stroke="var(--vs-ink)" stroke-width="1.4"/>`).join('')}`, { z: -2 })
    await k.fade(doors, 1, 200)
    k.watch({ x: 120, y: 20 })
    await k.to(k.a, { sy: 0.92 }, 120)
    await k.to(doors, { v: 4 }, 1100, 'line')
    await k.to(k.a, { sy: 1.06 }, 100)
    await k.to(k.a, { sy: 1 }, 160)
    k.watch(null)
    await k.gaze(0, 0)
    await k.blink()
  },
  'blocks-in': async (k) => {
    const at = [[58, G - 14], [182, G - 14], [58, G - 46], [182, G - 46]]
    const cards = []
    for (const [x, y] of at) {
      const c = k.put('card', x!, -20, { w: 46, h: 28, v: 2 })
      cards.push(c)
      k.watch(c)
      void k.to(k.a, { r: x! < 120 ? 8 : -8 }, 160).catch(() => {})
      await k.to(c, { y: y! }, 260, 'in')
      await k.to(c, { sy: 0.8 }, 50); await k.to(c, { sy: 1 }, 110)
    }
    await k.to(k.a, { r: 0 }, 120)
    k.watch(null)
    await k.nod(1)
  },
  'rolling-in': async (k) => { await k.roll(268, 520); k.a.x = -30; await k.roll(134, 700); await k.to(k.a, { r: 10 }, 110); await k.to(k.a, { r: 0, x: 120 }, 240, 'back'); await k.blink() },
  'page-turner': async (k) => {
    const pile = k.put('stack', 60, G - 4, { v: 6 })
    k.watch({ x: 150, y: 84 })
    for (let i = 0; i < k.int(4, 6); i++) {
      const p = k.put('page', 64, G - 40, { v: 5, z: 1 })
      await k.arc(p, 182, G - 20, 60, 300, 180)
      void k.to(k.a, { r: 4, blink: 0.5 }, 60).then(() => k.to(k.a, { r: 0, blink: 0 }, 90)).catch(() => {})
      p.r = 0
      p.z = -1
    }
    await k.gone()
    void pile
  },
  'pull-the-cord': async (k) => {
    const lamp = k.draw(120, 8, (i) => `<path d="M0 -10V14" stroke="var(--vs-ink)" stroke-width="2.4"/>${i.v > 0.5 ? `<path d="M-22 30L-74 132H74L22 30z" fill="#ffc814" opacity=".3"/>` : ''}<path d="M-12 14h24l10 16h-44z" fill="${i.v > 0.5 ? '#ffc814' : 'var(--vs-teal)'}" stroke="var(--vs-ink)" stroke-width="2.2"/>`, { z: -1 })
    const cord = k.put('line', 168, 20, { x2: 0, y2: 36, v: 1, w: 2.4 })
    const end = k.put('ball', 168, 58, { w: 4 })
    await k.all(k.fade(lamp, 1, 220), k.fade(cord, 1, 220), k.fade(end, 1, 220))
    await k.reach(168, 58)
    await k.all(k.to(cord, { y2: 52 }, 160), k.to(end, { y: 74 }, 160), k.reach(168, 74, 160))
    lamp.v = 1
    await k.all(k.to(cord, { y2: 36 }, 200, 'back'), k.to(end, { y: 58 }, 200, 'back'), k.to(k.a, { wide: 1.15 }, 100))
    await k.back()
    await k.wait(500)
  },
  'shutter-up': async (k) => {
    const shop = k.draw(120, G, (i) => `<rect x="-52" y="-92" width="104" height="92" fill="var(--vs-paper)" stroke="var(--vs-ink)" stroke-width="2.6"/><rect x="-52" y="-92" width="104" height="${92 - i.v}" fill="var(--vs-teal)" stroke="var(--vs-ink)" stroke-width="2.4"/>${Array.from({ length: Math.floor((92 - i.v) / 10) }, (_, j) => `<path d="M-50 ${-84 + j * 10}h100" stroke="var(--vs-ink)" stroke-width="1.2" opacity=".5"/>`).join('')}`, { z: -1, v: 44 })
    await k.fade(shop, 1, 240)
    await k.gaze(0, -1)
    for (const up of [56, 70, 88]) { await k.to(k.a, { sy: 0.84, sx: 1.1 }, 130); await k.all(k.to(k.a, { sy: 1.12, sx: 0.94 }, 160, 'out'), k.to(shop, { v: up }, 200, 'out')) }
    await k.to(k.a, { sy: 1, sx: 1 }, 160)
    k.face('happy'); await k.wait(400)
  },
  'stack-of-plates': async (k) => {
    for (let i = 0; i < 4; i++) {
      const left = i % 2 === 0
      const c = k.put('card', left ? -30 : 270, G - 6, { w: 70, h: 12, t: ' ', z: -1 })
      await k.to(k.a, { y: k.a.y - 13, sy: 1.06 }, 120, 'out')
      c.y = G - 6 - 0
      for (const o of k.items) if (o !== c) o.y -= 12
      await k.to(c, { x: 120 }, 200, 'out')
      await k.to(k.a, { sy: 0.92, y: k.a.y + 1 }, 70); await k.to(k.a, { sy: 1 }, 90)
    }
    await k.gaze(0, 1); await k.wait(250)
    await k.all(k.to(k.a, { y: G }, 300, 'in'), ...k.items.map((c, i) => k.to(c, { x: i % 2 ? 280 : -40 }, 280, 'in')))
    await k.squash(0.75)
  },
  'wipe-the-glass': async (k) => {
    const glass = k.draw(120, 72, (i) => `<rect x="-84" y="-58" width="168" height="112" rx="8" fill="var(--vs-soft)" opacity="${0.85 * (1 - i.v)}"/><rect x="-84" y="-58" width="168" height="112" rx="8" fill="none" stroke="var(--vs-ink)" stroke-width="3"/>`, { z: 1 })
    const rag = k.put('card', 60, 40, { w: 30, h: 20, t: ' ', c: '#ffc814', z: 2 })
    await k.all(k.fade(glass, 1, 200), k.fade(rag, 1, 200))
    k.watch(rag)
    for (const [x, y] of [[180, 40], [60, 64], [180, 88], [120, 70]]) { glass.v += 0.25; await k.to(rag, { x: x!, y: y!, r: k.rnd(-20, 20) }, 260) }
    await k.to(rag, { s: 0 }, 140)
    k.face('happy'); await k.wait(450)
  },
  'reel-in': async (k) => {
    const wheel = k.put('wheel', 62, 74, { w: 18 })
    await k.fade(wheel, 1, 180)
    const rows = [0, 1, 2, 3].map((i) => k.put('card', 270 + i * 54, 70, { w: 44, h: 24, v: 2 }))
    const rope = k.put('line', 62, 92, { x2: 210, y2: 0, v: 1, w: 2 })
    k.watch(wheel)
    await k.during(1200, (t, dt) => { wheel.v -= dt * 1.4; rows.forEach((r, i) => { r.x = 270 + i * 54 - t * 250; if (r.x < 100) { r.s = Math.max(0, r.s - dt * 5) } }); k.a.r = Math.sin(t * 24) * 3 })
    k.drop(rope)
    k.a.r = 0
    await k.nod(1)
  },
  'domino-rows': async (k) => {
    await k.walk(40)
    const rows = [0, 1, 2, 3, 4].map((i) => k.put('rod', 92 + i * 30, G - 3, { w: 34, h: 6, c: i % 2 ? '#ffc814' : 'var(--vs-teal)' }))
    await k.all(...rows.map((r) => k.fade(r, 1, 160)))
    await k.gaze(1, 0.4)
    await k.to(k.a, { x: 48, r: 10 }, 120); await k.to(k.a, { x: 40, r: 0 }, 160)
    await k.all(...rows.map((r, i) => k.wait(i * 110 + 1).then(() => k.to(r, { r: -90, y: G - 18 }, 260, 'back'))))
    k.face('happy'); await k.hop(12); await k.wait(250)
  },
  'skipping-rope': async (k) => {
    const rope = k.put('rope', 120, 84, { w: 66, v: 0 })
    const ends = [k.put('ball', 54, 84, { w: 5 }), k.put('ball', 186, 84, { w: 5 })]
    await k.all(k.fade(rope, 1, 160), ...ends.map((e) => k.fade(e, 1, 160)))
    let w = 0
    const jumps = k.int(3, 5)
    await k.loop((dt) => {
      w += dt * 6.2
      rope.v = Math.sin(w) * 92
      rope.z = Math.cos(w) > 0 ? 1 : -1
      const near = Math.max(0, Math.sin(w))
      k.a.y = G - Math.max(0, near - 0.45) * 42
      k.a.sy = 1 + (near > 0.45 ? 0.06 : -0.06 * (1 - near))
      return w < 6.283 * jumps
    })
    await k.to(k.a, { y: G, sy: 1 }, 120)
    k.face('happy'); await k.wait(300)
  },
  trampoline: async (k) => {
    const bed = k.draw(120, G, (i) => `<path d="M-62 -12Q0 ${-12 + i.v} 62 -12" fill="none" stroke="#ffc814" stroke-width="5" stroke-linecap="round"/><path d="M-62 -12V4M62 -12V4" stroke="var(--vs-ink)" stroke-width="4" stroke-linecap="round"/>`)
    await k.all(k.fade(bed, 1, 160), k.to(k.a, { y: G - 12 }, 200, 'out'))
    for (const h of [18, 34, 52]) {
      await k.all(k.to(bed, { v: h * 0.4 }, 110), k.to(k.a, { y: G - 12 + h * 0.2, sy: 0.88 }, 110))
      void k.to(bed, { v: 0 }, 160, 'back').catch(() => {})
      await k.to(k.a, { y: G - 12 - h, sy: 1.06 }, 220, 'out')
      await k.to(k.a, { y: G - 12, sy: 1 }, 200, 'in')
    }
    await k.to(bed, { v: 0 }, 120)
    await k.to(k.a, { y: G }, 140)
  },
  'revolving-door': async (k) => {
    const door = k.draw(150, G, (i) => `<rect x="-34" y="-78" width="68" height="78" rx="4" fill="var(--vs-soft)" stroke="var(--vs-ink)" stroke-width="2.6"/><path d="M${Math.cos(i.v) * 30} -74V-4M${-Math.cos(i.v) * 30} -74V-4M${Math.sin(i.v) * 30} -74V-4M${-Math.sin(i.v) * 30} -74V-4" stroke="var(--vs-teal)" stroke-width="3"/>`, { z: 1 })
    await k.all(k.walk(60), k.fade(door, 1, 200))
    for (let i = 0; i < k.int(1, 2); i++) {
      await k.all(k.walk(150, 130), k.to(door, { v: door.v + 1.5 }, 600))
      await k.to(door, { v: door.v + 3 }, 420, 'line')
      await k.all(k.walk(60, 130), k.to(door, { v: door.v + 1.5 }, 600))
      await k.gaze(0, 0); await k.to(k.a, { r: 12, squint: 0.5 }, 180); await k.wait(280); await k.to(k.a, { r: 0, squint: 0 }, 140)
    }
    await k.all(k.walk(150, 140), k.to(door, { v: door.v + 2 }, 600))
    await k.walk(212, 130)
    k.face('happy'); await k.wait(260)
  },
  'coat-stand': async (k) => {
    const stand = k.draw(186, G, () => `<path d="M0 0V-92M-14 0H14M-22 -84L0 -74L22 -84M-18 -62L0 -54L18 -62" fill="none" stroke="var(--vs-ink)" stroke-width="3.4" stroke-linecap="round"/>`, { z: -1 })
    await k.all(k.walk(96), k.fade(stand, 1, 160))
    for (const [x, y, falls] of [[164, 64, 0], [208, 64, 0], [170, 88, 1]] as const) {
      const c = await k.pop('card', 120, 70, { w: 30, h: 22, v: 2 }, 130)
      k.watch(c)
      await k.arc(c, x, y, 24, 300)
      if (falls) { await k.wait(160); await k.to(c, { r: 20 }, 120); await k.to(c, { y: G - 8, r: 74 }, 260, 'in'); await k.to(k.a, { wide: 1.15 }, 90); await k.wait(320) }
    }
  },
  conveyor: async (k) => {
    const belt = k.draw(120, G - 6, (i) => `<rect x="-130" y="0" width="260" height="10" rx="5" fill="var(--vs-teal)" stroke="var(--vs-ink)" stroke-width="2.2"/>${Array.from({ length: 12 }, (_, j) => `<path d="M${-130 + ((j * 24 + i.v) % 280)} 2v6" stroke="var(--vs-ink)" stroke-width="2"/>`).join('')}`, { z: -1 })
    await k.all(k.fade(belt, 1, 160), k.to(k.a, { y: G - 6 }, 160))
    const cards = [0, 1, 2, 3].map((i) => k.put('card', -30 - i * 70, 46, { w: 40, h: 28, v: 3 }))
    await k.during(2100, (t) => { belt.v = t * 120; cards.forEach((c, i) => { c.x = -30 - i * 70 + t * 330 }); const near = cards.reduce((b, c) => (Math.abs(c.x - 130) < Math.abs(b.x - 130) ? c : b)); k.a.lx += ((near.x - 120) / 80 - k.a.lx) * 0.2; k.a.ly = -0.8; k.a.y = G - 6 + Math.sin(t * 60) })
  },
  'umbrella-of-cards': async (k) => {
    const roof = k.put('card', 120, 62, { w: 78, h: 12, t: ' ', c: '#ffc814' })
    roof.s = 0
    await k.to(roof, { s: 1 }, 200, 'back')
    k.watch({ x: 120, y: 30 })
    let next = 0
    const rain: { t: string }[] = []
    await k.loop((() => { let t = 0; return (dt: number) => {
      t += dt; next -= dt
      if (next < 0 && t < 1.9) { next = 0.07; rain.push(k.put('text', k.rnd(20, 220), -6, { t: String(k.int(0, 9)), h: 13, c: 'var(--vs-teal)' })) }
      for (const d of rain as ReturnType<typeof k.put>[]) { d.y += 190 * dt; if (Math.abs(d.x - 120) < 40 && d.y > 54 && d.y < 64) { d.y = 53; d.x += d.x > 120 ? 190 * dt : -190 * dt } if (d.y > G) d.o = Math.max(0, d.o - dt * 5) }
      return t < 2.5
    } })())
  },
  'wrong-drawer': async (k) => {
    const chest = k.draw(176, G, (i) => `<rect x="-34" y="-88" width="68" height="88" rx="4" fill="var(--vs-teal)" stroke="var(--vs-ink)" stroke-width="2.6"/>${[0, 1, 2].map((j) => `<rect x="${-28 - (j === 1 ? i.v * 5 : 0)}" y="${-82 + j * 28 + (j === 1 ? i.v * 6 : 0)}" width="${56 + (j === 1 ? i.v * 10 : 0)}" height="22" rx="2" fill="var(--vs-paper)" stroke="var(--vs-ink)" stroke-width="2"/><circle cy="${-71 + j * 28 + (j === 1 ? i.v * 6 : 0)}" r="2.6" fill="#ffc814" stroke="var(--vs-ink)" stroke-width="1.2"/>`).join('')}`, { z: -1 })
    await k.all(k.walk(84), k.fade(chest, 1, 200))
    await k.reach(160, 84)
    await k.to(chest, { v: 1 }, 220, 'back')
    const me = k.put('face', 176, 74, { w: 0.55 })
    me.s = 0
    await k.to(me, { s: 1 }, 220, 'back')
    await k.back()
    await k.to(k.a, { wide: 1.2, r: -6 }, 120); await k.wait(600)
    await k.to(me, { s: 0 }, 150)
    await k.to(chest, { v: 0 }, 140)
    await k.gaze(0, 0); await k.blink(2)
  },
  'two-lifts': async (k) => {
    const lift = (x: number) => k.draw(x, G, (i) => `<rect x="-34" y="-74" width="68" height="74" fill="#05262b" stroke="var(--vs-ink)" stroke-width="2.6"/><rect x="-34" y="-74" width="${34 * (1 - i.v * 0.85)}" height="74" fill="var(--vs-soft)" stroke="var(--vs-ink)" stroke-width="2"/><rect x="${34 * i.v * 0.85}" y="-74" width="${34 * (1 - i.v * 0.85)}" height="74" fill="var(--vs-soft)" stroke="var(--vs-ink)" stroke-width="2"/><circle cy="-84" r="4" fill="${i.v > 0.3 ? '#ffc814' : 'var(--vs-soft)'}" stroke="var(--vs-ink)" stroke-width="1.6"/>`, { z: -1 })
    const l = lift(62), r = lift(178)
    await k.all(k.fade(l, 1, 180), k.fade(r, 1, 180))
    await k.to(l, { v: 1 }, 240)
    await k.walk(62, 130)
    l.z = 1
    const other = k.twin(178)
    other.o = 0
    await k.to(l, { v: 0 }, 220)
    k.a.o = 0; other.o = 1
    await k.wait(160)
    await k.to(r, { v: 1 }, 240)
    await k.gaze(-1, 0, 150, other); await k.wait(200)
    k.a.o = 1
    await k.to(l, { v: 1 }, 220)
    await k.gaze(1, 0); await k.wait(500)
    await k.all(k.to(k.a, { wide: 1.15 }, 100), k.to(other, { wide: 1.15 }, 100))
    await k.wait(350)
  },
  magnet: async (k) => {
    const m = await k.pop('magnet', -40, -2, { on: k.a, s: 0.8, r: -90 })
    const cards = [[20, 30], [10, 70], [24, 104]].map(([x, y]) => k.put('card', x! - 40, y!, { w: 28, h: 20, v: 2 }))
    await k.all(...cards.map((c, i) => k.wait(i * 160 + 1).then(() => k.to(c, { x: 66 + i * 5, y: 92 + i * 9, r: k.rnd(-20, 20) }, 320, 'in'))))
    for (const x of [1, 0.3, 1]) { await k.gaze(x, 0.3); await k.wait(260) }
    await k.to(k.a, { r: 10, squint: 0.4 }, 160); await k.wait(400)
    void m
  },
  escalator: async (k) => {
    const steps = k.draw(120, G, (i) => Array.from({ length: 9 }, (_, j) => { const q = ((j * 26 - i.v) % 234 + 234) % 234; return `<path d="M${-110 + q} ${-q * 0.34}h26v${q * 0.34 + 10}h-26z" fill="var(--vs-soft)" stroke="var(--vs-ink)" stroke-width="2"/>` }).join(''), { z: -1 })
    await k.all(k.fade(steps, 1, 180), k.to(k.a, { y: G - 40 }, 220))
    await k.gaze(1, -0.5)
    let t = 0
    await k.loop((dt) => { t += dt; steps.v -= dt * 70; k.a.y = G - 40 - Math.abs(Math.sin(t * 9)) * 6; k.a.r = Math.sin(t * 9) * 5; k.a.x = 120 + Math.sin(t * 1.7) * 8; return t < 2.1 })
    k.a.r = 0
    await k.gaze(0, 0.3); await k.wait(200)
  },
  'paint-roller': async (k) => {
    await k.walk(34, 140)
    const paint = k.draw(34, 70, (i) => `<rect x="0" y="-44" width="${i.v}" height="88" rx="4" fill="var(--vs-teal)" opacity=".75"/>`, { z: -1 })
    const roller = await k.pop('roller', 62, 60, { r: 90 }, 150)
    k.watch(roller)
    await k.during(1500, (t) => { paint.v = t * 168; k.a.x = 34 + t * 130; roller.x = 62 + t * 130; roller.y = 66 + Math.sin(t * 26) * 34 })
    await k.gone(roller)
    k.face('happy'); await k.wait(350)
  },
}
