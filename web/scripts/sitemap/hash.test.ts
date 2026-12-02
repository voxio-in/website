// Map hash tests (docs/MAP_STORAGE_PLAN.md §2). The pinned hashes at the end are what the SDK copy of
// hash.ts must also produce.
// node --experimental-strip-types --no-warnings --test scripts/sitemap/hash.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { hash, locationKey, mask, membershipHash, menusHash, pageHash, rootHash, sectionHash, sectionValueHash, templateHash, type SectionShape } from '../../src/lib/sitemap/mapper/hash.ts'

const sec = (o: Partial<SectionShape>): SectionShape => ({ headingPath: [], heading: '', state: [], actions: [], docs: [], lines: [], ...o })

test('mask: values become kinds', () => {
  assert.equal(mask('Tuition fee ₹1,85,000 per year'), 'tuition fee #money per year')
  assert.equal(mask('Rs. 500/- per visit'), '#money per visit')
  assert.equal(mask('Fee 2.5 lakh'), 'fee #money')
  assert.equal(mask('Last date: 10 Nov 2026'), 'last date #date')
  assert.equal(mask('Session 2026-27'), 'session #date')
  assert.equal(mask('Departs 06:10, arrives 12:45'), 'departs #time arrives #time')
  assert.equal(mask('PNR 4521876543'), 'pnr #id')
  assert.equal(mask('Order ORD123456'), 'order #id')
  assert.equal(mask('23 seats left'), '#n seats left')
  assert.equal(mask('₹500 – ₹1,500'), '#money')
  assert.equal(mask('Call +91 141 2770000'), 'call #id')
})

test('IRCTC: times and seats change every second, structure does not', () => {
  const at = (dep: string, seats: number) =>
    sec({ heading: 'Availability', state: ['Availability'], actions: ['Book Now'], lines: [`12015 Ajmer Shatabdi ${dep}`, `CC: AVAILABLE-${seats}`, `Fare ₹${700 + seats}`] })
  const a = at('06:10', 23)
  const b = at('06:25', 4)
  assert.equal(sectionHash(a), sectionHash(b), 'same places')
  assert.notEqual(sectionValueHash(a), sectionValueHash(b), 'values moved')
})

test('University: a fee change keeps the map, marks values stale', () => {
  const fees = (f: string) => sec({ headingPath: ['Admissions', 'Fee Structure'], heading: 'B.Tech CSE', lines: [`Tuition fee: ₹${f} per year`, 'Hostel fee: ₹95,000 per year', 'Fees are payable in two instalments before each semester begins.'] })
  assert.equal(sectionHash(fees('1,85,000')), sectionHash(fees('1,95,000')))
  assert.notEqual(sectionValueHash(fees('1,85,000')), sectionValueHash(fees('1,95,000')))
})

test('University: a new fee row or accordion is a structure change', () => {
  const base = sec({ heading: 'Fees', lines: ['Tuition fee: ₹1,85,000'] })
  assert.notEqual(sectionHash(base), sectionHash({ ...base, lines: [...base.lines, 'Hostel fee: ₹95,000'] }), 'new row')
  assert.notEqual(pageHash([base]), pageHash([base, sec({ heading: 'Scholarships 2027', state: ['Scholarships 2027'] })]), 'new accordion')
})

test('Prose edits are not structure; renamed headings and buttons are', () => {
  const s = sec({ heading: 'About', actions: ['Apply now'], lines: ['We are a leading university in Jaipur with a green campus.'] })
  assert.equal(sectionHash(s), sectionHash({ ...s, lines: ['We are one of the top universities in Rajasthan.'] }))
  assert.notEqual(sectionHash(s), sectionHash({ ...s, heading: 'About us' }))
  assert.notEqual(sectionHash(s), sectionHash({ ...s, actions: ['Enquire now'] }))
})

test('E-commerce: products come and go (M), template layout stays (S)', () => {
  // Sampled pages as section hashes, the product title already masked by the caller (versioned.ts titleMasked).
  const product = (price: string, stock: number, extra: string[] = []) => [sec({ heading: '#title', actions: ['Add to cart'], lines: [`₹${price}`, `In stock: ${stock}`] }), sec({ heading: 'Shipping' }), ...extra.map((h) => sec({ heading: h }))].map(sectionHash)
  const t1 = templateHash('/products/:x', [product('1,299', 4), product('999', 1)])
  const t2 = templateHash('/products/:x', [product('1,099', 12)])
  assert.equal(t1, t2, 'price and stock are values')
  assert.equal(templateHash('/products/:x', [product('1', 1), product('2', 2, ['Size chart']), product('3', 3)]), t1, 'one member with an extra section is not the layout')
  assert.notEqual(templateHash('/products/:x', [product('1', 1, ['Warranty']), product('2', 2, ['Warranty'])]), t1, 'a section on every member is')
  assert.notEqual(membershipHash(['/products/a', '/products/b']), membershipHash(['/products/a', '/products/c']))
  assert.equal(membershipHash(['/products/b', '/products/a']), membershipHash(['/products/a', '/products/b']), 'order-free')
})

test('Order: a moved section changes the page, the sampled-page order does not change a template', () => {
  const a = sec({ heading: 'Fees' })
  const b = sec({ heading: 'Hostel' })
  assert.notEqual(pageHash([a, b]), pageHash([b, a]))
  assert.equal(templateHash('/x/:x', [['h1'], ['h2']]), templateHash('/x/:x', [['h2'], ['h1']]))
})

test('Root: only structure enters it', () => {
  const m = menusHash([[{ label: 'Admissions', url: '/admissions', children: [{ label: 'Fees 2026', url: '/fees', children: [] }] }]])
  const m2 = menusHash([[{ label: 'Admissions', url: '/admissions', children: [{ label: 'Fees 2027', url: '/fees', children: [] }] }]])
  assert.equal(m, m2, 'a year in a menu label is a value')
  assert.notEqual(m, menusHash([[{ label: 'Admission', url: '/admissions', children: [] }]]))
  assert.equal(rootHash(m, ['t1', 't2'], ['p1']), rootHash(m, ['t2', 't1'], ['p1']))
})

test('Location keys survive value changes, not renames', () => {
  assert.equal(locationKey('/fees', ['Fees'], 'Hostel 2026-27', []), locationKey('/fees', ['Fees'], 'Hostel 2027-28', []))
  assert.notEqual(locationKey('/fees', ['Fees'], 'Hostel', []), locationKey('/fees', ['Fees'], 'Mess', []))
})

test('Pinned outputs (the SDK copy must match)', () => {
  assert.equal(hash('voxio'), hash('voxio'))
  assert.equal(hash('voxio').length, 32)
  const pinned = sectionHash(sec({ headingPath: ['Admissions'], heading: 'Fee Structure', state: ['Hostel'], actions: ['Apply now'], docs: ['Fee PDF 2026'], lines: ['Hostel fee: ₹95,000'] }))
  assert.match(pinned, /^[0-9a-f]{32}$/)
  // Fill in once and keep: a change here means every stored map hash changes.
  assert.equal(pinned, PINNED)
})
const PINNED = 'b05c2ac0845af2046e92f8941d22e327'
