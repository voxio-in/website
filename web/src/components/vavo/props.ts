// Everything VAvo handles, drawn about its own middle (things that stand on the floor are drawn up
// from their foot). One ink, one paper, dark cyan and gold, so a scene reads at a glance in both
// themes. `v` is how full, open or far along a thing is.

import { DART } from './head'
import type { Item } from './engine'

const INK = 'var(--vs-ink, #062a30)'
const PAPER = 'var(--vs-paper, #ffffff)'
const SOFT = 'var(--vs-soft, #c9dedd)'
const TEAL = 'var(--vs-teal, #2f7d84)'
const GOLD = '#ffc814'
const NIGHT = '#05262b'
export const C = { INK, PAPER, SOFT, TEAL, GOLD, NIGHT }

const n = (v: number) => Math.round(v * 100) / 100
export const p = (d: string, fill = 'none', stroke = INK, w = 2.2) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
export const box = (x: number, y: number, w: number, h: number, rx = 3, fill = PAPER, stroke = INK, sw = 2.2) => `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0, w))}" height="${n(Math.max(0, h))}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
export const dot = (x: number, y: number, r: number, fill = INK, stroke = 'none', sw = 2.2) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(Math.max(0, r))}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
export const word = (t: string, x: number, y: number, size = 10, fill = INK) => `<text x="${n(x)}" y="${n(y)}" font-size="${size}" font-weight="700" text-anchor="middle" fill="${fill}" stroke="none" font-family="inherit">${t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</text>`
export const at = (x: number, y: number, inner: string, r = 0, s = 1) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(r)}) scale(${n(s)})">${inner}</g>`
const lines = (count: number, x: number, y: number, w: number, gap = 5, color = TEAL) => Array.from({ length: 6 }, (_, i) => {
  const f = Math.max(0, Math.min(1, count - i))
  return f > 0.02 ? p(`M${x} ${y + i * gap}h${n(w * (i % 3 === 2 ? 0.6 : 1) * f)}`, 'none', color, 2.2) : ''
}).join('')
export const gold = (fill = GOLD, s = 1) => `<g transform="scale(${s})"><path d="${DART}" fill="${fill}" stroke="#03191d" stroke-width="1.6" stroke-linejoin="round"/></g>`
export const star = (r: number, fill = GOLD) => `<path d="M0 ${-r}L${n(r * 0.28)} ${n(-r * 0.28)}L${r} 0L${n(r * 0.28)} ${n(r * 0.28)}L0 ${r}L${n(-r * 0.28)} ${n(r * 0.28)}L${-r} 0L${n(-r * 0.28)} ${n(-r * 0.28)}z" fill="${fill}"/>`
const cloth = (i: Item, fallback: string) => i.c || fallback
export const isDark = (hex: string) => [1, 3, 5].reduce((sum, i) => sum + parseInt(hex.slice(i, i + 2), 16), 0) < 384
/** Words on a fixed colour stay readable in both themes. */
const over = (i: Item) => (/^#[0-9a-f]{6}$/i.test(i.c) ? (isDark(i.c) ? '#fff' : '#062a30') : INK)
/** A voice: `h` is how loud, `v` moves it along. */
const wave = (w: number, h: number, phase: number, color: string, sw = 2.6) => {
  let d = ''
  for (let x = -w / 2; x <= w / 2; x += 3) {
    const swell = Math.cos((x / w) * Math.PI)
    d += `${d ? 'L' : 'M'}${n(x)} ${n(Math.sin(x * 0.32 + phase) * Math.sin(x * 0.13 + phase * 0.6) * h * swell)}`
  }
  return p(d, 'none', color, sw)
}

const draw = {
  // ---- paper and work
  eye: (i) => gold(i.c || GOLD, 1.25),
  card: (i) => { const w = i.w || 34, h = i.h || 24; return box(-w / 2, -h / 2, w, h, 4, cloth(i, PAPER)) + (i.t ? word(i.t, 0, 4, Math.min(11, (w / i.t.length) * 1.5), over(i)) : lines(i.v || 2, -w / 2 + 6, -h / 2 + 8, w - 12, 6)) },
  page: (i) => box(-15, -20, 30, 40, 2.5, cloth(i, PAPER)) + (i.t ? word(i.t, 0, 4, Math.min(10, 41 / i.t.length)) : lines(i.v, -9, -12, 18, 5)),
  sheet: (i) => p('M-20 -6L0 -14L20 -6L0 4z', cloth(i, PAPER)),
  stack: (i) => Array.from({ length: Math.max(1, Math.round(i.v || 5)) }, (_, j) => box(-18 + (j % 2) * 2, -5 - j * 5, 36, 5, 1.5, j % 3 === 1 ? SOFT : PAPER, INK, 1.8)).join(''),
  node: (i) => box(-(i.w || 40) / 2, -11, i.w || 40, 22, 7, cloth(i, PAPER)) + (i.t ? word(i.t, 0, 3.6, 9.5) : lines(1, -(i.w || 40) / 2 + 8, 0, (i.w || 40) - 16)),
  line: (i) => p(`M0 0L${n(i.x2 * i.v)} ${n(i.y2 * i.v)}`, 'none', cloth(i, TEAL), i.w || 3),
  thread: (i) => p(`M0 0Q${n(i.x2 / 2)} ${n(i.y2 / 2 + i.v)} ${n(i.x2)} ${n(i.y2)}`, 'none', cloth(i, TEAL), i.w || 2.4),
  text: (i) => word(i.t, 0, (i.h || 12) / 3, i.h || 12, cloth(i, INK)),
  tick: () => p('M-7 0L-2 6L8 -6', 'none', TEAL, 4),
  cross: () => p('M-5 -5L5 5M5 -5L-5 5', 'none', INK, 3),
  box: (i) => box(-18, -12, 36, 26, 3, cloth(i, SOFT)) + p('M0 -12v8', 'none', INK, 2) + at(-18, -12, p('M0 0h18', 'none', INK, 3), -115 * i.v) + at(18, -12, p('M0 0h-18', 'none', INK, 3), 115 * i.v) + (i.t ? word(i.t, 0, 7, 9) : ''),
  folder: (i) => p('M-20 -12h14l4 5h22v22h-40z', SOFT) + at(0, 14.5, p('M-20 0v-17h40v17z', PAPER), 0, 1) + (i.t ? word(i.t, 0, 9, 9) : ''),
  tray: (i) => p('M-18 -8v14h36v-14', SOFT) + (i.t ? word(i.t, 0, 4, 8) : ''),
  book: (i) => i.v > 0.05 ? p(`M0 -11Q-10 -17 ${n(-24 * i.v)} -12V10Q-10 5 0 11z`, PAPER) + p(`M0 -11Q10 -17 ${n(24 * i.v)} -12V10Q10 5 0 11z`, PAPER) + p('M-16 -6l10 1M-16 0l10 1M6 -5l10 -1M6 1l10 -1', 'none', TEAL, 1.6) : box(-11, -15, 22, 30, 2, cloth(i, TEAL)) + p('M-6 -15v30', 'none', INK, 1.6),
  spine: (i) => box(-4, -(i.h || 26), 8, i.h || 26, 1.5, cloth(i, TEAL), INK, 1.8) + p(`M-4 ${-(i.h || 26) + 6}h8`, 'none', INK, 1.4),
  shelf: (i) => box(-(i.w || 90) / 2, 0, i.w || 90, 4, 1, TEAL, INK, 1.8),
  drawer: (i) => box(-26, -18, 52, 36, 3, SOFT) + box(-22 - i.v * 3, -10 + i.v * 10, 44 + i.v * 6, 22, 2) + box(-6, i.v * 10 - 1, 12, 4, 2, INK),
  easel: (i) => p('M-16 0L-4 -56M16 0L4 -56M0 -50L0 -4', 'none', TEAL, 3) + box(-22, -52, 44, 34, 2) + lines(i.v, -15, -44, 30, 7),
  board: (i) => box(-(i.w || 60) / 2, -(i.h || 40) / 2, i.w || 60, i.h || 40, 4, cloth(i, PAPER)) + (i.t ? word(i.t, 0, 5, 13, over(i)) : ''),
  pin: () => dot(0, -8, 5, GOLD, INK, 1.8) + p('M0 -3v9'),
  mappin: () => p('M0 0Q-9 -11 -9 -17A9 9 0 1 1 9 -17Q9 -11 0 0z', GOLD) + dot(0, -17, 3, INK),
  stamp: () => p('M-9 8h18v5h-18zM-4 8V0h8v8', TEAL) + dot(0, -5, 6, TEAL, INK),
  key: (i) => dot(-10, 0, 7, cloth(i, GOLD), INK) + dot(-10, 0, 2, INK) + p('M-3 0h18v6M9 0v5', 'none', INK, 3.4),
  lock: (i) => p(`M-8 -2v${n(-7 - i.v * 5)}a8 8 0 0 1 16 0v${n(7 + (i.v > 0.5 ? -3 : 0))}`, 'none', INK, 3.2) + box(-13, -3, 26, 20, 4, GOLD) + dot(0, 6, 3, INK),
  link: (i) => box(-18, -6, 20, 12, 6, 'none', cloth(i, TEAL), 4) + box(-2, -6, 20, 12, 6, 'none', cloth(i, TEAL), 4),
  letter: (i) => box(-17, -11, 34, 22, 2) + (i.v > 0.5 ? p('M-17 -11L0 -24L17 -11') : p('M-17 -11L0 3L17 -11')),
  ticket: (i) => box(-9, 0, 18, n(i.v), 1) + Array.from({ length: Math.floor(i.v / 10) }, (_, j) => p(`M-4 ${6 + j * 10}h8`, 'none', TEAL, 2)).join(''),
  pencil: () => p('M-3.5 -18h7V8L0 16L-3.5 8z', GOLD) + p('M-3.5 8h7', 'none', INK, 1.6),
  glass: () => dot(0, 0, 14, 'rgba(255,255,255,.35)', INK, 3.4) + p('M10 10L20 20', 'none', INK, 5),
  scissors: (i) => at(0, 0, p('M0 0L22 0', 'none', INK, 3.4) + dot(-8, 4, 5, 'none', INK, 2.6), -22 * i.v) + at(0, 0, p('M0 0L22 0', 'none', INK, 3.4) + dot(-8, -4, 5, 'none', INK, 2.6), 22 * i.v),
  bubble: (i) => { const w = i.w || 46; return p(`M${-w / 2 + 8} -14h${w - 16}a8 8 0 0 1 8 8v10a8 8 0 0 1 -8 8h${-w + 30}l-9 8v-8h-5a8 8 0 0 1 -8 -8v-10a8 8 0 0 1 8 -8z`, cloth(i, PAPER)) + (i.t ? word(i.t, 0, 3, 10) : at(0, -1, wave(w - 14, 6, i.v * 10, TEAL))) },

  // ---- calls
  phone: (i) => box(-11, -19, 22, 38, 5, INK) + box(-8, -14, 16, 26, 2, i.v > 0.5 ? GOLD : SOFT, 'none') + dot(0, 15.5, 1.6, PAPER),
  deskphone: (i) => p('M-18 12L-13 -3H13L18 12z', TEAL) + dot(0, 5, 5, PAPER, INK) + at(0, -8 - i.v * 10, p('M-18 3Q-18 -5 -8 -5H8Q18 -5 18 3L10 3Q10 0 8 0H-8Q-10 0 -10 3z', INK), i.v * -16),
  wave: (i, t) => wave(i.w || 60, (i.h || 14) * (0.15 + i.v), t * 9, cloth(i, TEAL), 3),
  rings: (i) => [0, 1, 2].map((j) => { const f = (i.v + j / 3) % 1; return `<circle r="${n(6 + f * 26)}" fill="none" stroke="${cloth(i, TEAL)}" stroke-width="2.6" opacity="${n(1 - f)}"/>` }).join(''),
  plug: (i) => box(-9, -7, 18, 14, 4, cloth(i, TEAL)) + p('M9 -3h7M9 3h7', 'none', INK, 3),
  socket: () => box(-10, -14, 20, 28, 4) + p('M-5 -3h7M-5 3h7', 'none', INK, 3.4),
  can: () => box(-9, -9, 18, 18, 2, SOFT) + p('M-9 -4h18M-9 4h18', 'none', INK, 1.4),
  mic: () => box(-6, -22, 12, 20, 6, TEAL) + p('M-10 -10a10 10 0 0 0 20 0M0 0v22M-8 22h16'),
  radio: (i) => box(-24, -14, 48, 30, 5, TEAL) + dot(-11, 1, 8, PAPER, INK) + box(2, -8, 17, 7, 2, PAPER) + p(`M${n(4 + i.v * 13)} -8v7`, 'none', INK, 2) + p('M14 -14L22 -28'),
  record: (_i, t) => dot(0, 0, 25, INK) + dot(0, 0, 19, 'none', TEAL, 1.2) + dot(0, 0, 14, 'none', TEAL, 1.2) + at(0, 0, dot(0, 0, 8, GOLD) + p('M0 -6v3', 'none', INK, 2), t * 200) + dot(0, 0, 1.8, INK),
  fork: () => p('M0 24V4M-7 -20V-4Q-7 4 0 4Q7 4 7 -4V-20', 'none', TEAL, 4.4),
  switchboard: () => box(-38, -24, 76, 48, 5, SOFT) + [-24, -8, 8, 24].map((x) => dot(x, -10, 4.5, INK) + dot(x, 10, 4.5, INK)).join(''),

  // ---- numbers
  bar: (i) => box(-(i.w || 16) / 2, -Math.max(1, i.v), i.w || 16, Math.max(1, i.v), 3, cloth(i, TEAL)),
  axis: (i) => p(`M0 ${-(i.h || 80)}V0H${i.w || 120}`, 'none', INK, 2.4),
  jar: (i) => box(-13, -18, 26, 36, 5, PAPER) + (i.v > 0.02 ? box(-11, 16 - 30 * i.v, 22, 30 * i.v, 3, GOLD, 'none') : '') + p('M-15 -18h30', 'none', INK, 4),
  beads: (i) => box(-34, -22, 68, 44, 3, 'none', INK, 3) + [0, 1, 2].map((r) => p(`M-34 ${-12 + r * 12}h68`, 'none', INK, 1.4) + [0, 1, 2, 3].map((b) => dot(i.v > r * 4 + b ? 26 - b * 10 : -26 + (3 - b) * 10 - 0, -12 + r * 12, 4.6, r === 1 ? GOLD : TEAL, INK, 1.4)).join('')).join(''),
  coin: () => dot(0, 0, 8, GOLD, INK) + p('M0 -3.5v7', 'none', INK, 2.2),
  scale: (i) => p('M0 24V-20M-12 24h24', 'none', INK, 3) + at(0, -20, p('M-26 0H26', 'none', INK, 3) + p('M-34 12Q-26 22 -18 12zM18 12Q26 22 34 12zM-26 0v12M26 0v12', SOFT), i.v * 14),
  map: (i) => box(-(i.w || 110) / 2, -(i.h || 62) / 2, i.w || 110, i.h || 62, 4, SOFT) + at(0, 0, p('M-44 -14Q-32 -24 -20 -14T-6 -8Q-14 6 -26 4T-44 -14zM6 -18Q24 -26 42 -14Q46 0 30 4T14 16Q2 4 6 -18z', TEAL, 'none') + p('M-18 12q8 -4 10 4t-8 6z', TEAL, 'none'), 0, Math.min(1, (i.w || 110) / 110)),
  telescope: () => box(-24, -6, 20, 12, 2, TEAL) + box(-4, -8, 24, 16, 2, TEAL) + p('M0 8L-10 30M0 8L10 30', 'none', INK, 3),
  sieve: () => p('M-24 -8h48l-5 14h-38z', SOFT) + p('M-12 -2v5M-4 -2v5M4 -2v5M12 -2v5', 'none', INK, 1.6),
  calendar: (i) => box(-16, -15, 32, 32, 3) + box(-16, -15, 32, 9, 3, TEAL) + word(i.t || '1', 0, 11, 14),
  clock: (i) => dot(0, 0, i.w || 22, PAPER, INK, 3) + at(0, 0, p(`M0 0V${-(i.w || 22) * 0.72}`, 'none', INK, 2.8), i.v * 360) + at(0, 0, p(`M0 0V${-(i.w || 22) * 0.48}`, 'none', GOLD, 3.6), i.v * 30) + dot(0, 0, 2.6, INK),
  stopwatch: (i) => dot(0, 0, 17, PAPER, INK, 3) + p('M0 -17v-5M-4 -22h8', 'none', INK, 3.4) + at(0, 0, p('M0 0V-12', 'none', GOLD, 3), i.v * 360),

  // ---- doors, rooms, outdoors
  door: (i) => box(-18, -62, 36, 62, 2, i.v > 0.05 ? NIGHT : SOFT) + box(-18, -62, Math.max(5, 36 * (1 - i.v * 0.8)), 62, 2, cloth(i, TEAL)) + dot(-18 + Math.max(5, 36 * (1 - i.v * 0.8)) - 5, -30, 2.4, GOLD) + (i.t ? word(i.t, 0, -46, 9, '#fff') : ''),
  sign: (i) => p('M0 0V-34', 'none', INK, 3.4) + box(-(i.w || 44) / 2, -52, i.w || 44, 20, 3, cloth(i, PAPER)) + word(i.t, 0, -38, 10, over(i)),
  hang: (i) => p('M-10 -16L0 -26L10 -16', 'none', INK, 1.8) + box(-(i.w || 48) / 2, -16, i.w || 48, 24, 4, cloth(i, PAPER)) + word(i.t, 0, 1, 12, over(i)),
  arrow: (i) => p('M-22 -8H12L24 0L12 8H-22z', cloth(i, GOLD)) + (i.t ? word(i.t, -3, 3.5, 9) : ''),
  flag: (i, t) => p('M0 0V-54', 'none', INK, 3.2) + p(`M0 -54Q12 ${n(-60 + Math.sin(t * 5) * 3)} 22 -53T40 -52V-34Q30 ${n(-30 + Math.sin(t * 5) * 3)} 20 -36T0 -35z`, cloth(i, GOLD)),
  tri: (i) => [['#e98a1c', -54], ['#fff', -47], ['#1d7a45', -40]].map(([c, y]) => box(0, (y as number) * 1, 42, 7, 0, c as string, 'none')).join('') + dot(21, -43.5, 2.6, 'none', '#1d3a7a', 1.2) + p('M0 0V-58', 'none', INK, 3.2) + (i.v ? '' : ''),
  house: (i) => box(-15, -26, 30, 26, 1, cloth(i, SOFT)) + p('M-20 -25L0 -42L20 -25z', TEAL) + box(-5, -14, 10, 14, 1, i.v > 0.5 ? GOLD : INK, INK, 1.6),
  tower: (i) => box(-(i.w || 18) / 2, -(i.h || 50), i.w || 18, i.h || 50, 1, cloth(i, TEAL), INK, 1.8) + Array.from({ length: Math.floor((i.h || 50) / 12) }, (_, j) => [0, 1].map((c) => box(-5 + c * 7, -(i.h || 50) + 5 + j * 12, 3.6, 5, 0.5, i.v * 12 > (j * 2 + c * 5) % 11 ? GOLD : NIGHT, 'none')).join('')).join(''),
  tree: (i) => p('M0 0V-26', 'none', INK, 4) + dot(0, -38, 17 * (i.v || 1), cloth(i, TEAL), INK),
  pine: (i) => p('M0 0V-8', 'none', INK, 4) + p('M-18 -8H18L8 -24H13L0 -46L-13 -24H-8z', cloth(i, TEAL)),
  plant: (i) => p(`M0 0Q${n(4 * i.v)} ${n(-18 * i.v)} 0 ${n(-36 * i.v)}`, 'none', TEAL, 3) + (i.v > 0.35 ? at(1, -14 * i.v, p('M0 0Q10 -10 18 -4Q10 4 0 0z', TEAL), 0, Math.min(1, i.v * 1.3 - 0.3)) : '') + (i.v > 0.6 ? at(1, -24 * i.v, p('M0 0Q-10 -10 -18 -4Q-10 4 0 0z', TEAL), 0, i.v) : '') + (i.v > 0.85 ? at(0, -36 * i.v, gold(GOLD, 1.1)) : ''),
  pot: () => p('M-13 -14h26l-4 14h-18z', SOFT) + box(-15, -18, 30, 5, 1.5, TEAL),
  can2: () => p('M-10 -7h18v16h-18zM8 2L20 -8M-10 -3a7 7 0 0 0 0 10', SOFT, INK, 2.4),
  hill: (i) => `<path d="M-130 0Q-60 ${-(i.h || 40)} 0 ${-(i.h || 40) * 0.6}T130 0z" fill="${cloth(i, SOFT)}"/>`,
  peak: (i) => p(`M${-(i.w || 60) / 2} 0L0 ${-(i.h || 60)}L${(i.w || 60) / 2} 0z`, cloth(i, TEAL)) + (i.v > 0.02 ? p(`M${n(-(i.w || 60) * 0.15 * i.v)} ${n(-(i.h || 60) * (1 - 0.3 * i.v))}L0 ${-(i.h || 60)}L${n((i.w || 60) * 0.15 * i.v)} ${n(-(i.h || 60) * (1 - 0.3 * i.v))}z`, '#fff', 'none') : ''),
  cloud: (i) => `<path d="M-24 8a10 10 0 0 1 4 -18a14 14 0 0 1 26 -3a11 11 0 0 1 16 10a8 8 0 0 1 -2 11z" fill="${cloth(i, SOFT)}" stroke="${INK}" stroke-width="2"/>`,
  sun: (i) => dot(0, 0, 13, GOLD) + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => at(0, 0, p('M0 -18v-6', 'none', GOLD, 3), a + i.v * 90)).join(''),
  moon: (i) => `<path d="M6 -13A14 14 0 1 0 6 13A${n(10 + i.v * 4)} ${n(10 + i.v * 4)} 0 1 1 6 -13z" fill="${cloth(i, GOLD)}"/>`,
  star: (i, t) => star((i.w || 5) * (0.85 + 0.15 * Math.sin(t * 3 + i.x)), cloth(i, GOLD)),
  drop: (i) => p('M0 -6Q5 1 0 4Q-5 1 0 -6z', cloth(i, TEAL), 'none'),
  flake: (i) => dot(0, 0, i.w || 2.4, cloth(i, '#fff'), TEAL, 0.8),
  sky: (i) => `<rect x="-140" y="-100" width="280" height="200" fill="${cloth(i, NIGHT)}"/>`,
  floor: (i) => `<rect x="-140" y="0" width="280" height="60" fill="${cloth(i, SOFT)}"/>`,
  water: (i, t) => { let d = 'M-130 0'; for (let x = -130; x <= 130; x += 10) d += `L${x} ${n(Math.sin(x * 0.09 + t * 2.4) * (i.h || 3))}`; return `<path d="${d}V70H-130z" fill="${cloth(i, TEAL)}"/>` },
  aurora: (i, t) => [0, 1, 2].map((j) => `<g transform="translate(0 ${j * 13 - 10})" opacity="${0.75 - j * 0.18}">${wave(230, 11 + j * 4, t * (0.9 + j * 0.3) + j, j === 1 ? GOLD : '#4fb3a9', 5)}</g>`).join('') + (i.v ? '' : ''),

  // ---- stage and play
  curtain: (i) => [-1, 1].map((s) => `<rect x="${n(s < 0 ? -122 - i.v * 104 : 0 + i.v * 104)}" y="-80" width="122" height="170" fill="${TEAL}"/>` + [0.25, 0.5, 0.75].map((f) => `<path d="M${n((s < 0 ? -122 - i.v * 104 : i.v * 104) + 122 * f)} -80v170" stroke="${NIGHT}" stroke-width="1.6" opacity=".5"/>`).join('')).join(''),
  spot: (i) => `<path d="M0 0L${n(-34 * i.v)} ${i.h || 110}H${n(34 * i.v)}z" fill="${GOLD}" opacity=".34"/>` + p('M-8 -6h16l3 9h-22z', INK),
  beam: (i) => `<path d="M0 0L${i.w || 100} ${n(-24 * i.v)}V${n(24 * i.v)}z" fill="${GOLD}" opacity=".4"/>`,
  torch: () => p('M-14 -4h14l7 -5v18l-7 -5h-14z', TEAL),
  lantern: () => p('M-9 -11h18l3 18h-24z', GOLD) + p('M-12 7h24M-9 -11h18', 'none', INK, 2.6),
  lamp: (i) => (i.v > 0.05 ? `<path d="M-12 -48L-36 0H36L12 -48z" fill="${GOLD}" opacity="${n(0.3 * i.v)}"/>` : '') + p('M0 0V-52M-12 0h24', 'none', INK, 3) + p('M-9 -62h18l6 14h-30z', i.v > 0.5 ? GOLD : TEAL),
  bulb: (i) => dot(0, -6, 11, i.v > 0.5 ? GOLD : PAPER, INK) + p('M-5 5h10M-4 10h8', 'none', INK, 3) + (i.v > 0.5 ? [-60, -25, 25, 60].map((a) => at(0, -6, p('M0 -16v-6', 'none', GOLD, 3), a)).join('') : ''),
  candle: (i, t) => p('M-12 4Q0 14 12 4z', TEAL) + (i.v > 0.5 ? at(0, 2, `<path d="M0 -13Q6 -4 0 0Q-6 -4 0 -13z" fill="${GOLD}"/>`, Math.sin(t * 8 + i.x) * 6) : ''),
  hat: (i) => i.t === 'hard' ? p('M-20 4H20M-16 4A16 15 0 0 1 16 4z', GOLD, INK, 3)
    : i.t === 'top' ? p('M-20 6H20M-12 6V-16H12V6z', INK, INK, 4) + p('M-12 0h24', 'none', GOLD, 4)
    : i.t === 'cap' ? p('M-15 4A15 13 0 0 1 15 4zM13 4H27', TEAL, INK, 3)
    : i.t === 'chef' ? p('M-12 6V-4Q-20 -6 -16 -13T-3 -17T12 -15T14 -4V6z', '#fff')
    : i.t === 'crown' ? p('M-15 6V-10L-7 -2L0 -13L7 -2L15 -10V6z', GOLD)
    : i.t === 'party' ? p('M-11 6L0 -20L11 6z', GOLD) + dot(0, -21, 3, TEAL)
    : i.t === 'bowl' ? p('M-19 6A19 17 0 0 1 19 6z', TEAL) + p('M-19 6h38M0 -11v-3', 'none', INK, 3)
    : p('M-17 5H17M-11 5Q-11 -11 0 -11T11 5z', TEAL, INK, 3),
  shades: () => p('M-22 -5H22', 'none', '#000', 3) + box(-21, -6, 19, 13, 5, '#02181c', '#02181c') + box(2, -6, 19, 13, 5, '#02181c', '#02181c') + p('M-17 -2l5 5M6 -2l5 5', 'none', '#7fa3a6', 1.6),
  moustache: () => p('M0 0Q-5 -6 -12 -2Q-17 1 -20 -4Q-19 8 -9 6Q-3 5 0 1Q3 5 9 6Q19 8 20 -4Q17 1 12 -2Q5 -6 0 0z', GOLD, '#03191d', 1.6),
  hand: () => p('M-8 46V10Q-8 4 -8 -8a3.6 3.6 0 0 1 7 0V-14a3.6 3.6 0 0 1 7 0v5a3.6 3.6 0 0 1 7 1V2a3.4 3.4 0 0 1 6 2V14Q18 24 12 28V46z', PAPER),
  watch: (i) => p('M-8 46V10Q-8 4 -8 -8a3.6 3.6 0 0 1 7 0V-14a3.6 3.6 0 0 1 7 0v5a3.6 3.6 0 0 1 7 1V2a3.4 3.4 0 0 1 6 2V14Q18 24 12 28V46z', PAPER) + box(-11, 30, 26, 8, 2, TEAL) + dot(2, 34, 11, PAPER, INK, 2.8) + at(2, 34, p('M0 0V-7', 'none', INK, 2), i.v * 360) + at(2, 34, p('M0 0V-4.6', 'none', GOLD, 2.6), 60 + i.v * 30),
  ball: (i) => dot(0, 0, i.w || 7, cloth(i, GOLD), INK) + p(`M${-(i.w || 7) * 0.6} 0Q0 ${-(i.w || 7) * 0.5} ${(i.w || 7) * 0.6} 0`, 'none', INK, 1.4),
  paddle: (i) => dot(0, -5, 10, cloth(i, TEAL), INK) + p('M0 5v10', 'none', INK, 4.4),
  hoop: (i) => `<ellipse rx="${i.w || 36}" ry="8" fill="none" stroke="${cloth(i, GOLD)}" stroke-width="4"/>`,
  rope: (i) => p(`M${-(i.w || 60)} 0Q0 ${n(i.v)} ${i.w || 60} 0`, 'none', cloth(i, TEAL), 3),
  pole: (i) => p(`M0 0V${-(i.h || 50)}`, 'none', cloth(i, INK), i.w || 4),
  rod: (i) => p(`M${-(i.w || 60) / 2} 0h${i.w || 60}`, 'none', cloth(i, INK), i.h || 4),
  plate: () => `<ellipse rx="17" ry="4.6" fill="${PAPER}" stroke="${INK}" stroke-width="2.2"/><ellipse rx="8" ry="1.8" fill="${SOFT}"/>`,
  spring: (i) => { const h = 10 + i.v * 34; let d = 'M-8 0'; for (let j = 1; j <= 6; j++) d += `L${j % 2 ? 8 : -8} ${n(-(h * j) / 6)}`; return p(d, 'none', TEAL, 3) },
  boat: (i) => p('M-26 0H26L18 12H-18z', cloth(i, TEAL)) + p('M0 0V-34', 'none', INK, 3) + p('M3 -33L22 -5H3zM-3 -26L-16 -5H-3z', PAPER),
  raft: () => [-18, -6, 6, 18].map((x) => dot(x, 0, 6, SOFT, INK)).join('') + p('M-24 -6h48', 'none', INK, 3),
  wing: () => p('M0 0L-10 -20L-2 -20L14 0z', TEAL),
  bottle: (i) => p('M-5 -18h10v7q5 3 5 9v18h-20v-18q0 -6 5 -9z', 'rgba(127,190,186,.55)') + (i.v > 0.5 ? box(-5, -3, 10, 14, 1) : '') + p('M-4 -20h8', 'none', INK, 4),
  umbrella: (i) => p('M0 -4V26Q0 32 -6 30', 'none', INK, 3) + p(`M${n(-30 * i.v - 4)} 0Q0 ${n(-34)} ${n(30 * i.v + 4)} 0Q0 ${n(-8 * i.v)} ${n(-30 * i.v - 4)} 0z`, cloth(i, TEAL)),
  tent: (i) => p(`M-32 0L0 ${n(-44 * i.v)}L32 0z`, TEAL) + p(`M-9 0L0 ${n(-30 * i.v)}L9 0z`, i.c === 'lit' ? GOLD : NIGHT),
  cup: (i) => p('M-9 -8h18v10q0 7 -9 7t-9 -7z', cloth(i, PAPER)) + p('M9 -5a5 5 0 0 1 0 9'),
  steam: (_i, t) => [-5, 0, 5].map((x, j) => p(`M${x} 0Q${n(x + Math.sin(t * 4 + j) * 4)} -6 ${x} -12`, 'none', TEAL, 1.8)).join(''),
  battery: (i) => box(-20, -10, 38, 20, 4) + box(18, -4, 4, 8, 1, INK) + (i.v > 0.02 ? box(-17, -7, 32 * i.v, 14, 2, i.v > 0.3 ? TEAL : GOLD, 'none') : ''),
  zed: (i) => word('z', 0, 4, i.w || 13),
  note: (i) => p('M-2 8V-9L8 -12V4', 'none', cloth(i, INK), 2.6) + dot(-5, 8, 4, cloth(i, INK)) + dot(5, 4, 4, cloth(i, INK)),
  puff: (i) => dot(-5, 2, 6, cloth(i, SOFT)) + dot(4, 1, 7, cloth(i, SOFT)) + dot(0, -4, 6, cloth(i, SOFT)),
  spark: (i) => star(i.w || 9, cloth(i, GOLD)),
  bird: (i, t) => p('M-12 2Q-8 -8 2 -7Q10 -8 11 -1L17 1L11 3Q8 10 -2 9Q-8 9 -16 5z', cloth(i, TEAL)) + dot(7, -2, 1.6, '#fff') + at(-2, 0, p('M0 0Q-8 -14 -14 -10Q-10 -2 0 4z', SOFT), i.v ? Math.sin(t * 22) * 40 : 0) + p('M-1 9v5M4 9v5', 'none', INK, 1.8),
  fly: (_i, t) => `<ellipse cx="-3" cy="-4" rx="5" ry="${n(3 + Math.sin(t * 60) * 1.6)}" fill="${SOFT}"/><ellipse cx="4" cy="-4" rx="5" ry="${n(3 + Math.sin(t * 60) * 1.6)}" fill="${SOFT}"/>` + dot(0, 0, 3.4, INK),
  snail: (i) => p('M-14 8H12Q18 8 18 0L20 -6M16 0L14 -6', 'none', INK, 3) + dot(-2, -1, 10, cloth(i, GOLD), INK) + p('M-2 -1a4 4 0 1 1 4 4', 'none', INK, 2),
  whale: (_i, t) => p('M-58 0Q-50 -26 -6 -26Q40 -24 52 2Q58 -14 72 -14Q66 2 72 12Q58 12 50 8Q30 22 -10 20Q-50 18 -58 0z', TEAL, '#4fb3a9', 2) + dot(-38, -4, 2.6, '#fff') + p('M-56 6Q-40 12 -22 10', 'none', '#4fb3a9', 2) + at(-30, -26, p(`M0 0V${n(-10 - Math.sin(t * 3) * 4)}M0 -10Q-8 -18 -12 -10M0 -10Q8 -18 12 -10`, 'none', '#4fb3a9', 2)),
  magnet: () => p('M-12 12V-2A12 12 0 0 1 12 -2V12H5V-2A5 5 0 0 0 -5 -2V12z', TEAL) + p('M-12 8h7M5 8h7', 'none', GOLD, 5),
  roller: () => box(-14, -5, 28, 10, 3, GOLD) + p('M14 0h5v12H0v8', 'none', INK, 3),
  broom: () => p('M0 -34V6', 'none', INK, 3) + p('M-9 6h18l4 14h-26z', GOLD),
  trolley: () => box(-24, -6, 48, 8, 2, TEAL) + dot(-14, 8, 5, INK) + dot(14, 8, 5, INK),
  carriage: (i) => box(-22, -16, 44, 24, 5, cloth(i, TEAL)) + [-12, 2].map((x) => box(x, -11, 10, 9, 1.5, i.v > 0.5 ? GOLD : PAPER, INK, 1.4)).join('') + dot(-12, 10, 5, INK) + dot(12, 10, 5, INK),
  car: (i) => p('M-28 6V-4Q-28 -8 -20 -9L-12 -20H10L20 -9Q28 -8 28 -2V6z', cloth(i, TEAL)) + p('M-9 -17H-1V-9H-15zM3 -17H8L14 -9H3z', PAPER, INK, 1.4) + dot(-15, 7, 6.5, INK, PAPER) + dot(15, 7, 6.5, INK, PAPER),
  cannon: () => at(0, -10, p('M-18 -11H24V11H-18Q-26 0 -18 -11z', TEAL), -38) + dot(-2, 0, 10, GOLD, INK),
  strings: (i) => [-14, 14].map((x) => p(`M${x} 0V${-(i.h || 100)}`, 'none', INK, 1.4)).join(''),
  kite: (i) => p('M0 -18L13 0L0 20L-13 0z', cloth(i, GOLD)) + p('M0 -18V20M-13 0H13', 'none', INK, 1.4),
  gear: (i) => at(0, 0, Array.from({ length: 8 }, (_, j) => at(0, 0, box(-3.5, -(i.w || 18) - 5, 7, 8, 1, TEAL, INK, 1.8), j * 45)).join('') + dot(0, 0, i.w || 18, TEAL, INK) + dot(0, 0, 5, PAPER, INK), i.v * 360),
  frame: (i) => box(-(i.w || 44) / 2, -(i.h || 36) / 2, i.w || 44, i.h || 36, 2, PAPER, GOLD, 5) + (i.t ? word(i.t, 0, 5, 14) : ''),
  face: (i) => at(0, 0, box(-27, -22, 54, 44, 17, 'var(--vavo-head, #062a30)', 'none') + (i.t === 'happy' ? p('M-18 2L-11.5 -6L-5 2M5 2L11.5 -6L18 2', 'none', '#fff', 3.8) : i.t === 'sleep' ? p('M-17 0h11M6 0h11', 'none', '#fff', 3.8) : `<ellipse cx="-11.5" cy="-2" rx="9.4" ry="10.4" fill="#fff"/><ellipse cx="11.5" cy="-2" rx="9.4" ry="10.4" fill="#fff"/>` + at(-11.5, -2, gold('#062a30', 0.7), 180) + at(11.5, -2, gold(GOLD, 0.7))), 0, i.w || 1),
  globe: (i) => dot(0, 0, 26, 'rgba(160,210,206,.35)', INK, 2.6) + p('M-22 20H22L26 32H-26z', TEAL) + (i.v ? '' : ''),
  trophy: () => p('M-10 -16H10V-6Q10 4 0 5Q-10 4 -10 -6zM0 5v8M-8 14H8M-10 -13H-17Q-17 -2 -8 -1M10 -13H17Q17 -2 8 -1', GOLD),
  machine: (i) => box(-24, -64, 48, 64, 4, TEAL) + box(-18, -58, 26, 38, 2, PAPER) + box(12, -50, 7, 12, 1, GOLD) + box(-16, -14, 32, 9, 2, NIGHT) + (i.v ? '' : ''),
  wheel: (i) => at(0, 0, dot(0, 0, i.w || 24, 'none', INK, 4) + [0, 60, 120].map((a) => at(0, 0, p(`M${-(i.w || 24)} 0H${i.w || 24}`, 'none', INK, 2), a)).join('') + dot(0, 0, 5, GOLD, INK), i.v * 360),
  ladder: (i) => p(`M-9 0V${-(i.h || 80)}M9 0V${-(i.h || 80)}` + Array.from({ length: Math.floor((i.h || 80) / 12) }, (_, j) => `M-9 ${-8 - j * 12}H9`).join(''), 'none', INK, 2.8),
  stool: () => p('M-14 -20H14M-9 -20L-13 0M9 -20L13 0', 'none', INK, 4),
  chair: (i) => p('M-11 0V-18H11V0M-11 -18V-42', 'none', cloth(i, TEAL), 4.4),
  table: (i) => p(`M${-(i.w || 70) / 2} -26h${i.w || 70}M${-(i.w || 70) / 2 + 6} -26V0M${(i.w || 70) / 2 - 6} -26V0`, 'none', INK, 4),
  bin: () => p('M-11 -26H11L8 0H-8z', SOFT) + p('M-4 -20L-3 -5M4 -20L3 -5', 'none', INK, 1.6),
  box3: (i) => box(-(i.w || 24) / 2, -(i.h || 24) / 2, i.w || 24, i.h || 24, 2, cloth(i, GOLD)) + p(`M0 ${-(i.h || 24) / 2}V${(i.h || 24) / 2}`, 'none', INK, 1.6),
  ribbon: (i) => i.v < 0.5 ? p('M-60 0H60', 'none', GOLD, 7) : p(`M-60 0H-8L-14 ${n(30 * i.v)}M60 0H8L14 ${n(30 * i.v)}`, 'none', GOLD, 7),
  slate: (i) => box(-20, -8, 40, 24, 2, INK) + at(-20, -9, box(0, -7, 40, 7, 1, PAPER) + p('M6 -7l-4 7M16 -7l-4 7M26 -7l-4 7M36 -7l-4 7', 'none', INK, 3), -30 * i.v),
  mirror: () => `<ellipse cy="-34" rx="22" ry="32" fill="rgba(170,215,212,.5)" stroke="${GOLD}" stroke-width="4"/>` + p('M-12 0H12M0 -2V0', 'none', INK, 4),
  camera: (i) => p('M0 -20L-14 10M0 -20L14 10M0 -20V10', 'none', INK, 3) + box(-16, -44, 32, 24, 3, TEAL) + dot(0, -32, 8, PAPER, INK) + (i.v > 0.5 ? star(40, '#fff3c0') : ''),
  bell: (i) => at(0, -12, p('M-12 18Q-9 14 -9 4Q-9 -8 0 -8T9 4Q9 14 12 18z', GOLD) + dot(0, 21, 3, INK), i.v * 24),
  cone: () => p('M-10 8L0 -14L10 8z', GOLD) + p('M-14 8H14M-6 -1H6', 'none', INK, 2.6),
} satisfies Record<string, (i: Item, time: number) => string>

export type PropName = keyof typeof draw
export const PROPS = draw as Record<PropName, (i: Item, time: number) => string>
