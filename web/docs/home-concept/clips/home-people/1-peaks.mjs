// node 1-peaks.mjs <who>...: a still of each movement at its fullest, made from <who>/rest.png (the last picture of their way in).
import fs from 'fs'
import { edit } from './v1080.mjs'
import { PEOPLE } from './people.mjs'
import { queue } from './queue.mjs'

const jobs = process.argv.slice(2).flatMap((n) => Object.entries(PEOPLE[n].moves).map(([m, v]) => {
  const out = `${n}/${m}.png`
  return { out, run: () => edit([`${n}/rest.png`], out, `The same moment a little later: ${v.peak} Everything else stays identical to this picture: ${PEOPLE[n].same}, same camera position and framing. ${PEOPLE[n].his[0].toUpperCase() + PEOPLE[n].his.slice(1)} whole face stays visible, nothing in front of the mouth, mouth closed. Real hands with five fingers. Photorealistic, no other people, no text.`) }
}))
await queue(jobs.filter((j) => !fs.existsSync(j.out)), 2)
