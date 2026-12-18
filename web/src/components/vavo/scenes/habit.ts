// Small habits: what he does on his own while he stands somewhere, and how he answers a touch.
// Most move only his face, so they read at 42 px in the menu as well as on Home.

import type { Script } from '../engine'

export const HABIT: Record<string, Script> = {
  'lazy-blink': async (k) => { await k.all(k.to(k.a, { squint: 1 }, 110), k.wait(70).then(() => k.to(k.a, { blink: 1 }, 110))); await k.to(k.a, { blink: 0 }, 130); await k.to(k.a, { squint: 0 }, 190) },
  'double-blink': async (k) => { await k.blink(2) },
  wink: async (k) => { await k.to(k.a, { squint: -1, r: 5 }, 100); await k.wait(220); await k.to(k.a, { squint: 0, r: 0 }, 140) },
  'side-glance': async (k) => { await k.gaze(1, 0, 130); await k.wait(k.rnd(350, 800)); await k.gaze(0, 0, 180) },
  'watch-check': async (k) => {
    const a = k.a
    const hand = k.put('watch', a.x + 46, a.y + 60, { v: k.rnd(0, 1), z: 2 })
    k.watch(hand)
    await k.to(hand, { y: a.y - 26 }, 420, 'back')
    await k.all(k.to(hand, { v: hand.v + 0.1 }, 800, 'line'), k.wait(300).then(() => k.to(a, { wide: 1.12 }, 150)))
    await k.nod(1)
    await k.to(a, { wide: 1 }, 120)
    await k.to(hand, { y: a.y + 60 }, 320, 'in')
    k.drop(hand)
  },
  'perk-up': async (k) => { await k.to(k.a, { y: k.a.y - 4, wide: 1.15, sy: 1.05 }, 120, 'out'); await k.gaze(k.pick([-1, 1]), -0.3, 120); await k.wait(420); await k.to(k.a, { y: k.a.y + 4, wide: 1, sy: 1 }, 260) },
  settle: async (k) => { await k.to(k.a, { sy: 0.86, sx: 1.1, blink: 0.4 }, 340); await k.wait(260); await k.to(k.a, { sy: 1, sx: 1, blink: 0 }, 380, 'back') },
  'stretch-tall': async (k) => { await k.to(k.a, { sy: 1.2, sx: 0.88, blink: 0.8 }, 420, 'out'); await k.wait(160); await k.to(k.a, { sy: 0.9, sx: 1.08, blink: 0 }, 140); await k.to(k.a, { sy: 1, sx: 1 }, 220, 'back') },
  'head-tilt': async (k) => { const d = k.pick([-12, 12]); await k.to(k.a, { r: d, wide: 1.08 }, 260, 'back'); await k.wait(700); await k.to(k.a, { r: 0, wide: 1 }, 300) },
  'eye-spin': async (k) => { await k.to(k.a, { arot: 360 }, 620); k.a.arot = 0 },
  'both-the-same': async (k) => { await k.to(k.a, { arot: 180 }, 220); await k.wait(500); await k.gaze(0.9, 0.2, 120); await k.to(k.a, { wide: 1.15 }, 100); await k.wait(250); await k.to(k.a, { arot: 360, wide: 1 }, 220, 'back'); k.a.arot = 0 },
  shiver: async (k) => { await k.during(420, (t) => { k.a.r = Math.sin(t * 60) * 4 * (1 - t) }) },
  'deep-breath': async (k) => { await k.to(k.a, { sx: 1.1, sy: 1.08, blink: 0.5 }, 900); await k.wait(120); await k.to(k.a, { sx: 0.96, sy: 0.96 }, 760); await k.to(k.a, { sx: 1, sy: 1, blink: 0 }, 260) },
  'squint-far': async (k) => { await k.to(k.a, { squint: 0.65, lx: 0.9 }, 200); await k.wait(650); await k.to(k.a, { squint: 0, lx: 0, wide: 1.06 }, 180); await k.to(k.a, { wide: 1 }, 120) },
  'cross-eyed': async (k) => { await k.to(k.a, { arot: -90, vrot: -90, wide: 1.08 }, 260); await k.wait(520); await k.shake(2, 6); await k.to(k.a, { arot: 0, vrot: 0, wide: 1 }, 200) },
  'eye-roll': async (k) => { await k.gaze(-1, 0, 120); await k.during(720, (t) => { k.a.lx = -Math.cos(t * 6.28); k.a.ly = -Math.sin(t * 6.28) }) },
  'follow-the-fly': async (k) => {
    const a = k.a
    const side = k.pick([-1, 1])
    const fly = k.put('fly', a.x + side * 90, a.y - 60, { z: 4 })
    k.watch(fly)
    const laps = k.rnd(1.2, 2.2)
    await k.to(fly, { x: a.x + side * 44, y: a.y - 46 }, 500)
    await k.during(1500, (t) => { const w = t * 6.28 * laps; fly.x = a.x + side * Math.cos(w) * 44 + Math.sin(t * 40) * 2; fly.y = a.y - 34 - Math.cos(w * 1.5) * 12 })
    await k.to(fly, { x: a.x + side * 90, y: a.y - 60 }, 420, 'in')
    k.drop(fly)
    await k.blink()
  },
  sneeze: async (k) => {
    const a = k.a
    for (const h of [3, 5, 8]) { await k.to(a, { y: a.y - h, blink: h / 10 }, 130); await k.to(a, { y: a.y + h * 0.6 }, 110) }
    await k.to(a, { sy: 0.66, sx: 1.2, blink: 1, r: 8, y: k.a.y }, 80)
    const e = await k.reach(a.x + 34, a.y - 6, 160)
    await k.to(a, { sy: 1, sx: 1, r: 0, blink: 0 }, 260, 'back')
    k.watch(e)
    await k.wait(350)
    await k.back(260)
    await k.blink(2)
  },
  hiccup: async (k) => { await k.to(k.a, { y: k.a.y - 8, sy: 1.1, wide: 1.2 }, 80, 'out'); await k.to(k.a, { y: k.a.y + 8, sy: 1 }, 120, 'in'); await k.gaze(k.pick([-1, 1]), 0, 110); await k.wait(340); await k.to(k.a, { lx: 0, wide: 1 }, 160) },
  yawn: async (k) => { await k.to(k.a, { sy: 1.16, sx: 0.94, blink: 0.95, r: -5 }, 620); await k.wait(380); await k.to(k.a, { sy: 1, sx: 1, r: 0 }, 260); await k.shake(1, 5); await k.to(k.a, { blink: 0, wide: 1.1 }, 120); await k.to(k.a, { wide: 1 }, 160) },
  'ear-itch': async (k) => { const x = k.a.x; await k.to(k.a, { x: x + 5, r: 12, squint: 0.8 }, 180); for (let i = 0; i < 4; i++) { await k.to(k.a, { y: k.a.y + 3 }, 70); await k.to(k.a, { y: k.a.y - 3 }, 70) } await k.to(k.a, { x, r: 0, squint: 0 }, 220) },
  'lean-in': async (k) => { const r = k.a.lx >= 0 ? 8 : -8; await k.to(k.a, { r, wide: 1.1 }, 200, 'out'); await k.wait(500); await k.to(k.a, { r: 0, wide: 1 }, 260) },
  'look-away': async (k) => { await k.gaze(0, -0.9, 160); await k.wait(700); await k.gaze(0.7, -0.5, 200); await k.wait(260); await k.gaze(0, 0, 160); await k.blink() },
  dizzy: async (k) => { await k.during(1500, (t) => { const w = t * 6.28 * 3 * (1 - t * 0.35); k.a.lx = Math.cos(w) * (1 - t); k.a.ly = Math.sin(w) * (1 - t); k.a.r = Math.sin(w) * 7 * (1 - t) }) },
  nudge: async (k) => { const d = k.pick([-1, 1]); await k.to(k.a, { r: 16 * d, wide: 1.12 }, 90, 'out'); await k.to(k.a, { r: -6 * d }, 160); await k.to(k.a, { r: 0, wide: 1 }, 220, 'back') },
  'third-click': async (k) => { await k.to(k.a, { blink: 1, y: k.a.y + 5, sy: 0.88 }, 140); await k.wait(800); await k.to(k.a, { squint: 1, blink: 0 }, 160); await k.wait(520); await k.to(k.a, { squint: 0, y: k.a.y - 5, sy: 1 }, 240, 'back') },
  'key-tap': async (k) => { await k.to(k.a, { y: k.a.y + 2.5, ly: 0.8 }, 45); await k.to(k.a, { y: k.a.y - 2.5, ly: 0 }, 80) },
  'scroll-sway': async (k) => { await k.to(k.a, { r: 7, ly: 0.7 }, 130, 'out'); await k.to(k.a, { r: 0, ly: 0 }, 320, 'back') },
  'window-back': async (k) => { await k.to(k.a, { lx: -1, sx: 0.8 }, 10); await k.wait(160); await k.to(k.a, { lx: 0, sx: 1, wide: 1.12 }, 300, 'back'); await k.to(k.a, { wide: 1 }, 200) },
  'cup-of-his-eye': async (k) => {
    const a = k.a
    const e = await k.reach(a.x + 20, a.y - 62, 260)
    await k.to(e, { y: a.y - 66, r: 180 }, 180, 'out')
    await k.to(e, { x: a.x + 11.5, y: a.y - 26, r: 360 }, 240, 'in')
    e.r = 0
    await k.back(60)
    await k.blink()
  },
}

/** Only his face and head move: safe in the menu, where there is no room for anything else. */
export const FACE_ONLY = Object.keys(HABIT).filter((id) => !['watch-check', 'follow-the-fly', 'sneeze', 'cup-of-his-eye'].includes(id))
/** Played by a touch or a key, not by chance. */
export const ANSWERS = ['lean-in', 'look-away', 'dizzy', 'nudge', 'third-click', 'key-tap', 'scroll-sway', 'window-back']
