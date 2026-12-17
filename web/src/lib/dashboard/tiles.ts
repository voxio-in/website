// The nature picture an agent without a face gets, chosen by its key so it never changes.

const TILES = ['dahlia', 'drops', 'yellowflower', 'frond', 'goldriver', 'agave', 'greenwave', 'ridges', 'daisy', 'river', 'rose', 'forestroad', 'smallflower', 'darkleaves', 'docsphone', 'docswatch']

/** The tile that stays with an agent. A public page gets this instead of the key. */
export const tileOf = (key: string) => {
  let n = 0
  for (const c of key) n = (n * 31 + c.charCodeAt(0)) >>> 0
  return TILES[n % TILES.length]!
}
