// When a scene that says something is true. A scene missing here says nothing and may play any time.
// scripts/vavo-check.mjs fails if a condition can never be met.

import { SCENES } from './catalog'
import type { Facts } from './facts'
import { isEveryday } from './pick'

type When = (f: Facts, now: Date) => boolean

const on = (month: number, from: number, to = from): When => (_, d) => d.getMonth() + 1 === month && d.getDate() >= from && d.getDate() <= to
const dates = (...list: string[]): When => (_, d) => list.includes(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)
const said = (re: RegExp): When => (f) => !!f.call && re.test(f.call.said)
const score = (ok: (part: number) => boolean): When => (f) => f.call?.score !== undefined && ok(f.call.score)
/** The month and day of the Islamic calendar. */
const islamic = (d: Date) => {
  const part = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric', day: 'numeric' }).formatToParts(d)
  const n = (t: string) => Number(part.find((p) => p.type === t)?.value)
  return { month: n('month'), day: n('day') }
}

export const WHEN: Record<string, When> = {
  // What came of the last conversation opened.
  'good-call': score((s) => s >= 0.7 && s < 0.9),
  'very-good-call': score((s) => s >= 0.9 && s < 1),
  'perfect-score': score((s) => s === 1),
  'needs-work': score((s) => s < 0.5),
  'better-than-last-time': (f) => f.call?.score !== undefined && f.before?.score !== undefined && f.call.score > f.before.score,
  'same-as-last-time': (f) => f.call?.score !== undefined && f.call.score === f.before?.score,
  'caller-was-upset': said(/\b(i['’]?m|i am|very|so|really) (upset|angry|frustrated|annoyed|disappointed)\b|\bthis is (ridiculous|unacceptable)\b/i),
  'caller-said-thank-you': said(/\b(thank you|thanks)\b/i),
  'funny-line': said(/\b(ha){2,}\b|\blol\b|\bthat['’]?s (so |really )?(funny|hilarious)\b/i),
  'very-short-call': (f) => !!f.call && f.call.seconds > 0 && f.call.seconds < 20,
  'very-long-call': (f) => !!f.call && f.call.seconds >= 900,
  'promise-kept': (f) => !!f.call?.acted && !f.call.failed,
  'something-went-wrong': (f) => !!f.call?.failed,
  'connection-back': (f) => f.reconnected,

  // What the account has reached.
  'first-agent': (f) => f.agents >= 1,
  ribbon: (f) => f.agents >= 1,
  'tenth-agent': (f) => f.agents >= 10,
  'first-call-ever': (f) => f.conversations >= 1,
  'first-stranger': (f) => f.callers >= 1,
  '10-conversations': (f) => f.conversations >= 10,
  '100-conversations': (f) => f.conversations >= 100,
  '1-000-conversations': (f) => f.conversations >= 1000,
  '10-000-conversations': (f) => f.conversations >= 10_000,
  'first-full-hour': (f) => f.minutes >= 60,
  '1-000-minutes': (f) => f.minutes >= 1000,
  'best-day-so-far': (f) => f.today > 0 && f.today > f.bestBefore,
  'first-perfect-score': score((s) => s === 1),
  'first-document': (f) => f.documents >= 1,
  'first-shared-link': (f) => f.shared >= 1,
  'first-visitor-on-a-link': (f) => f.visitors >= 1,
  'first-teammate': (f) => f.viewers >= 1,
  'new-number': (f) => f.numbers >= 1,
  'one-year-together': (f, d) => d.getTime() - f.since >= 365 * 864e5,
  'your-hundredth-visit': (f) => f.visits >= 100,
  'back-after-a-month': (f) => f.away >= 30,
  'new-version': (f) => f.updated,
  'all-of-them': (f) => SCENES.every((s) => !isEveryday(s) || f.seen.has(s.id)),

  // The person's own clock and calendar.
  'late-night': (_, d) => d.getHours() >= 23 || d.getHours() < 3,
  'very-early': (_, d) => d.getHours() >= 4 && d.getHours() < 6,
  'friday-evening': (_, d) => d.getDay() === 5 && d.getHours() >= 17,
  'monday-morning': (_, d) => d.getDay() === 1 && d.getHours() < 12,
  weekend: (_, d) => d.getDay() === 0 || d.getDay() === 6,
  midnight: (_, d) => d.getHours() === 0 && d.getMinutes() < 5,
  // It turns this year into the next one, so only on the last day.
  'new-year': on(12, 31),
  christmas: on(12, 25),
  'independence-day': on(8, 15),
  'leap-day': on(2, 29),
  'shortest-day': on(12, 21, 22),
  // Moon calendars: Eid is worked out; Holi and Diwali need new dates after 2030.
  eid: (_, d) => { const i = islamic(d); return i.month === 10 && i.day === 1 },
  holi: dates('2027-03-22', '2028-03-11', '2029-03-01', '2030-03-20'),
  diwali: dates('2027-10-29', '2028-10-17', '2029-11-05', '2030-10-26'),
  // No weather or match results here, so these go by the season.
  'first-rain': on(6, 1, 15),
  'cricket-final': (_, d) => d.getMonth() === 4 && d.getDate() > 24 && d.getDay() === 0 && d.getHours() >= 18,
}

export const isTrue = (id: string, f: Facts, now: Date) => WHEN[id]?.(f, now) ?? true
