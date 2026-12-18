// Inside a button or beside one line of text: 20 px, so only his face works. Each is one turn of a
// small job, and the next turn follows until the answer comes.

import type { Script } from '../engine'

export const BUTTON: Record<string, Script> = {
  'left-right': async (k) => { await k.gaze(-1, 0.2, 140); for (const x of [-0.4, 0.3, 1]) { await k.wait(90); await k.gaze(x, 0.2, 90) } await k.wait(90); await k.gaze(0, 0, 130) },
  'line-by-line': async (k) => { for (const y of [-0.8, 0, 0.8]) { await k.gaze(-1, y, 110); await k.to(k.a, { lx: 1 }, 330, 'line') } await k.gaze(0, 0, 120) },
  chew: async (k) => { for (let i = 0; i < k.int(2, 4); i++) { await k.to(k.a, { sy: 0.86, sx: 1.08 }, 140); await k.to(k.a, { sy: 1.04, sx: 0.98 }, 150) } await k.to(k.a, { sy: 1, sx: 1 }, 90) },
  'round-the-clock': async (k) => { for (let i = 1; i <= 12; i++) { await k.to(k.a, { arot: i * 30 }, 60, 'out'); await k.wait(45) } k.a.arot = 0 },
  'play-play': async (k) => { await k.to(k.a, { arot: 90, vrot: -90 }, 160); for (let i = 0; i < 3; i++) { await k.to(k.a, { lx: 1 }, 150); k.a.lx = -0.8; await k.to(k.a, { lx: 0 }, 90) } await k.to(k.a, { arot: 0, vrot: 0 }, 170) },
  'up-and-away': async (k) => { await k.to(k.a, { vrot: 180 }, 130); for (let i = 0; i < 3; i++) { await k.to(k.a, { ly: -2.6 }, 190, 'in'); k.a.ly = 2.6; await k.to(k.a, { ly: 0 }, 160, 'out') } await k.to(k.a, { vrot: 0 }, 130) },
  'down-the-chute': async (k) => { await k.to(k.a, { arot: 180 }, 130); for (let i = 0; i < 3; i++) { await k.to(k.a, { ly: 2.6 }, 190, 'in'); k.a.ly = -2.6; await k.to(k.a, { ly: 0 }, 160, 'out') } await k.to(k.a, { arot: 0 }, 130) },
  'closed-for-saving': async (k) => { await k.to(k.a, { blink: 1, sy: 0.92 }, 130); await k.wait(260); await k.to(k.a, { blink: 0, sy: 1, wide: 1.12 }, 140, 'back'); await k.to(k.a, { wide: 1 }, 120) },
  counting: async (k) => { for (let i = 0; i < 3; i++) { await k.nod(1); await k.wait(120) } },
  'sound-level': async (k) => { await k.loop((() => { let t = 0; return (dt: number) => { t += dt; const l = k.level(); k.a.wide += (0.86 + l * 0.34 - k.a.wide) * 0.35; k.a.sy += (1 + l * 0.1 - k.a.sy) * 0.35; return t < 3 } })()); await k.to(k.a, { wide: 1, sy: 1 }, 120) },
  'ring-ring': async (k) => { for (let i = 0; i < 2; i++) { await k.shake(3, 8); await k.wait(170) } await k.wait(420) },
  'nod-done': async (k) => { await k.nod(1); await k.to(k.a, { wide: 1.1 }, 90); await k.to(k.a, { wide: 1 }, 110) },
  'bright-idea': async (k) => { await k.gaze(0.6, -0.8, 160); await k.wait(260); await k.to(k.a, { wide: 1.2, ly: 0, lx: 0, y: k.a.y - 4 }, 120, 'out'); await k.to(k.a, { wide: 1, y: k.a.y + 4 }, 260) },
  'gold-first': async (k) => { await k.to(k.a, { squint: 1 }, 150); for (const x of [-0.8, 0.8, -0.8, 0.6]) { await k.gaze(x, 0.1, 150); await k.wait(60) } await k.to(k.a, { squint: 0, lx: 0, ly: 0 }, 170) },
  'half-asleep': async (k) => { await k.to(k.a, { squint: 0.95, blink: 0.35, r: -6 }, 900); await k.wait(350); await k.to(k.a, { squint: 0, blink: 0, r: 0, wide: 1.18 }, 90); await k.gaze(-0.8, 0, 120); await k.gaze(0.8, 0, 160); await k.to(k.a, { wide: 1, lx: 0 }, 160) },
  'two-pages': async (k) => { for (let i = 0; i < 2; i++) { await k.gaze(-1, 0.5, 170); await k.wait(200); await k.gaze(1, 0.5, 170); await k.nod(1) } await k.gaze(0, 0, 140) },
  'pupils-as-scissors': async (k) => { for (let i = 0; i < 3; i++) { await k.to(k.a, { arot: -60, vrot: 60 }, 110); await k.to(k.a, { arot: 10, vrot: -10 }, 90) } await k.to(k.a, { arot: 0, vrot: 0 }, 100) },
  'hold-breath': async (k) => { await k.to(k.a, { sx: 1.14, sy: 1.1, blink: 0.3 }, 800); await k.during(400, (t) => { k.a.r = Math.sin(t * 40) * 2 }); await k.to(k.a, { sx: 0.94, sy: 0.92, blink: 0.7 }, 160, 'out'); await k.to(k.a, { sx: 1, sy: 1, blink: 0, r: 0 }, 260) },
  'round-and-round': async (k) => { let w = 0; await k.during(1500, (t, dt) => { w += dt * 11 * (1 - t * 0.7); const m = Math.min(1, t * 6, (1 - t) * 5); k.a.lx = Math.sin(w) * m; k.a.ly = -Math.cos(w) * m }) },
  'tiny-march': async (k) => { for (const d of [6, -6, 6, -6]) { await k.to(k.a, { r: d, y: k.a.y - 3 }, 100, 'out'); await k.to(k.a, { r: 0, y: k.a.y + 3 }, 90, 'in') } },
}
