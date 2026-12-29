// Uploads one person's clips and creates their Home workflow, or updates it when it exists.
// Usage: node scripts/home-flows/create.mjs sarah <folder with sarah_<clip>.mp4>
//   Only clips without an id in <who>.faces.json are uploaded. A new flow's key goes straight into .env as
//   VOXIO_FLOW_API_KEY_HOME_<WHO>; it is never printed. Needs VOXIO_USER_KEY.
import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import { Voxio } from 'voxioagent/server'

const [who, folder] = process.argv.slice(2)
const { buildFlow, CLIPS } = await import(`./${who}.mjs`)
const secretKey = process.env.VOXIO_USER_KEY || process.env.VOXIO_USER_API_KEY
if (!secretKey) throw new Error('VOXIO_USER_KEY is missing in .env')
const voxio = new Voxio({ secretKey, environment: 'gpu', timeoutMs: 15 * 60_000 })

const store = new URL(`./${who}.faces.json`, import.meta.url)
const ids = fs.existsSync(store) ? JSON.parse(fs.readFileSync(store, 'utf8')) : {}
const missing = Object.keys(CLIPS).filter((label) => !ids[label])
if (missing.length && !folder) throw new Error(`Pass the folder with the clips: ${missing.join(', ')}`)

await Promise.all(missing.map(async (label) => {
  const fileName = `${who}_${label}.mp4`
  const bytes = new Uint8Array(fs.readFileSync(path.join(folder, fileName)))
  const { count } = await voxio.faces.preview(bytes, { fileName, detector: 's3fd' })
  if (count < 1) throw new Error(`${fileName}: no face found`)
  const up = await voxio.faces.upload(bytes, { fileName, detector: 's3fd', boxIndex: 0 })
  ids[label] = up.uuid
  fs.writeFileSync(store, JSON.stringify(ids, null, 2) + '\n')
  console.log(`${label}: ${up.uuid} (${up.frames} frames)`)
}))

const flow = { ...buildFlow(), faces: Object.entries(CLIPS).map(([label, usage]) => ({ uuid: ids[label], label, usage })), transitions: [] }
const name = `VOXIO_FLOW_API_KEY_HOME_${who.toUpperCase()}`
if (process.env[name]) {
  await voxio.flows.update(process.env[name], flow)
  console.log(`"${flow.name}" updated`)
} else {
  const { flowKey } = await voxio.flows.create(flow)
  const env = fs.readFileSync('.env', 'utf8')
  fs.writeFileSync('.env', `${env}${env.endsWith('\n') ? '' : '\n'}${name}=${flowKey}\n`)
  console.log(`"${flow.name}" created, key saved in .env as ${name}`)
}
