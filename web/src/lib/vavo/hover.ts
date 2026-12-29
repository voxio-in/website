// What VAvo says when he is pointed at on Home. Chosen by the owner, 2026-12-27.
// None may hint that he can be clicked: that is for people to find.

const NOTES = [
  'Yes, I’m watching the mouse.',
  'I don’t blink first.',
  'Your agents talk all day. I just look around.',
  'I read every conversation. Even the “hello? hello?” ones.',
  'No calls for a minute. Suspicious.',
  'Someone said “just a quick question” again.',
  'Nobody has ever pressed 9 to repeat the menu.',
  'I’d wave, but I’m mostly eyes.',
]

let left: string[] = []
let last = ''

/** A different one each time; all of them before any comes back. */
export function nextNote() {
  if (!left.length) left = NOTES.filter((n) => n !== last)
  last = left.splice(Math.floor(Math.random() * left.length), 1)[0]!
  return last
}
