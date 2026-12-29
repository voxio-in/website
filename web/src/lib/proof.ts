// Who uses VoxioAgents, and what changed for them. Rulebook 4, 21, 22: a name only with written
// permission, and a result only when the client gave it. `result: null` shows a placeholder in dev
// and nothing in production, so nothing is ever invented to fill the gap.

import { asset } from '#/lib/asset'

/** `need`: the problem in the client's words, from their story on /work. */
export type Client = { id: string; name: string; logo?: { src: string; width: number; height: number }; need: string; fact: string; result: string | null }

export const CLIENTS: Client[] = [
  { id: 'sit', name: 'Singapore Institute of Technology', logo: { src: asset('/assets/SIT.png'), width: 1200, height: 549 }, need: 'Students could name the disease, then freeze in front of a real patient. They needed somewhere to get the conversation wrong first.', fact: 'Students practise with an avatar patient. It runs on SIT’s own servers.', result: null },
]

/** Numbers we measured ourselves, with how. Rulebook 17, 21. */
export const FACTS = {
  reply: { value: '400 ms', text: 'until the agent starts to answer', how: 'Median across 1,200 real phone calls' },
  form: { value: '9 boxes', text: 'filled from one spoken request', how: 'The booking demo on the Website helper page' },
} as const

/** Written permission to name each client or quote each person on the public site. Flip one to
    true only once the permission is in writing. Until then the part shows in dev with a note and
    is left out of production (rulebook, standing content rules). */
export const PERMITTED = {
  sit: true,
  msf: false,
  yellowRibbon: false,
  silverwingsQuote: false,
} as const
export type Permit = keyof typeof PERMITTED
