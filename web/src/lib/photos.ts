// Every nature photo on the site. Each one is used in one place only (but for log in and sign up,
// which borrow two), and is the art, never a
// backdrop for an avatar or a demo. They share one look, dark cyan green with gold, made by
// scripts/photos.py: put any new photo through it. All are CC0 originals; sources are in docs/photos.md.
// Files: public/assets/nature/<name>-<width>.webp.

import { asset } from '#/lib/asset'

/** Photos that fill the screen, and the part of each to keep in view. */
export const SCENES = {
  cloudline: '50% 40%',   // Home
  mistforest: '50% 60%',  // Home, SIT
  goldpeaks: '50% 40%',   // Home, end
  monstera: '50% 50%',    // Avatars, log in
  fern: '50% 50%',        // Avatars, end
  seasunset: '50% 50%',   // Phone agent
  slope: '50% 60%',       // Phone agent, 400 ms
  grasses: '70% 60%',     // Phone agent, end
  milkyway: '50% 90%',    // Website helper
  darkridge: '50% 40%',   // Website helper, end
  goldmist: '60% 60%',    // Customers
  hill: '50% 60%',        // Customers, end; sign up
  wheat: '50% 60%',       // Pricing
  goldroad: '50% 60%',    // Pricing, end
  stars: '50% 70%',       // About, end
  leaves: '40% 40%',      // Contact
  desert: '40% 80%',      // Page not found
} as const
export type SceneName = keyof typeof SCENES

/** A long strip between two sections: Customers, About. */
const BANDS = ['sunflowers', 'pines'] as const
export type BandName = (typeof BANDS)[number]

/** Smaller pictures beside words. */
export type TileName =
  | 'agave' | 'daisy' | 'drops'               // Home, uses
  | 'ridges' | 'greenwave'                    // Home, other products
  | 'frond' | 'yellowflower' | 'goldriver'    // Avatars, steps
  | 'forestroad' | 'smallflower' | 'river'    // Website helper, limits
  | 'dahlia' | 'darkleaves' | 'rose'          // Pricing, what is included
  | 'docsstart' | 'docsbuild' | 'docssite' | 'docsphone' | 'docswatch' | 'docscode' | 'docshelp'   // Docs, one for each area

const WIDE = [960, 1920, 3200]
const SMALL = [640, 1280]

export function photo(name: SceneName | BandName | TileName) {
  const widths = name in SCENES || (BANDS as readonly string[]).includes(name) ? WIDE : SMALL
  const url = (w: number) => asset(`/assets/nature/${name}-${w}.webp`)
  return { src: url(widths[1]!), srcSet: widths.map((w) => `${url(w)} ${w}w`).join(', ') }
}
