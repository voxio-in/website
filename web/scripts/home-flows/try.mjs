// Plays short scripted talks against a Home workflow in text and prints mood, clip and time for each line.
// Usage: node scripts/home-flows/try.mjs sarah    Runs on gpu with the workflow from this folder; creates no flow.
import 'dotenv/config'
const who = process.argv[2]
const { buildFlow } = await import(`./${who}.mjs`)
const { TALKS } = await import(`./${who}.talks.mjs`)
const key = process.env.VX_FLOW_API_KEY
const post = async (path, body) => {
  const t0 = Date.now()
  const r = await fetch(`https://gpu.agent.voxio.in/agents/${path}`, { method: 'POST', headers: { 'content-type': 'application/json', flow_api_key: key }, body: JSON.stringify(body) })
  let text = ''
  let words = 0
  const read = new TextDecoder()
  for await (const part of r.body) {
    text += read.decode(part, { stream: true })
    if (!words && /<\|speak\|>|"speak"/.test(text)) words = Date.now() - t0
  }
  if (!r.ok) throw new Error(`${path} ${r.status}: ${text.slice(0, 400).replaceAll(key, '<key>')}`)
  const lines = text.split('\n').flatMap((l) => { try { return [JSON.parse(l)] } catch { return [] } })
  const bad = lines.find((l) => l.error || l.type === 'error')
  if (bad) throw new Error(JSON.stringify(bad).slice(0, 400).replaceAll(key, '<key>'))
  if (process.env.RAW) console.log(text.slice(0, 1500).replaceAll(key, '<key>'))
  return { words, ms: Date.now() - t0, out: Object.assign({}, ...lines.map((l) => l.out).filter(Boolean)) }
}
const only = process.argv[3]
await Promise.all(Object.entries(TALKS).filter(([n]) => !only || n === only).map(async ([name, lines]) => {
  const session_id = `try-${who}-${name}-${Date.now()}`
  const log = [`\n# ${name}`]
  try {
    await post('start_session', { session_id, workflow: buildFlow().workflow })
    for (const [line, want] of lines) {
      const { words, ms, out } = await post('process_input', { session_id, user_input: { user_input: line } })
      log.push(`YOU: ${line}`, `     ${out.speak}`, `     [${out.mood ?? '-'} · ${out.frame ?? 'main'}${want && !want.split('|').includes(out.frame ?? 'main') ? ` WANTED ${want}` : ''} · words at ${words} ms, done ${ms}${out.end ? ' · END' : ''}]`)
      if (out.end) break
    }
  } catch (e) { log.push(String(e)) }
  console.log(log.join('\n'))
}))
