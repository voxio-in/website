// SFBC report 5 (2 Dec voice tests): config for the four fixes. Prompts, rubrics, STT and agents are NOT touched.
//
//   node --experimental-strip-types scripts/sfbc/apply-report5.mts            dry run: prints before/after
//   node --experimental-strip-types scripts/sfbc/apply-report5.mts --apply    writes (backup saved first)
//   node --experimental-strip-types scripts/sfbc/apply-report5.mts --restore <backup.json>
//
// Per live Soniox flow of each case, flow runtime only:
//   inactivity-metadata.time-period 20      (was 1000: read as seconds, so the idle prompt came after ~17 min)
//   turn-guard (merged into what is there; the backend ignores these keys until the report-5 update is deployed):
//     drop-words        fillers removed from a turn; a turn of only fillers is not sent   (ええと umm, あの er …)
//     hold-words        a lone backchannel waits and goes out with the next words          (うん yeah)
//     open-ending-ms    2000 ms of silence when the words end in a particle / 、 / filler (が, に, や …)
//     keep-floor-speech words said while her reply is generating are kept, sent after she finishes
//   はい (yes) stays in the nodes' ignore-words only (barge-in), never dropped or held.
import { PrismaClient } from '@prisma/client'
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs'

const FLOWS: Record<string, 'aya' | 'koga'> = { '564c35': 'aya', adc05e: 'aya', de772a: 'koga', c6709e: 'koga' }

const IDLE_SECONDS = 20
const TURN_GUARD = {
  'drop-words': ['ええと', 'えーと', 'えっと', 'えと', 'えー', 'え', 'あー', 'あの', 'あのー', 'うーん', 'んー'],
  'hold-words': ['うん', 'うんうん'],
  'open-ending-ms': 2000,
  'keep-floor-speech': true,
}

const db = new PrismaClient()
const args = process.argv.slice(2)

if (args[0] === '--restore') {
  const backup = JSON.parse(readFileSync(args[1], 'utf8'))
  for (const b of backup) {
    await db.flow.update({ where: { id: b.flowId }, data: { runtime: b.runtime } })
    console.log(`restored …${b.flowId.slice(-6)}`)
  }
  await db.$disconnect()
  process.exit(0)
}

const apply = args.includes('--apply')
const backup: any[] = []
const plan: (() => Promise<unknown>)[] = []

for (const [end, kase] of Object.entries(FLOWS)) {
  const flow = await db.flow.findFirst({ where: { id: { endsWith: end } } })
  if (!flow) throw new Error(`flow …${end} not found`)
  const runtime: any = flow.runtime ?? {}
  if (runtime.deleted_at) { console.log(`skip …${end}: deleted`); continue }
  if (flow.processType !== 'speech-native') throw new Error(`…${end} is not speech-native`)

  backup.push({ flowId: flow.id, runtime })

  const next = {
    ...runtime,
    'inactivity-metadata': { ...(runtime['inactivity-metadata'] ?? {}), 'time-period': IDLE_SECONDS },
    'turn-guard': { ...(runtime['turn-guard'] ?? {}), enabled: true, ...TURN_GUARD },
  }

  console.log(`\n…${end} (${kase}) ${flow.flowName.slice(0, 40)}`)
  console.log('  idle time-period', JSON.stringify(runtime['inactivity-metadata']?.['time-period'] ?? null), '->', IDLE_SECONDS)
  console.log('  turn-guard      ', JSON.stringify(runtime['turn-guard'] ?? null))
  console.log('               -> ', JSON.stringify(next['turn-guard']))

  plan.push(() => db.flow.update({ where: { id: flow.id }, data: { runtime: next } }))
}

if (apply) {
  mkdirSync('scripts/sfbc/backups', { recursive: true })
  const file = `scripts/sfbc/backups/report5-${new Date().toISOString().replace(/[:.]/g, '-')}.json`
  writeFileSync(file, JSON.stringify(backup, null, 2))
  console.log(`\nbackup: ${file}`)
  for (const step of plan) await step()
  console.log('applied')
} else {
  console.log('\ndry run, nothing written; pass --apply')
}

await db.$disconnect()
