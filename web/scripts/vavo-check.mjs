// Fails if any VAvo scene has no way to happen, or doesn't play to its end.
//   npm run check:vavo

import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'

const out = mkdtempSync(join(tmpdir(), 'vavo-'))
await build({ configFile: false, logLevel: 'error', build: { ssr: true, outDir: out, rollupOptions: { input: { all: 'src/components/vavo/all.ts', pick: 'src/lib/vavo/pick.ts', when: 'src/lib/vavo/when.ts', catalog: 'src/lib/vavo/catalog.ts', known: 'src/lib/vavo/known.ts' }, output: { entryFileNames: '[name].mjs' } } } })
const load = (f) => import(pathToFileURL(join(out, f)))
const [{ ALL, ahead }, { pickScene, HIDDEN }, { WHEN, isTrue }, { SCENES }] = [await load('all.mjs'), await load('pick.mjs'), await load('when.mjs'), await load('catalog.mjs')]
const bad = []
// Pages tell the scenes these; here they are told once.
Object.assign((await load('known.mjs')).known, { names: ['Asha', 'Front desk'], week: [0, 3, 5, 2, 9, 4, 1] })

// Ordinary chance: every tier draw and every scene in it, at each place and length of wait.
const places = ['page', 'write', 'read', 'call', 'test', 'voice', 'numbers', 'find', 'empty', 'button', 'face', 'idle']
const tiers = [0.0005, 0.003, 0.01, 0.04, 0.1, 0.5]
const chance = new Set()
const random = Math.random
for (const place of places) for (const waited of [0, 3, 6]) for (const r of tiers) for (let i = 0; i < 400; i++) {
  const q = [r, (i + 0.5) / 400]
  Math.random = () => q.shift() ?? 0.5
  const s = pickScene(place, waited)
  if (s) chance.add(s.id)
}
Math.random = random
rmSync(out, { recursive: true, force: true })

// Hidden ones: some state of an account, at some hour of the next four years, makes each one true.
const call = (c) => ({ flow: 'a', at: 2, seconds: 60, said: '', acted: false, failed: false, ...c })
const low = { agents: 0, conversations: 0, minutes: 0, callers: 0, today: 0, bestBefore: 0, documents: 0, numbers: 0, shared: 0, viewers: 0, visitors: 0, since: Date.now(), visits: 1, away: 0, updated: false, reconnected: false, seen: new Set() }
const high = { ...low, agents: 10, conversations: 10_000, minutes: 1000, callers: 1, today: 5, bestBefore: 4, documents: 1, numbers: 1, shared: 1, viewers: 1, visitors: 1, since: 0, visits: 100, away: 31, updated: true, reconnected: true, seen: new Set(SCENES.map((s) => s.id)) }
const people = [low, high,
  ...[0.2, 0.8, 0.95, 1].map((score) => ({ ...high, call: call({ score }), before: call({ score: 0.1 }) })),
  { ...high, call: call({ score: 0.5 }), before: call({ score: 0.5 }) }, { ...high, call: call({ acted: true }) }, { ...high, call: call({ failed: true }) },
  ...[5, 1000].map((seconds) => ({ ...high, call: call({ seconds }) })), ...['I am so angry', 'thank you', 'haha'].map((said) => ({ ...high, call: call({ said }) }))]
const hours = []
for (let h = 0; h < 4 * 366 * 24; h++) hours.push(new Date(Date.now() + h * 36e5))
hours.forEach((d) => d.setMinutes(0))
for (const id of Object.keys(WHEN)) {
  if (!SCENES.some((s) => s.id === id)) bad.push(`${id}: has a condition but is not a scene`)
  else if (!people.some((f) => isTrue(id, f, hours[12]) ) && !hours.some((d) => isTrue(id, high, d))) bad.push(`${id}: its condition can never be met`)
}
for (const s of SCENES) if (s.group === 'result' || s.group === 'moment') {
  if (!WHEN[s.id] && !['hello', 'low-on-credit'].includes(s.id)) bad.push(`${s.id}: says something happened, without a condition in when.ts`)
}
const hidden = new Set(HIDDEN.map((s) => s.id))
for (const s of SCENES) if (!chance.has(s.id) && !hidden.has(s.id)) bad.push(`${s.id}: nothing can pick it`)

// Each one plays to its end, on the frame it began with.
const first = JSON.stringify((await ahead(async () => {}, 0)).a)
for (const s of SCENES) {
  const script = ALL[s.group]?.[s.id]
  if (!script) { bad.push(`${s.id}: no drawing`); continue }
  try {
    const k = await ahead(script, 1500)
    const a = JSON.stringify(k.a, (_, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 + 0 : v))
    if (k.time >= 1499) bad.push(`${s.id}: never ends`)
    else if (a !== first || k.items.length || k.others.length) bad.push(`${s.id}: doesn't end where it began`)
  } catch (e) { bad.push(`${s.id}: ${e.message}`) }
}
bad.forEach((b) => console.log(b))
console.log(bad.length ? `${bad.length} problems` : `All ${SCENES.length} can happen and play to the end: ${chance.size} by ordinary chance, ${hidden.size} hidden.`)
process.exit(bad.length ? 1 : 0)
