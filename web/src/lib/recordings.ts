// Every recording the site can play. The address comes from the file itself, at build time,
// so a player can never point at a recording that isn't there.
// To add one: drop the .mp3 in src/assets/recordings and use its name here.

const FILES = import.meta.glob<string>('../assets/recordings/*.mp3', { eager: true, query: '?url', import: 'default' })

const urlOf = (file: string): string | null => FILES[`../assets/recordings/${file}`] ?? null

export type Recording = { title: string; note: string; url: string | null }

/** Real phone calls, shown on /calling. Placeholders until the files arrive. */
export const CALLS: Recording[] = [
  { title: 'Admissions enquiry', note: 'A caller asks about courses and fees, in Hindi and English.', url: urlOf('call-admissions.mp3') },
  { title: 'First-round interview', note: 'The agent rings a candidate and asks the opening questions.', url: urlOf('call-interview.mp3') },
]

/** Only countries whose template has passed testing (TW and AU are held back until their retests are done). */
export const ACCENT_CLIPS: Recording[] = [
  { title: 'India', note: 'Hinglish, female, appointment booking', url: urlOf('in-f.mp3') },
  { title: 'Singapore', note: 'Male, clinic booking', url: urlOf('sg-m.mp3') },
  { title: 'Singapore', note: 'Female, clinic booking', url: urlOf('sg-f.mp3') },
  { title: 'Hong Kong', note: 'Female, customer service', url: urlOf('hk-f.mp3') },
  { title: 'Japan', note: 'Female, city office enquiry', url: urlOf('jp-f.mp3') },
].filter((c) => c.url)

const VIDEOS = import.meta.glob<string>('../assets/recordings/*.mp4', { eager: true, query: '?url', import: 'default' })
const videoOf = (file: string): string | null => VIDEOS[`../assets/recordings/${file}`] ?? null

/** One whole conversation with an avatar, for /avatar. Add conversation.mp4 when it is filmed. */
export const CONVERSATION = videoOf('conversation.mp4')
/** The website helper on a real website, for /webnav. Add website.mp4 when it is filmed. */
export const WEBSITE_VIDEO = videoOf('website.mp4')

const PICS = import.meta.glob<string>('../assets/recordings/*.{png,webp,jpg}', { eager: true, query: '?url', import: 'default' })

/** The real review screen a person sees after a talk. Add review.png when it is captured. */
export const REVIEW_SHOT: string | null = PICS['../assets/recordings/review.png'] ?? PICS['../assets/recordings/review.webp'] ?? null
