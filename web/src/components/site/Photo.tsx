import { photo, type BandName, type TileName } from '#/lib/photos'

/** A nature picture beside words. It is decoration, so screen readers skip it. */
export default function Photo({ name, sizes = '(max-width: 640px) 100vw, 400px' }: { name: TileName; sizes?: string }) {
  return <span className="vx-photo" aria-hidden="true"><img {...photo(name)} sizes={sizes} alt="" loading="lazy" decoding="async" /></span>
}

/** A picture from edge to edge between two sections. */
export function Band({ name }: { name: BandName }) {
  return <div className="vx-band" aria-hidden="true"><img {...photo(name)} sizes="100vw" alt="" loading="lazy" decoding="async" /></div>
}
