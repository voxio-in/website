// The written example on /calling: a call to a clinic. The note further down that page is the note from
// this call, and the live desk (server/voice/prompts/calling/clinic.md) follows the same facts.

import type { Line } from '#/components/Messages'

export const SAMPLE_CALL: Line[] = [
  { who: 'them', text: 'Hello, this is the clinic’s AI assistant. How can I help?' },
  { who: 'me', text: 'Hi, I need an eye check-up. Kitna time lagega?' },
  { who: 'them', text: 'About 20 minutes. Shall I book you for', cut: true },
  { who: 'me', text: 'Wait, what are the fees?' },
  { who: 'them', text: 'I don’t have that. I’ll ask and call you back. Is this number all right?' },
  { who: 'me', text: 'Haan, after five please.' },
  { who: 'them', text: 'After five, then. Thank you.' },
]
