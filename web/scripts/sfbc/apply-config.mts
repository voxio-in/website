// SFBC Japanese simulated patients (Aya, Koga): config-only fixes for report 4. Prompts and rubrics are NOT touched.
//
//   node --experimental-strip-types scripts/sfbc/apply-config.mts            dry run: prints before/after
//   node --experimental-strip-types scripts/sfbc/apply-config.mts --apply    writes (backup saved first)
//   node --experimental-strip-types scripts/sfbc/apply-config.mts --restore <backup.json>
//
// Per live (not deleted) Soniox flow of each case:
//   flow runtime : pre-fire-config {current 700, min 600, max 1500} (was 100 / 50 / 5000),
//                  turn-guard {enabled: true, spoken-history: true} (needs the backend update that reads it; ignored before),
//                  inactivity message in Japanese (was "Are you still there?")
//   stt config   : keyterm one term per entry (was the single string "湿布 / シップ" on Koga), language ['ja','en'] (was hi,en,ja)
//   agent        : greeting2 interruption_metadata.keep-speech = true (only that one key; prompt text unchanged)
import { PrismaClient } from '@prisma/client'
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs'

const FLOWS: Record<string, 'aya' | 'koga'> = { '564c35': 'aya', adc05e: 'aya', de772a: 'koga', c6709e: 'koga' }

const TERMS = {
  aya: ['鈴木彩', '鈴木', 'ロキソニン', 'NSAIDs', '羞明', '頭痛', '肩こり', '首こり', 'テレワーク', '育休'],
  koga: ['古賀由美子', '古賀', '湿布', 'シップ', '貼り薬', '降圧薬', '血圧の薬', '狭心症', 'カテーテル', '介護福祉士', '冷や汗'],
}

// Words every student says (医学生 → 学生, 以上 → 異常 were misheard in the GPU tests)
const COMMON_TERMS = ['医学生', '問診', '以上で', '同意', 'よろしいですか']

// Japanese first; English kept for terms like NSAIDs. Was ['hi', 'en', 'ja'].
const LANGUAGE = ['ja', 'en']

const INACTIVITY_MESSAGE = 'あの…聞こえていますか?'

const db = new PrismaClient()
const args = process.argv.slice(2)

if (args[0] === '--restore') {
  const backup = JSON.parse(readFileSync(args[1], 'utf8'))
  for (const b of backup) {
    await db.flow.update({ where: { id: b.flowId }, data: { runtime: b.runtime } })
    await db.stt.update({ where: { id: b.sttId }, data: { config: b.stt } })
    await db.agent.update({ where: { id: b.agentId }, data: { workflow: b.workflow } })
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

  const stt = await db.stt.findUnique({ where: { id: flow.sttId! }, include: { _count: { select: { flows: true } } } })
  const agent = await db.agent.findUnique({ where: { id: flow.agentId }, include: { _count: { select: { flows: true } } } })
  if (!stt || stt._count.flows !== 1) throw new Error(`…${end}: stt row missing or shared by other flows, not touching it`)
  if (!agent || agent._count.flows !== 1) throw new Error(`…${end}: agent missing or shared by other flows, not touching it`)

  backup.push({ flowId: flow.id, sttId: stt.id, agentId: agent.id, runtime, stt: stt.config, workflow: agent.workflow })

  const nextRuntime = {
    ...runtime,
    'pre-fire-config': { current: 700, min: 600, max: 1500 },
    'turn-guard': { enabled: true, 'spoken-history': true },
    'inactivity-metadata': { ...(runtime['inactivity-metadata'] ?? {}), message: INACTIVITY_MESSAGE },
  }

  const sttConfig: any = stt.config ?? {}
  const nextStt = { ...sttConfig, keyterm: [...TERMS[kase], ...COMMON_TERMS], language: LANGUAGE }

  const workflow: any = structuredClone(agent.workflow)
  const g2 = workflow?.nodes?.greeting2?.parameters
  if (!g2 || g2.interruption_type !== 'no') throw new Error(`…${end}: greeting2 not found or not "no"`)
  g2.interruption_metadata = { ...(g2.interruption_metadata ?? {}), 'keep-speech': true }

  console.log(`\n…${end} (${kase})`)
  console.log('  pre-fire-config ', JSON.stringify(runtime['pre-fire-config']), '->', JSON.stringify(nextRuntime['pre-fire-config']))
  console.log('  turn-guard      ', JSON.stringify(runtime['turn-guard'] ?? null), '->', JSON.stringify(nextRuntime['turn-guard']))
  console.log('  inactivity msg  ', JSON.stringify(runtime['inactivity-metadata']?.message), '->', JSON.stringify(INACTIVITY_MESSAGE))
  console.log('  stt language    ', JSON.stringify(sttConfig.language ?? null), '->', JSON.stringify(LANGUAGE))
  console.log('  stt keyterm     ', JSON.stringify(sttConfig.keyterm ?? null), '->', JSON.stringify(nextStt.keyterm))
  console.log('  greeting2 meta  ', JSON.stringify(agent.workflow && (agent.workflow as any).nodes.greeting2.parameters.interruption_metadata), '->', JSON.stringify(g2.interruption_metadata))

  plan.push(() => db.$transaction([
    db.flow.update({ where: { id: flow.id }, data: { runtime: nextRuntime } }),
    db.stt.update({ where: { id: stt.id }, data: { config: nextStt } }),
    db.agent.update({ where: { id: agent.id }, data: { workflow } }),
  ]))
}

if (apply) {
  mkdirSync('scripts/sfbc/backups', { recursive: true })
  const file = `scripts/sfbc/backups/${new Date().toISOString().replace(/[:.]/g, '-')}.json`
  writeFileSync(file, JSON.stringify(backup, null, 2))
  console.log(`\nbackup: ${file}`)
  for (const step of plan) await step()
  console.log('applied')
} else {
  console.log('\ndry run, nothing written; pass --apply')
}

await db.$disconnect()
