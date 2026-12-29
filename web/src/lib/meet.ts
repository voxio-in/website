// Passing someone on to a colleague. Everybody who can be met on the site has a line about them here, and it
// becomes the message the colleague gets. Their link (/meet/<code>, server/meet.ts) opens only that person, for longer
// than the site gives, because somebody chose them for it.

import { characterById } from '#/lib/characters'
import type { DemoId } from '#/lib/demos'

/** How long a talk lasts on the site, and through a link somebody sent. */
export const SITE_SECONDS = 60
export const GUEST_SECONDS = 300
/** A sent link: how many talks it is good for, and for how many days. */
export const GUEST_TALKS = 3
export const GUEST_DAYS = 30

export type MeetId = 'pr' | 'sr' | 'kg' | 'mm' | 'sv' | 'clinic'

/** What a colleague is told about them, what they say once the talk is over, and somebody like them as an example of who
 *  to ask us for: whoever met a customer is thinking of customers. */
const ABOUT: Record<MeetId, { meet: string; bye: string; like: string }> = {
  pr: { meet: 'This is Mrs Lim. She bought a shirt three days ago, a button is missing and she wants her money back. You are the one at the counter.', bye: 'Thank you for hearing me out.', like: 'a customer who wants a refund but has no receipt' },
  sr: { meet: 'This is Sarah. She has been turned down three times and wants to know why. You are the one at the help desk.', bye: 'Thank you for listening to me.', like: 'an applicant who was turned down and asks for the manager' },
  kg: { meet: 'This is Mrs Koga. You are her physiotherapist. She says it is only her shoulder. See if you can find out the rest.', bye: 'Thank you for your time today.', like: 'a patient who says she takes her tablets, but does not' },
  mm: { meet: 'This is Mr Muthu. His application was turned down and he wants answers. You are the one at the help desk.', bye: 'Thank you for your time.', like: 'a visitor who has waited an hour and is angry' },
  sv: { meet: 'This is Mr Rahim. His crew is waiting to go inside the tank and he wants to start now. You decide if it is safe.', bye: 'Okay. Thank you for checking.', like: 'a contractor who wants to skip the safety check' },
  clinic: { meet: 'This is a clinic’s phone line. Ring it and ask for an appointment, in Hindi or English.', bye: 'Thank you for calling.', like: '' },
}

export const isMeet = (v: unknown): v is MeetId => typeof v === 'string' && Object.hasOwn(ABOUT, v)

export type Persona = { id: MeetId; name: string; them: string; bye: string; like: string }

/** The phone agent has no face and is not a character, so it is described here. */
export const personaOf = (id: MeetId): Persona => {
  const { bye, like } = ABOUT[id]
  if (id === 'clinic') return { id, name: 'the phone agent', them: 'it', bye, like }
  const c = characterById(id)
  return { id, name: c.name, them: c.them, bye, like }
}
export const meetId = (id: DemoId): MeetId | null => (isMeet(id) ? id : null)

/** What a link holds. `house`: they sit in Home's house. */
export type Guest = { code: string; who: MeetId; house: boolean }

/** Written as the sender would write it, and nothing has to be filled in. The link comes before our own address, because a
 *  chat shows the picture of the first link it finds. */
export function messageFor(who: MeetId, link: string): string {
  const talk = who === 'clinic' ? 'An AI answers, and you talk to it' : `${characterById(who).they} is an AI, and you talk to ${characterById(who).them}`
  return [
    `Hi, check this out. ${ABOUT[who].meet}`,
    `${talk} out loud:\n${link}`,
    `Made by VoxioAgents, voxio.in`,
  ].join('\n\n')
}
