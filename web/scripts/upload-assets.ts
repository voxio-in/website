// npm run assets:upload : copies public/assets to the site's own R2 bucket (R2_SITE_BUCKET, voxio-site
// unless set). Never the agents' bucket: that one holds call recordings and stays private.

import { readFileSync, readdirSync } from 'node:fs'
import { extname, join } from 'node:path'

const bucket = process.env.R2_SITE_BUCKET || 'voxio-site'
if (bucket === process.env.R2_BUCKET) throw new Error('R2_SITE_BUCKET is the agents’ bucket, which holds call recordings. Use another one.')
// Read by r2.server when it loads, so it is set first.
process.env.R2_BUCKET = bucket
const { putObject } = await import('../src/server/r2.server.ts')

const TYPE: Record<string, string> = { '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.jpg': 'image/jpeg' }
const root = join(import.meta.dirname, '../../public/assets')
// Logos of clients who have not agreed in writing to be shown. The bucket is for the public, so they stay out.
const HELD = ['MSF.png', 'yellow-ribbon.png', 'agency-for-integrated-care.png', 'echobotics.svg', 'silver-wings-xr-logo.png', 'voxa.png', 'straits-interactive.png']
const files = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter((f) => TYPE[extname(f)] && !HELD.includes(f))
let done = 0
for (let i = 0; i < files.length; i += 8) {
  await Promise.all(files.slice(i, i + 8).map(async (f) => {
    // A week, because a replaced photo keeps its name.
    await putObject(`assets/${f.replaceAll('\\', '/')}`, readFileSync(join(root, f)), TYPE[extname(f)]!, 'public, max-age=604800')
    done++
  }))
}
console.log(`${done} of ${files.length} files are in ${bucket}`)
