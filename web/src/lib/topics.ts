// What a message to us can be about. The forms show these choices, the server keeps the chosen one with the
// message (ContactSubmission.surface), and the dashboard names it. One list, so the three can't disagree.

/** The Contact page. `from`: the page that makes this the likely choice. */
export const TOPICS = [
  { id: 'practice', name: 'People to practise with', short: 'Practice', from: '/avatar', ask: 'Who should they practise with?', example: 'For example: a first-time patient who is nervous and says little' },
  { id: 'phone', name: 'Someone to answer our phone', short: 'Phone', from: '/calling', ask: 'What do people ring you about?', example: 'For example: course fees, opening times, or moving a visit' },
  { id: 'website', name: 'Help on our website', short: 'Website', from: '/webnav', ask: 'Where do people get stuck?', example: 'For example: a long form, or a page nobody can find' },
  { id: 'other', name: 'Something else', short: 'Something else', from: null, ask: 'In two sentences', example: 'For example: a course for our students, or a question about our data' },
] as const

/** The page for people who can't get in (/access). */
export const NEEDS = [
  { id: 'password', name: 'I forgot my password', short: 'Password' },
  { id: 'account', name: 'I need an account', short: 'New account' },
] as const

/** Asked for after a talk on the site, or after one that a colleague sent them. */
export const TALKED = [
  { id: 'talked', name: 'After a talk', short: 'After a talk' },
  { id: 'invited', name: 'Sent by a colleague', short: 'Sent by a colleague' },
] as const

export type Topic = (typeof TOPICS)[number]['id']
export type Need = (typeof NEEDS)[number]['id']
export type About = Topic | Need | (typeof TALKED)[number]['id']

const ALL: readonly { id: About; short: string }[] = [...TOPICS, ...NEEDS, ...TALKED]
export const isAbout = (v: unknown): v is About => ALL.some((x) => x.id === v)
export const aboutName = (v: About) => ALL.find((x) => x.id === v)!.short
