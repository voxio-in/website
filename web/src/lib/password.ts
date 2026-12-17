// What a password needs. The sign-up page ticks these off as you type and the server checks the
// same list, so the two can't disagree.

export const PASSWORD_RULES = [
  { text: '8 characters', problem: 'Use at least 8 characters.', ok: (p: string) => p.length >= 8 },
  { text: 'A letter and a number', problem: 'Use at least one letter and one number.', ok: (p: string) => /[a-zA-Z]/.test(p) && /[0-9]/.test(p) },
]

/** What is wrong with a new password, or null. */
export function passwordProblem(p: string): string | null {
  if (p.length > 200) return 'That password is too long.'
  return PASSWORD_RULES.find((r) => !r.ok(p))?.problem ?? null
}
