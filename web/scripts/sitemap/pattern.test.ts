// node --experimental-strip-types --test scripts/sitemap/pattern.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { matchType, mergeInto, newType, publicShare, sharedPattern, type Observation } from '../../src/lib/sitemap/pattern.ts'

const course = ['heading|Fees', 'heading|Eligibility', 'button|Apply now', 'heading|Duration', 'heading|Placements']
const obs = (path: string, fingerprint: string[], extra: Partial<Observation> = {}): Observation => ({
  path, title: 'Course', fingerprint, elements: fingerprint.map((f) => ({ role: f.split('|')[0]!, label: f.split('|')[1]! })),
  forms: [], links: [], loggedIn: false, hash: path, ...extra,
})

test('two course pages become one type', () => {
  const t = newType(obs('/courses/btech-cse', course))
  const m = matchType([t], obs('/courses/bba', [...course.slice(0, 4), 'heading|Specialisations']))
  assert.ok(m)
  assert.equal(m.pattern, '/courses/:x')
  const merged = mergeInto(m.type, obs('/courses/bba', course), m.pattern)
  assert.deepEqual(merged.examples, ['/courses/btech-cse', '/courses/bba'])
  assert.equal(merged.seen, 2)
})

test('negative merge: different sections or different content never merge', () => {
  assert.equal(sharedPattern('/fees', '/hostel'), null)
  assert.equal(sharedPattern('/admissions/fees', '/hostel/fees'), null)
  const t = newType(obs('/courses/btech-cse', course))
  assert.equal(matchType([t], obs('/courses/apply', ['textbox|Name', 'textbox|Phone', 'button|Submit'])), null)
  assert.equal(matchType([t], obs('/courses/btech/2027', course)), null)
})

test('personal text never enters the map', () => {
  const t = newType(obs('/me', [], { title: 'Welcome Asha', elements: [{ role: 'text', label: 'asha@gmail.com' }, { role: 'text', label: '98290 12345' }, { role: 'link', label: 'Fees' }] }))
  assert.equal(t.title, '')
  assert.deepEqual(t.elements.map((e) => e.label), ['Fees'])
})

test('cookieless refetch: public only when the logged-out page shows the same things', () => {
  const html = '<main><h1>Fees</h1><h2>Eligibility</h2><a>Apply now</a><h3>Duration</h3><h3>Placements</h3></main>'
  assert.equal(publicShare(course, html), 1)
  assert.ok(publicShare([...course, 'text|Your application ID', 'button|Pay balance'], html) < 0.85)
})

test('refetch compare uses the SDK fingerprint form (b tech cse, fees #)', () => {
  const html = '<h1>B.Tech CSE</h1><h2>Fees 2027: ₹3,00,000</h2>'
  assert.equal(publicShare(['heading|b tech cse', 'heading|fees #'], html), 1)
})

import { drift } from '../../src/lib/sitemap/pattern.ts'
test('drift: renamed button is same, new layout is stale', () => {
  const a = ['heading|fees', 'heading|eligibility', 'link|apply now', 'heading|duration', 'heading|placements', 'heading|hostel', 'button|download brochure']
  assert.equal(drift(a, a).kind, 'same')
  assert.equal(drift(a, [...a.slice(0, 6), 'button|get brochure']).kind, 'variant')
  assert.equal(drift(a, ['heading|welcome', 'button|chat', 'link|apply now']).kind, 'stale')
})
