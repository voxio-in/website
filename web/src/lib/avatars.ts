// The avatars people can switch between on Home. A still comes from public/assets/avatars; a
// video replaces it once <id>.mp4 is in src/assets/recordings. One with neither is a labelled
// placeholder while developing and is left out of the live site.

import { draft } from '#/lib/draft'
import { asset } from '#/lib/asset'

const VIDEOS = import.meta.glob<string>('../assets/recordings/avatar-*.mp4', { eager: true, query: '?url', import: 'default' })

export type Avatar = { id: string; name: string; line: string; alt: string; still: string | null; video: string | null }

const avatar = (id: string, name: string, line: string, alt = '', still: string | null = null): Avatar =>
  ({ id, name, line, alt, still, video: VIDEOS[`../assets/recordings/avatar-${id}.mp4`] ?? null })

const ALL: Avatar[] = [
  avatar('patient', 'Patient', 'A patient who only tells you what you ask about.', 'An avatar of a man in a clinic, holding his elbow', asset('/assets/avatars/patient.webp')),
  avatar('interviewer', 'Interviewer', 'An interviewer who listens and asks the next question.'),
  avatar('receptionist', 'Receptionist', 'Someone to greet visitors and answer their questions.'),
  avatar('customer', 'Customer', 'A customer with a problem you have to solve.', 'An avatar of a woman at a shop counter with a folded shirt', asset('/assets/avatars/customer.webp')),
  avatar('jobseeker', 'Jobseeker', 'A jobseeker who is close to giving up.', 'An avatar of a young woman sitting with her arms crossed', asset('/assets/avatars/jobseeker.webp')),
]

export const AVATARS = ALL.filter((a) => draft || a.video || a.still)
