// Long simulations: after minutes with no input. Each run takes new turns; any key ends it
// (the host stops the kit and draws the first frame), and left alone each one still ends at home.

import { known } from '#/lib/vavo/known'
import { G, H, HOME, W, type Item, type Kit, type Script } from '../engine'
import { each, glad, sky, stars } from '../moves'
import { box, C, dot, p } from '../props'

/** Runs `turn` again and again until about `lo`–`hi` seconds have passed. */
const minutes = async (k: Kit, lo: number, hi: number, turn: (n: number) => Promise<unknown>) => {
  const end = k.time + k.rnd(lo, hi)
  for (let n = 0; k.time < end; n++) await turn(n)
}

export const IDLE: Record<string, Script> = {
  'the-night-office': async (k) => {
    await sky(k)
    const plant = k.put('plant', 40, G, { v: 0.5 }), lamp = k.put('lamp', 200, G, { v: 1 }), desk = k.put('table', 150, G, { w: 50, z: -1 })
    await k.all(k.fade(plant, 1, 300), k.fade(lamp, 1, 300), k.fade(desk, 1, 300))
    const jobs = [
      async () => { const br = await k.pop('broom', 30, -2, { on: k.a, s: 0.7 }); for (const x of [k.rnd(40, 200), k.rnd(40, 200)]) await k.walk(x, 60); await k.gone(br) },
      async () => { await k.walk(70, 70); const c = await k.pop('can2', 56, 86); await k.to(c, { r: 30 }, 300); await k.to(plant, { v: Math.min(1, plant.v + 0.05) }, 900); await k.gone(c) },
      async () => { await k.walk(140, 70); for (const n of k.names.slice(0, 4)) { const t = k.put('text', 150, 90, { t: n, h: 9 }); await k.wait(1100); k.drop(t) } },
      async () => { k.face('sleep'); const z = k.put('zed', 140, 80); await k.to(z, { y: 30, o: 0 }, 3000); k.drop(z); await k.wait(k.rnd(2000, 8000)); k.face('eyes'); await k.blink(2) },
    ]
    await minutes(k, 180, 480, () => k.pick(jobs)())
  },
  island: async (k) => {
    const sea = k.draw(150, 122, () => { let d = 'M-90 0'; for (let x = -90; x <= 90; x += 6) d += `L${x} ${(Math.sin(x * 0.05 + k.time * 1.6) * 2 + Math.sin(k.time * 0.2) * 3).toFixed(1)}`; return p(d + 'V30H-90z', 'rgba(47,125,132,.45)', C.TEAL, 2) }, { z: 2 })
    const isle = k.put('hill', 30, G + 4, { h: 20, w: 90, c: '#e8d9a8', z: -1 }); await k.all(k.fade(sea, 1, 300), k.fade(isle, 1, 300)); await k.walk(50, 100)
    let logs = 0
    const raft = k.put('raft', 120, 120, { v: 0, z: 1 })
    await minutes(k, 240, 600, async () => {
      const storm = k.chance(0.15)
      if (storm) { const cl = await k.pop('cloud', 160, 20, { c: C.INK }); for (let i = 0; i < 12; i++) { const d = k.put('drop', k.rnd(110, 210), 30); void k.to(d, { y: 110, o: 0 }, 600).then(() => k.drop(d)).catch(() => {}); await k.wait(150) } logs = Math.max(0, logs - 1); raft.v = logs / 6; await k.gone(cl); await k.shake(1) }
      const log = k.put('rod', k.rnd(20, 70), G - 4, { w: 18, h: 4, c: '#8a5a2c' }); await k.walk(log.x, 70); log.on = k.a; log.x = 0; log.y = -24
      await k.walk(80, 70); k.drop(log); logs++; raft.v = Math.min(1, logs / 6); await k.walk(50, 70)
      if (logs >= 6) { await k.to(k.a, { x: 120, y: 112 }, 500); await k.during(6000, (t) => { raft.x = 120 + Math.sin(t * 3) * 60; k.a.x = raft.x; k.a.y = 112 + Math.sin(k.time * 1.6) * 2 }); await k.to(k.a, { x: 50, y: G }, 600); logs = 0; raft.v = 0; raft.x = 120 }
      await k.wait(k.rnd(600, 3000))
    })
  },
  'card-house': async (k) => {
    await k.walk(40, 120)
    await minutes(k, 120, 360, async () => {
      const cards: Item[] = []
      const fall = k.int(3, 9)
      for (let i = 0; i < 10; i++) {
        const lvl = Math.floor(i / 2), side = i % 2 ? 1 : -1
        const c = k.put('card', 140 + side * 6, G - 16 - lvl * 26, { w: 4, h: 28, t: ' ', r: side * -14 }); cards.push(c)
        await k.fade(c, 1, 200); await k.during(600, () => { c.r = side * -14 + Math.sin(k.time * 20) * (i / 10) * 3 })
        if (i === fall) { await k.wait(300); await k.all(...cards.map((cc) => k.to(cc, { y: G - 2, r: k.rnd(-90, 90), x: cc.x + k.rnd(-40, 40) }, 500, 'in'))); await k.to(k.a, { wide: 1.2 }, 120); await k.wait(800); break }
        await k.wait(k.rnd(300, 900))
      }
      await k.gone(...cards); await k.to(k.a, { wide: 1 }, 200); await k.wait(k.rnd(1000, 4000))
    })
  },
  'bouncing-eye': async (k) => {
    const e = await k.reach(120, 60, 300)
    let vx = k.rnd(40, 70) * (k.chance(0.5) ? 1 : -1), vy = k.rnd(30, 50) * (k.chance(0.5) ? 1 : -1)
    k.watch(e)
    const end = k.time + k.rnd(120, 540)
    await k.loop((dt) => {
      e.x += vx * dt; e.y += vy * dt
      let hx = false, hy = false
      if (e.x < 8 || e.x > W - 8) { vx = -vx; e.x = Math.max(8, Math.min(W - 8, e.x)); hx = true }
      if (e.y < 8 || e.y > G - 30) { vy = -vy; e.y = Math.max(8, Math.min(G - 30, e.y)); hy = true }
      if (hx && hy) { k.a.wide = 1.35; k.a.y = G - 10 } else { k.a.wide += (1 - k.a.wide) * 0.05; k.a.y += (G - k.a.y) * 0.1 }
      return k.time < end
    })
    await k.back()
  },
  'ant-road': async (k) => {
    const nest = k.put('hill', 220, G, { h: 14, c: '#b9895b' }); const pile = k.put('card', 30, G - 8, { w: 22, h: 14, t: 'Aa' })
    await k.all(k.fade(nest, 1, 200), k.fade(pile, 1, 200)); await k.walk(120, 100); await k.to(k.a, { y: 70, s: 0.6 }, 300)
    let rock = { x: k.rnd(70, 170), on: false }
    const pebble = k.put('ball', rock.x, G - 5, { w: 5, c: C.SOFT, o: 0 })
    const ants = Array.from({ length: 9 }, (_, i) => k.put('eye', 30 + i * 22, G - 3, { s: 0.3, r: 90 }))
    await minutes(k, 180, 480, async () => {
      if (k.chance(0.3)) { rock = { x: k.rnd(60, 180), on: !rock.on }; pebble.x = rock.x; await k.to(pebble, { o: rock.on ? 1 : 0 }, 300) }
      await k.during(k.rnd(4000, 9000), (_, dt) => { ants.forEach((a, i) => { const dir = i % 2 ? 1 : -1; a.x += dir * dt * 30; if (a.x > 220) a.x = 30; if (a.x < 30) a.x = 220; a.r = dir > 0 ? 90 : -90; const d = Math.abs(a.x - rock.x); a.y = G - 3 - (rock.on && d < 14 ? (14 - d) : 0) }) })
    })
    await k.gone(...ants, pebble); await k.to(k.a, { y: G, s: 1 }, 300)
  },
  pinball: async (k) => {
    const table = k.draw(120, 70, () => box(-70, -66, 140, 132, 14, 'none', C.INK, 2.4), { z: -2 }); await k.fade(table, 1, 300)
    await k.to(k.a, { y: 140, s: 0.8 }, 300)
    let best = 0
    const sc = k.put('text', 200, 16, { t: '0', h: 10 })
    await minutes(k, 120, 300, async () => {
      const b = k.put('ball', k.rnd(70, 170), 10, { w: 4 }); let vx = k.rnd(-60, 60), vy = 0, score = 0
      k.watch(b)
      await k.loop((dt) => {
        vy += 220 * dt; b.x += vx * dt; b.y += vy * dt
        if (b.x < 54 || b.x > 186) vx = -vx
        if (b.y < 8) vy = Math.abs(vy)
        if (b.y > 100 && b.y < 110 && Math.abs(b.x - 120) < 30 && k.chance(0.85)) { vy = -k.rnd(170, 220); vx += k.rnd(-60, 60); score++; k.a.lx = b.x < 120 ? -1 : 1; sc.t = String(score) }
        return b.y < 140
      })
      k.drop(b); if (score > best) { best = score; await glad(k) } else await k.blink(); await k.wait(k.rnd(800, 2000))
    })
    await k.gone(table, sc); await k.to(k.a, { y: G, s: 1 }, 300)
  },
  'fish-tank': async (k) => {
    const fish = Array.from({ length: 7 }, () => k.put('wave', k.rnd(20, 220), k.rnd(20, 100), { w: 22, h: 6, v: 0.7, c: k.chance(0.3) ? C.GOLD : C.TEAL }))
    const vel = fish.map(() => ({ x: k.rnd(-20, 20), y: k.rnd(-8, 8) }))
    await k.all(...fish.map((f) => k.fade(f, 1, 300)))
    let gaze = { x: 120, y: 60 }
    await minutes(k, 180, 600, async () => {
      gaze = { x: k.rnd(30, 210), y: k.rnd(20, 100) }; await k.look(gaze.x, gaze.y, 600)
      await k.during(k.rnd(3000, 9000), (_, dt) => { fish.forEach((f, i) => { const v = vel[i]!; v.x += ((gaze.x - f.x) * 0.3 + k.rnd(-30, 30)) * dt; v.y += ((gaze.y - f.y) * 0.3 + k.rnd(-20, 20)) * dt; v.x *= 0.98; v.y *= 0.98; f.x += v.x * dt; f.y += v.y * dt; f.sx = v.x < 0 ? -1 : 1 }) })
    })
    await k.gone(...fish)
  },
  'lift-operator': async (k) => {
    const shaft = k.draw(60, 70, () => [0, 1, 2, 3, 4].map((i) => p(`M-30 ${50 - i * 22}H30`, 'none', C.SOFT, 2)).join(''), { z: -2 }); await k.fade(shaft, 1, 200)
    const floorY = (n: number) => 120 - n * 22
    await k.to(k.a, { x: 60, s: 0.6, y: floorY(0) }, 300)
    let at = 0
    await minutes(k, 180, 420, async () => {
      const calls = Array.from({ length: k.int(1, 4) }, () => k.int(0, 4)).filter((n, i, a) => a.indexOf(n) === i)
      const pins = calls.map((n) => k.put('face', 120, floorY(n) - 8, { w: 0.34 }))
      await k.all(...pins.map((pp) => k.fade(pp, 1, 200)))
      const order = [...calls].sort((a, b) => Math.abs(a - at) - Math.abs(b - at))
      for (const n of order) { await k.to(k.a, { y: floorY(n) }, 500 + Math.abs(n - at) * 300); at = n; const i = calls.indexOf(n); await k.gone(pins[i]!) }
      await k.wait(k.rnd(1000, 5000))
    })
    await k.gone(shaft); await k.to(k.a, { x: HOME, y: G, s: 1 }, 500)
  },
  'bakery-queue': async (k) => {
    const counter = k.put('table', 170, G, { w: 70, z: -1 }); await k.all(k.fade(counter, 1, 200), k.walk(190, 100))
    const learnt = new Map<string, number>()
    await minutes(k, 240, 480, async () => {
      const kinds = ['eyes', 'happy', 'sleep'] as const
      const queue = Array.from({ length: k.int(2, 4) }, (_, i) => k.put('face', 20 + i * 26, G - 14, { w: 0.34, t: k.pick([...kinds]) }))
      await k.all(...queue.map((q) => k.fade(q, 1, 200)))
      const order = [...queue].sort((a, b) => (learnt.get(b.t) ?? 0) - (learnt.get(a.t) ?? 0))
      for (const q of order) { await k.look(q.x, q.y, 200); const bread = await k.pop('ball', 160, 100, { w: 5, c: '#c58a3a' }, 120); await k.arc(bread, q.x, q.y - 10, 20, 300); k.drop(bread); learnt.set(q.t, (learnt.get(q.t) ?? 0) + (q.t === 'sleep' ? 2 : 1)); await k.to(q, { x: -30 }, 500) }
      queue.forEach((q) => k.drop(q)); await k.wait(k.rnd(1000, 4000))
    })
  },
  snowfall: async (k) => {
    const flakes = Array.from({ length: 40 }, () => k.put('flake', k.rnd(0, W), k.rnd(-H, 0), { w: 1.6 }))
    const cap = k.draw(0, 0, (i) => p(`M${k.a.x - 26} ${G - 44}q26 ${-i.v} 52 0`, C.PAPER, C.SOFT, 1.2), { z: 2, v: 0 })
    await minutes(k, 300, 600, async () => {
      await k.during(k.rnd(8000, 20000), (_, dt) => { flakes.forEach((f) => { f.y += dt * 18; f.x += Math.sin(k.time + f.y * 0.1) * 0.2; if (f.y > G) { f.y = -4; f.x = k.rnd(0, W) } }); cap.v = Math.min(10, cap.v + dt * 0.3) })
      if (cap.v > 6 || k.chance(0.3)) { await k.shake(3, 10); cap.v = 0 }
    })
    await k.gone(cap, ...flakes)
  },
  'signal-man': async (k) => {
    const rails = k.draw(0, 0, () => p('M0 70H240M120 0V128', 'none', C.INK, 2.4), { z: -3 }); await k.fade(rails, 1, 200)
    const lever = k.put('rod', 62, 108, { w: 4, h: 20, c: C.GOLD, r: -30 }); await k.walk(30, 100)
    await minutes(k, 180, 420, async () => {
      const a = k.put('carriage', -30, 70, { s: 0.8 }), b = k.put('carriage', 120, -30, { s: 0.8, r: 90 })
      const sa = k.rnd(40, 70), sb = k.rnd(30, 60)
      let held: 'a' | 'b' | null = null
      await k.loop((dt) => {
        const ta = (120 - a.x) / sa, tb = (70 - b.y) / sb
        if (!held && ta > 0 && tb > 0 && Math.abs(ta - tb) < 0.8) { held = ta < tb ? 'b' : 'a'; lever.r = held === 'a' ? 30 : -30; k.a.lx = held === 'a' ? -1 : 0 }
        if (held !== 'a' || a.x > 140 || b.y > 90) a.x += sa * dt
        if (held !== 'b' || b.y > 90 || a.x > 140) b.y += sb * dt
        return a.x < 270 || b.y < 170
      })
      k.drop(a, b); await k.wait(k.rnd(1000, 6000))
    })
    await k.gone(rails, lever)
  },
  gardener: async (k) => {
    await k.walk(60, 100)
    await minutes(k, 240, 540, async () => {
      const segs: { x: number; y: number; x2: number; y2: number }[] = []
      const tree = k.draw(0, 0, () => segs.map((s) => p(`M${s.x} ${s.y}L${s.x2} ${s.y2}`, 'none', '#2f6a4a', 2.4)).join(''), { z: -1 })
      const grow = async (x: number, y: number, a: number, len: number, d: number): Promise<void> => {
        if (d > 5 || len < 6) return
        const s = { x, y, x2: x, y2: y }; segs.push(s)
        await k.during(400, (t) => { s.x2 = x + Math.cos(a) * len * t; s.y2 = y + Math.sin(a) * len * t })
        const n = k.int(1, 3)
        for (let i = 0; i < n; i++) await grow(s.x2, s.y2, a + k.rnd(-0.7, 0.7), len * k.rnd(0.6, 0.8), d + 1)
      }
      await grow(160, G, -1.57, 30, 0); await glad(k); await k.wait(k.rnd(3000, 10000)); await k.gone(tree)
    })
  },
  'road-trip': async (k) => {
    const car = k.put('car', 120, G - 6, { s: 1.4, z: 1 }); await k.fade(car, 1, 200); await k.to(k.a, { y: G - 18, s: 0.6 }, 300)
    const land: Item[] = []
    const dark = k.put('sky', 120, 75, { c: C.NIGHT, o: 0, z: -20 })
    await minutes(k, 300, 720, async () => {
      const what = k.pick(['tree', 'pine', 'house', 'sign', 'hill', 'tower'] as const)
      land.push(k.put(what, 280, G, { s: k.rnd(0.8, 1.4), z: -2, t: what === 'sign' ? String(k.int(10, 99)) : '' }))
      if (k.chance(0.1)) await k.to(dark, { o: dark.o > 0.5 ? 0 : 0.9 }, 3000)
      const rain = k.chance(0.08)
      await k.during(k.rnd(2000, 5000), (_, dt) => { land.forEach((l) => { l.x -= dt * 60 }); car.y = G - 6 - Math.abs(Math.sin(k.time * 20)) * 1; k.a.y = car.y - 12; if (rain && k.chance(0.3)) { const d = k.put('drop', k.rnd(0, W), 0); void k.to(d, { y: G }, 400).then(() => k.drop(d)).catch(() => {}) } })
      for (const l of land.filter((l) => l.x < -40)) { k.drop(l); land.splice(land.indexOf(l), 1) }
      if (k.chance(0.1)) await k.wait(2000)
    })
    await k.gone(car, dark, ...land); await k.to(k.a, { y: G, s: 1 }, 300)
  },
  goalkeeper: async (k) => {
    const goal = k.draw(200, G, () => p('M-10 0V-80H30V0', 'none', C.INK, 3), { z: -1 }); await k.fade(goal, 1, 200); await k.walk(190, 100)
    const memory = [0, 0, 0]
    await minutes(k, 120, 300, async () => {
      const to = k.pick([0, 1, 2, 0, 2]); const ty = [G - 10, G - 40, G - 70][to]!
      const guess = memory.indexOf(Math.max(...memory)); const gy = [G, G - 30, G - 60][k.chance(0.6) ? guess : k.int(0, 2)]!
      const b = k.put('ball', 20, G - 6, { w: 5 }); k.watch(b)
      await k.all(k.arc(b, 196, ty, 20, 800), k.to(k.a, { y: gy }, 500))
      if (Math.abs(gy - (ty + 10)) < 20) { await k.arc(b, 120, G - 6, 30, 500); await k.squash(0.9) } else { await k.to(b, { x: 214 }, 200); await k.shake(1) }
      memory[to]!++; k.drop(b); await k.to(k.a, { y: G }, 300); await k.wait(k.rnd(1000, 3000))
    })
    await k.gone(goal)
  },
  sculptor: async (k) => {
    await k.walk(70, 100)
    await minutes(k, 180, 360, async () => {
      const block = k.put('box3', 170, G - 30, { w: 50, h: 60, c: C.SOFT }); await k.fade(block, 1, 300)
      const target = k.pick(['face', 'trophy', 'bird', 'tree'] as const)
      for (let i = 0; i < k.int(4, 8); i++) { await k.reach(150 + k.rnd(0, 40), G - 60 + k.rnd(0, 50), 200); const chip = k.put('ball', k.eye!.x, k.eye!.y, { w: 2, c: C.SOFT }); void k.arc(chip, chip.x + k.rnd(-30, 30), G, 10, 400).then(() => k.drop(chip)).catch(() => {}); block.w -= 2; block.h -= 3 }
      await k.back()
      const end = k.chance(0.5) ? target : k.pick(['face', 'trophy', 'bird', 'tree'] as const)
      if (end !== target) { await k.to(k.a, { r: 10 }, 200); await k.wait(500); await k.to(k.a, { r: 0 }, 200) }
      const art = k.put(end, 170, G - 30, { s: 1.2, o: 0 }); await k.all(k.to(block, { o: 0 }, 500), k.to(art, { o: 1 }, 500)); k.drop(block)
      await glad(k); await k.wait(k.rnd(3000, 9000)); await k.gone(art)
    })
  },
  'ping-pong-with-himself': async (k) => {
    const table = k.put('rod', 120, 100, { w: 160, h: 4, c: C.TEAL }), net = k.put('rod', 120, 94, { w: 2, h: 12, c: C.INK })
    await k.all(k.fade(table, 1, 200), k.fade(net, 1, 200))
    await k.to(k.a, { x: 30, s: 0.7 }, 300)
    await minutes(k, 120, 300, async () => {
      const b = k.put('ball', 40, 80, { w: 3 }); let side = 1
      for (let r = 0; r < k.int(4, 14); r++) {
        const tx = side > 0 ? 210 : 30
        await k.all(k.arc(b, 120 + side * k.rnd(20, 70), 96, 30, 500), k.to(k.a, { x: tx }, 600, 'io'))
        await k.arc(b, tx, 80, 20, 300); side = -side
      }
      await k.arc(b, side > 0 ? 260 : -20, G, 30, 500); k.drop(b); await k.blink(); await k.wait(k.rnd(1000, 3000))
    })
    await k.gone(table, net)
  },
  'radio-night': async (k) => {
    await sky(k)
    const radio = k.put('radio', 160, G - 14, { s: 1.4 }), dial = k.put('rod', 160, 64, { w: 2, h: 14, c: C.GOLD }), band = k.put('rod', 160, 64, { w: 80, h: 2, c: C.SOFT })
    await k.all(k.fade(radio, 1, 200), k.fade(dial, 1, 200), k.fade(band, 1, 200)); await k.walk(90, 100)
    const wave = k.draw(160, 36, (i) => { let d = 'M-50 0'; for (let x = -50; x <= 50; x += 3) d += `L${x} ${(Math.sin(x * i.w + k.time * 5) * i.h).toFixed(1)}`; return p(d, 'none', C.TEAL, 2) }, { w: 0.2, h: 0 })
    await minutes(k, 180, 480, async () => {
      const x = k.rnd(124, 196); await k.to(dial, { x }, 1200)
      const mood = k.pick([{ w: 0.08, h: 4 }, { w: 0.3, h: 8 }, { w: 0.6, h: 3 }, { w: 0.15, h: 12 }])
      await k.to(wave, { ...mood }, 500)
      await k.during(k.rnd(5000, 15000), (t) => { k.a.r = Math.sin(t * 20 * mood.w) * mood.h; k.a.blink = mood.h > 10 ? 0.4 : 0 })
      k.a.r = 0; k.a.blink = 0; await k.to(wave, { h: 0 }, 300)
    })
    await k.gone(radio, dial, band, wave)
  },
  maze: async (k) => {
    await minutes(k, 120, 360, async () => {
      const n = 6, cs = 20, ox = 60, oy = 10
      const walls = new Set<string>()
      for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) { walls.add(`${x},${y},r`); walls.add(`${x},${y},d`) }
      const seen = new Set<string>(['0,0'])
      const dig = (x: number, y: number) => { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]].sort(() => Math.random() - 0.5)) { const nx = x + dx!, ny = y + dy!; if (nx < 0 || ny < 0 || nx >= n || ny >= n || seen.has(`${nx},${ny}`)) continue; seen.add(`${nx},${ny}`); if (dx === 1) walls.delete(`${x},${y},r`); if (dx === -1) walls.delete(`${nx},${ny},r`); if (dy === 1) walls.delete(`${x},${y},d`); if (dy === -1) walls.delete(`${nx},${ny},d`); dig(nx, ny) } }
      dig(0, 0)
      const marks: Item[] = []
      const mz = k.draw(0, 0, () => box(ox, oy, n * cs, n * cs, 0, 'none', C.INK, 2) + [...walls].map((w) => { const [x, y, s] = w.split(','); const X = ox + +x! * cs, Y = oy + +y! * cs; return s === 'r' ? p(`M${X + cs} ${Y}V${Y + cs}`, 'none', C.INK, 2) : p(`M${X} ${Y + cs}H${X + cs}`, 'none', C.INK, 2) }).join(''), { z: -2 })
      await k.fade(mz, 1, 300); await k.to(k.a, { s: 0.3, x: ox + cs / 2, y: oy + cs / 2 + 7 }, 400)
      const open = (x: number, y: number, dx: number, dy: number) => dx === 1 ? !walls.has(`${x},${y},r`) : dx === -1 ? !walls.has(`${x - 1},${y},r`) : dy === 1 ? !walls.has(`${x},${y},d`) : !walls.has(`${x},${y - 1},d`)
      const been = new Set<string>()
      const walk = async (x: number, y: number): Promise<boolean> => {
        been.add(`${x},${y}`); await k.to(k.a, { x: ox + x * cs + cs / 2, y: oy + y * cs + cs / 2 + 7 }, 220)
        if (x === n - 1 && y === n - 1) return true
        for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]].sort(() => Math.random() - 0.5)) { const nx = x + dx!, ny = y + dy!; if (nx < 0 || ny < 0 || nx >= n || ny >= n || been.has(`${nx},${ny}`) || !open(x, y, dx!, dy!)) continue; if (await walk(nx, ny)) return true; await k.to(k.a, { x: ox + x * cs + cs / 2, y: oy + y * cs + cs / 2 + 7 }, 220) }
        marks.push(k.put('cross', ox + x * cs + cs / 2, oy + y * cs + cs / 2, { s: 0.4, z: -1 })); return false
      }
      await walk(0, 0); await glad(k); await k.wait(k.rnd(1000, 4000)); await k.gone(mz, ...marks); await k.to(k.a, { s: 1, x: HOME, y: G }, 400)
    })
  },
  kitchen: async (k) => {
    const pot = k.put('jar', 170, G - 20, { s: 1.4, v: 0 }), book = k.put('book', 60, 60, { v: 1 })
    await k.all(k.fade(pot, 1, 200), k.fade(book, 1, 200)); await k.walk(120, 100)
    await minutes(k, 180, 360, async () => {
      await k.look(60, 60); await k.to(k.a, { squint: 0.6 }, 200); await k.wait(k.rnd(800, 2000)); await k.to(k.a, { squint: 0 }, 200)
      const thing = k.put('ball', 120, 70, { w: k.rnd(3, 7), c: k.pick([C.GOLD, '#2f9a6a', '#c33', '#c58a3a']) })
      await k.arc(thing, 170, G - 30, 30, 500); k.drop(thing); await k.to(pot, { v: Math.min(1, pot.v + 0.1) }, 300)
      if (k.chance(0.2)) { const puff = k.put('puff', 170, G - 50); await k.to(puff, { y: 30, o: 0, s: 2 }, 900); k.drop(puff); await k.blink(2) }
      if (pot.v >= 1) { await glad(k); await k.to(pot, { v: 0 }, 600) }
    })
  },
  'lost-in-the-museum': async (k) => {
    const frames = [40, 120, 200].map((x) => k.put('frame', x, 50, { w: 50, h: 40 }))
    await k.all(...frames.map((f) => k.fade(f, 1, 200)))
    const insides: Item[] = []
    await minutes(k, 240, 480, async () => {
      insides.forEach((i) => k.drop(i)); insides.length = 0
      frames.forEach((f) => { const art = k.pick(['tree', 'sun', 'face', 'whale', 'house'] as const); insides.push(k.put(art, 0, art === 'tree' || art === 'house' ? 12 : 0, { on: f, s: art === 'whale' ? 0.28 : 0.5 })) })
      const f = k.pick(frames); await k.walk(f.x, 50); await k.look(f.x, 50); await k.wait(k.rnd(2000, 5000))
      const art = insides[frames.indexOf(f)]!
      if (art.k === 'face' && k.chance(0.6)) { await k.wait(400); art.t = 'happy'; await k.to(k.a, { wide: 1.2 }, 120); await k.wait(600); art.t = ''; await k.to(k.a, { wide: 1 }, 200) }
    })
    await k.gone(...insides, ...frames)
  },
  'learning-to-whistle': async (k) => {
    let skill = 0
    await minutes(k, 180, 420, async () => {
      await k.to(k.a, { sx: 0.9 }, 200)
      const n = k.int(3, 6)
      for (let i = 0; i < n; i++) {
        const good = k.rnd(0, 1) < skill
        const nt = k.put('note', 150, 90, { c: good ? C.GOLD : C.SOFT, s: good ? 1 : 0.7, r: good ? 0 : k.rnd(-40, 40) })
        await k.to(nt, { x: 150 + i * 14, y: good ? 50 - Math.sin(i) * 14 : 70 + k.rnd(-10, 20), o: good ? 1 : 0.4 }, 400)
        void k.to(nt, { o: 0 }, 800).then(() => k.drop(nt)).catch(() => {})
      }
      await k.to(k.a, { sx: 1 }, 200)
      skill = Math.min(1, skill + 0.06)
      if (skill > 0.8 && k.chance(0.3)) await glad(k)
      await k.wait(k.rnd(1500, 5000))
    })
  },
  'noughts-and-crosses-with-the-cursor': async (k) => {
    const grid = k.draw(150, 64, () => p('M-30 -10H30M-30 10H30M-10 -30V30M10 -30V30', 'none', C.INK, 2), { z: -1 }); await k.fade(grid, 1, 200)
    await k.walk(60, 100)
    await minutes(k, 180, 480, async () => {
      const free = [0, 1, 2, 3, 4, 5, 6, 7, 8]
      const placed: Item[] = []
      for (let turn = 0; free.length; turn++) {
        const cell = free.splice(k.int(0, free.length - 1), 1)[0]!; const x = 130 + (cell % 3) * 20, y = 44 + Math.floor(cell / 3) * 20
        if (turn % 2 === 0) { await k.reach(x, y, 400); placed.push(k.put('cross', x, y, { s: 0.5 })); await k.back() }
        else { const cur = k.put('arrow', 230, 140, { s: 0.6, r: -45 }); await k.during(k.rnd(6000, 20000), () => { k.a.lx = 1; k.a.blink = Math.sin(k.time * 0.5) > 0.95 ? 1 : 0 }); await k.to(cur, { x, y }, 4000, 'io'); k.drop(cur); placed.push(k.put('ball', x, y, { w: 5, c: 'none' })) }
      }
      await k.wait(1000); await k.gone(...placed)
    })
    await k.gone(grid)
  },
  'your-week': async (k) => {
    const days = (known.week ?? []).map((n) => Math.min(n, 10))
    const street: Item[] = []
    await k.walk(20, 100)
    for (const [i, n] of days.entries()) {
      const hx = 40 + i * 30
      const h = k.put('box3', hx, G - 20, { w: 26, h: 40, c: C.PAPER, z: -1 }); street.push(h); await k.fade(h, 1, 300)
      for (let j = 0; j < n; j++) { const w = k.put('card', hx - 6 + (j % 2) * 12, G - 34 + Math.floor(j / 2) * 7, { w: 5, h: 4, t: ' ', c: C.GOLD, z: -1 }); street.push(w); await k.wait(120) }
      await k.walk(hx, 50); await k.wait(k.rnd(10000, 30000))
    }
    await glad(k); await k.wait(20000); await k.gone(...street)
  },
  "your-agents-party": async (k) => {
    const names = k.names.slice(0, 8)
    const guests = names.map((n, i) => { const f = k.put('face', 30 + (i / Math.max(1, names.length - 1)) * 180, 100, { w: 0.4, s: 0 }); const t = k.put('text', 0, 22, { on: f, t: n, h: 6 }); return [f, t] as const })
    await each(k, guests, 600, ([f]) => k.to(f, { s: 1 }, 300, 'back'))
    const fl = k.put('hat', 0, -24, { on: k.a, t: 'party' })
    await k.during(k.rnd(120000, 240000), () => { guests.forEach(([f], i) => { f.y = 100 - Math.abs(Math.sin(k.time * 4 + i)) * 6; if (k.chance(0.002)) f.t = f.t === 'happy' ? '' : 'happy' }); k.a.y = G - Math.abs(Math.sin(k.time * 4)) * 6 })
    await k.gone(fl, ...guests.flat())
  },
  'the-great-voyage': async (k) => {
    const sea = k.draw(120, 110, () => { let d = 'M-120 0'; for (let x = -120; x <= 120; x += 6) d += `L${x} ${(Math.sin(x * 0.04 + k.time) * 4).toFixed(1)}`; return p(d + 'V40H-120z', 'rgba(47,125,132,.5)', C.TEAL, 2) }, { z: 2 })
    const boat = k.put('boat', 120, 104, { s: 1.2, z: 1 }); await k.all(k.fade(sea, 1, 400), k.fade(boat, 1, 400)); await k.to(k.a, { y: 94, s: 0.6 }, 300)
    const harbour = k.put('tower', 400, G, { s: 1.4, z: -1 })
    const dark = k.put('sky', 120, 75, { c: C.NIGHT, o: 0, z: -20 })
    await k.during(1_200_000, (t) => { harbour.x = 400 - t * 220; dark.o = Math.max(0, Math.sin(t * 6.283 * 8)) * 0.8; boat.r = Math.sin(k.time * 1.3) * 5; k.a.r = boat.r; k.a.x = 120 + Math.sin(k.time * 0.3) * 6 })
    await glad(k); await k.gone(harbour, boat, sea, dark); await k.to(k.a, { y: G, s: 1, r: 0 }, 400)
  },
  'eclipse-night': async (k) => {
    await sky(k, C.NIGHT, 1500)
    const n = k.int(10, 60)
    const ss: Item[] = []
    for (let i = 0; i < n; i++) { ss.push(k.put('star', k.rnd(8, 232), k.rnd(8, 100), { w: k.rnd(1.4, 3), c: k.chance(0.2) ? C.GOLD : C.PAPER })); await k.wait(k.rnd(3000, 8000)); k.a.lx = (ss[i]!.x - 120) / 120; k.a.ly = -0.6 }
    await k.wait(10000); await each(k, ss, 100, (s) => k.to(s, { o: 0 }, 400)); void stars; void dot
  },
}
