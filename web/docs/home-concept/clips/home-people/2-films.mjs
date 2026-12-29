// node 2-films.mjs <who>...: the 4 s resting clip, and each movement in two halves (rest to peak, peak to rest).
import fs from 'fs'
import { clip } from './v1080.mjs'
import { PEOPLE } from './people.mjs'
import { queue } from './queue.mjs'

const jobs = process.argv.slice(2).flatMap((n) => {
  const p = PEOPLE[n], rest = `${n}/rest.png`
  const K = ` The camera is completely still, the room and chair never move. ONE single smooth natural movement with real weight, no back-and-forth. Mouth closed, no speaking, ${p.his} whole face visible all the time and nothing in front of ${p.his} mouth. Exactly the ${p.same}, throughout. The last frame matches the second picture exactly. ${p.he} is the only person in the room. Photorealistic, one continuous take, no cuts, no dissolve, no text, no visual effects.`
  const film = (out, a, b, text, secs, after) => ({ out, after, run: () => clip(a, b, out, text + K, secs) })
  return [
    film(`${n}/main-raw.mp4`, rest, rest, p.rest, 4),
    ...Object.entries(p.moves).flatMap(([m, v]) => [film(`${n}/${m}-up.mp4`, rest, `${n}/${m}.png`, v.up, 3, `${n}/${m}.png`), film(`${n}/${m}-down.mp4`, `${n}/${m}.png`, rest, v.down, 3, `${n}/${m}.png`)]),
  ]
})
await queue(jobs.filter((j) => !fs.existsSync(j.out)), 3)
