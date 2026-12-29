// VAvo's head, the one drawing of him. The pupils are one shape: pointing down it reads V,
// pointing up it reads A, and the gold A is also his hand and the cursor.

export const DART = 'M0 -7.5L6.6 6.5L0 1.6L-6.6 6.5z'

export type HeadPose = {
  /** Where the eyes look, -1 to 1. */
  lx: number; ly: number
  /** 0 open, 1 shut. `squint` closes only the left eye, a negative one only the gold eye. */
  blink: number; squint: number
  wide: number
  /** Turn of the gold pupil and of the dark one. */
  arot: number; vrot: number
  face: 'eyes' | 'happy' | 'sleep'
  /** False while the gold eye is out of the head. */
  gold: boolean
}

export function head(p: HeadPose): string {
  const line = (d: string) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>`
  // A pupil that travels past the edge of its eye is out of sight, not on his cheek.
  const far = Math.max(0, Math.min(1, (2.2 - Math.abs(p.ly)) / 0.6))
  const eye = (x: number, rot: number, fill: string, shut: number, gone: boolean) => {
    const open = Math.max(0.06, (1 - p.blink) * (1 - Math.max(0, shut)))
    return (
      `<ellipse cx="${x}" cy="-2" rx="${9.4 * p.wide}" ry="${10.4 * p.wide * open}" fill="${gone ? '#0b1d21' : '#fff'}"${gone ? ' stroke="#7fa3a6"' : ''}/>` +
      (gone ? '' : `<g${far < 1 ? ` opacity="${far.toFixed(2)}"` : ''} transform="translate(${(x + p.lx * 2.6).toFixed(2)} ${(-2 + p.ly * 2.8).toFixed(2)}) scale(.7 ${(0.7 * open).toFixed(3)}) rotate(${rot.toFixed(1)})"><path d="${DART}" fill="${fill}" stroke="#03191d" stroke-width="1.9" stroke-linejoin="round"/></g>`)
    )
  }
  const face =
    p.face === 'happy' && p.gold ? line('M-18 2L-11.5 -6L-5 2') + line('M5 2L11.5 -6L18 2')
    : p.face === 'sleep' && p.gold ? line('M-17 0h11') + line('M6 0h11')
    : eye(-11.5, 180 + p.vrot, '#062a30', p.squint, false) + eye(11.5, p.arot, '#ffc814', -p.squint, !p.gold)
  return `<rect x="-27" y="-22" width="54" height="44" rx="17" fill="var(--vavo-head, #062a30)"/>${face}`
}

/** His resting face, standing at home on the stage: what shows before anything moves. */
export const RESTING = `<g transform="translate(120 106)">${head({ lx: 0, ly: 0, blink: 0, squint: 0, wide: 1, arot: 0, vrot: 0, face: 'eyes', gold: true })}</g>`
