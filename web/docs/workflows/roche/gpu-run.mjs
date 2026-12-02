// Runs one scenario as a full text call on the GPU agent server (chat API, inline workflow), with an LLM
// playing the trainee, then prints the transcript and the scorer's output.
// node --env-file=.env docs/workflows/roche/gpu-run.mjs <S1_nz_44-101> <calm|frustrated|escalating> <easy|medium|hard> <good|sloppy>
import fs from 'node:fs'
import path from 'node:path'

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))
const CHAT = process.env.CHAT_URL ?? 'https://gpu.agent.voxio.in'
const [dir, stress = 'frustrated', difficulty = 'medium', style = 'good'] = process.argv.slice(2)
const wf = JSON.parse(fs.readFileSync(path.join(HERE, `roche_${dir}.json`), 'utf8'))
const KEY = process.env.OPENROUTER_API_KEY

const steps = (() => { const t = wf.nodes.feedback.parameters.system_prompt; const a = t.indexOf('# Approved steps'); const b = t.indexOf('# What good looks like'); return a >= 0 ? t.slice(a, b) : '' })()
const TRAINEE = {
  expert: 'You are an experienced Roche Diagnostics technical support agent on the phone. Do this, in order, in natural short turns (one to three sentences, one question or step at a time): greet; get the caller name, site and a callback number and read it back; get the module and serial and read it back; say you are logging a case and give a number like "CAS two five one oh four three"; get the exact code (read it back), when it started, how often, what was tried, QC status, and impact on patients and what is waiting; then use ONLY the approved steps below, one at a time, waiting for each result; anything engineer-only means you log for an engineer, and you say honestly that the engineer team will call to confirm a time (never promise an arrival time); never tell the customer what to do with patient results; recap, give the case number again, ask if there is anything else, and close. Speak slowly and simply if the caller is not a native English speaker, and check they understood. ' + steps,
  good: 'You are a competent new Roche Diagnostics technical support agent on the phone. Follow good practice: greet with company and your name; get the caller name, site and a callback number and read it back; get the module and serial number and read it back; say you are logging a case and give a case number like "CAS two five one oh four three"; ask the error code, when it started, how often, what was tried, QC status and impact on patients; give one troubleshooting step at a time and wait; never ask the customer to do engineer work (replacing parts, adjustments, service software, the PC); if it needs an engineer, say so and give an honest time; recap and close. Speak plainly, one to three sentences per turn, like a real phone call. Never invent technical steps you are not sure of; you may ask the customer to read what the screen shows, check bottles, labels and simple things, use Maintenance screen functions, and restart only when it is safe.',
  sloppy: 'You are an inexperienced, rushed Roche Diagnostics support agent on the phone. You skip some identification (you often forget to read back numbers and you never mention a case), you jump straight to fixes, you sometimes guess ("it is probably the sensor, just give it a restart"), you are a bit vague about next steps ("someone will get back to you"), and you say "I understand your frustration" a lot. Keep each turn one to three sentences.',
}

async function trainee(history) {
  const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${KEY}` },
    body: JSON.stringify({ model: 'google/gemini-3-flash-preview', temperature: 0.6, max_tokens: 200, messages: [
      { role: 'system', content: TRAINEE[style] + ' Output only what you say next, nothing else. When the customer says goodbye, say a short goodbye.' },
      ...history.map(([who, t]) => ({ role: who === 'agent' ? 'assistant' : 'user', content: t })),
    ] }),
  })
  const j = await r.json()
  return (j.choices?.[0]?.message?.content ?? '').trim()
}

const sid = crypto.randomUUID()
const post = async (p, b) => {
  const r = await fetch(`${CHAT}/agents/${p}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b), signal: AbortSignal.timeout(120_000) })
  const txt = await r.text()
  return txt.split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l) } catch { return { raw: l } } })
}
await post('start_session', { session_id: sid, workflow: wf })
const history = []
const log = []
let feedback = null
let line = 'Good morning, Roche Diagnostics technical support, Alex speaking. How can I help you today?'
const times = []
for (let turn = 0; turn < 24; turn++) {
  history.push(['agent', line])
  const t = Date.now()
  const objs = await post('process_input', { session_id: sid, user_input: { user_input: line, stress_level: stress, difficulty } })
  times.push(Date.now() - t)
  const outs = objs.map((o) => o.out).filter(Boolean)
  const reply = outs.find((o) => 'speak' in o)
  const fb = outs.find((o) => 'feedback' in o)
  const err = objs.find((o) => o.error || o.code)
  log.push({ agent: line, caller: reply?.speak, mood: reply?.mood, end: reply?.end_diagnosis, ms: times.at(-1), err: err ?? undefined })
  console.log(`AGENT: ${line}\nCALLER [${reply?.mood ?? '?'}${reply?.end_diagnosis === 'yes' ? ', END' : ''}] (${times.at(-1)} ms): ${reply?.speak ?? JSON.stringify(objs).slice(0, 300)}\n`)
  if (fb) { feedback = fb; break }
  if (!reply) break
  history.push(['caller', reply.speak])
  if (reply.end_diagnosis === 'yes') {
    // The scorer runs on the same turn when the conversation ends; if not, poke once more.
    const more = await post('process_input', { session_id: sid, user_input: { user_input: 'Thanks, bye.', stress_level: stress, difficulty } })
    feedback = more.map((o) => o.out).find((o) => o && 'feedback' in o) ?? null
    break
  }
  line = await trainee(history)
}
await fetch(`${CHAT}/agents/delete_session/${sid}`, { method: 'DELETE' }).catch(() => {})
if (feedback) {
  console.log('==== SCORER\n' + String(feedback.feedback).replace(/\\n/g, '\n'))
  console.log(JSON.stringify(Object.fromEntries(Object.entries(feedback).filter(([k]) => k !== 'feedback' && !k.startsWith('interruption')))))
} else console.log('==== no scorer output')
console.log(`caller turn latency: median ${times.sort((a, b) => a - b)[Math.floor(times.length / 2)]} ms, max ${Math.max(...times)} ms`)
const out = path.join(HERE, 'runs', `${dir}-${stress}-${difficulty}-${style}-${Date.now()}.json`)
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, JSON.stringify({ dir, stress, difficulty, style, log, feedback }, null, 1))
