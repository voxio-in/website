// Prints a session's stored transcript (what SFBC sees) and flags repeated student lines.
//   node --experimental-strip-types scripts/sfbc/transcript.mts <sessionId prefix> [more…]
import { PrismaClient } from '@prisma/client'
const db = new PrismaClient()
for (const id of process.argv.slice(2)) {
  const s = await db.callSession.findFirst({ where: { sessionId: { startsWith: id } }, select: { sessionId: true, transcription: true, flow: { select: { id: true } } } })
  if (!s) { console.log(id, 'not found'); continue }
  const t = s.transcription as any[]
  console.log(`\n${s.sessionId.slice(0, 8)} (flow …${s.flow.id.slice(-6)}) ${t.length} entries`)
  const norm = (x: string) => String(x).replace(/<speaker_\d+>/g, '').replace(/[\s。、！？!?,.]/g, '')
  let prev: any = null
  for (const e of t) {
    const c = typeof e.content === 'string' ? e.content : JSON.stringify(e.content)
    const dup = prev && prev.role === e.role && norm(prev.content) === norm(c)
    const inside = prev && prev.role === e.role && e.role === 'user' && (norm(prev.content).includes(norm(c)) || norm(c).includes(norm(prev.content)))
    console.log(`${dup ? 'DUP ' : inside ? 'PART' : '    '} ${e.role.padEnd(9)} ${c.slice(0, 90)}`)
    prev = { ...e, content: c }
  }
}
await db.$disconnect()
