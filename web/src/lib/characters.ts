// The practice characters people can talk to live on the public pages: who they are, who the
// visitor plays, and the picture shown before the talk starts.
//
// The picture must be the character's own first live frame, so the change from picture to live
// face cannot be seen. `firstFrame: false` marks a stand-in that is a different person: a
// developer sees a warning under it, and it must be replaced before the hero goes live.

import { asset } from '#/lib/asset'
import type { DemoId } from '#/lib/demos'

export type Character = {
  id: DemoId
  /** What the visitor picks in the row, in the buyer's words. */
  role: string
  name: string
  line: string
  /** Who the visitor plays and what to find out. */
  brief: string
  start: string
  /** "He" and "him", for lines such as "He answers you live" and "Send him to a colleague". */
  they: string
  them: string
  still: string | null
  /** The clip in which they greet you and step into their part (components/site/Greeting); empty for someone met only in the house. */
  greet: string
  alt: string
  firstFrame: boolean
  /** Its flow writes a review when the talk reaches its end (server/voice/roleplays). */
  review: boolean
}

export const CHARACTERS = [
  {
    id: 'mm', role: 'Applicant', name: 'Mr Muthu', line: 'An applicant who arrived angry.',
    brief: 'You work at the help desk. His application was turned down and he wants answers.', start: 'Talk to Mr Muthu', they: 'He', them: 'him',
    still: asset('/assets/avatars/muthu.webp'), greet: 'muthu', alt: 'An older man at a desk with his arms crossed and his papers beside him', firstFrame: true, review: false,
  },
  {
    id: 'sv', role: 'Supervisor', name: 'Mr Rahim', line: 'A supervisor who wants to start now.',
    brief: 'You decide if it is safe. His crew is waiting to go inside the tank. Ask him before you say yes.', start: 'Talk to Mr Rahim', they: 'He', them: 'him',
    still: asset('/assets/avatars/rahim.webp'), greet: 'rahim', alt: 'A supervisor in a white helmet stands in front of a large steel tank', firstFrame: true, review: false,
  },
  {
    id: 'pr', role: 'Customer', name: 'Mrs Lim', line: 'A customer who wants a refund.',
    brief: 'You work in the shop. Mrs Lim is returning a shirt and is not in the mood to wait.', start: 'Talk to Mrs Lim', they: 'She', them: 'her',
    still: asset('/assets/avatars/customer.webp'), greet: 'lim', alt: 'A customer at a shop counter with a folded shirt', firstFrame: true, review: true,
  },
  {
    id: 'sr', role: 'Applicant', name: 'Sarah', line: 'An applicant who was turned down three times.',
    brief: 'You work at the help desk. Sarah was turned down again and wants to know why.', start: 'Talk to Sarah', they: 'She', them: 'her',
    still: asset('/assets/avatars/sarah.webp'), greet: 'sarah', alt: 'A young woman at a desk with her arms crossed', firstFrame: true, review: false,
  },
] as const satisfies readonly Character[]

/** Met only in Home's house (components/site/House): never offered on /avatar. */
const HOUSE_ONLY = [
  {
    id: 'kg', role: 'Patient', name: 'Mrs Koga', line: 'A patient who says it is only her shoulder.',
    brief: 'You are her physiotherapist. She says it is only her shoulder. Find out what she is not telling you.', start: 'Talk to Mrs Koga', they: 'She', them: 'her',
    still: asset('/assets/house/koga-live.webp'), greet: '', alt: 'A care worker in a teal shirt sits on a golden chair in a clinic', firstFrame: true, review: false,
  },
] as const satisfies readonly Character[]

export type CharacterId = (typeof CHARACTERS)[number]['id']
export type HouseId = CharacterId | (typeof HOUSE_ONLY)[number]['id']

export const characterById = (id: string): Character => [...CHARACTERS, ...HOUSE_ONLY].find((c) => c.id === id) ?? CHARACTERS[0]

/** The name inside a sentence: "the customer", but "Mr Nair". */
export const named = (c: Pick<Character, 'name'>) => c.name.replace(/^The /, 'the ')

export const isCharacter = (id: unknown): id is CharacterId => CHARACTERS.some((c) => c.id === id)
