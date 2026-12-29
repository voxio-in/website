// Can we reply to this? One rule for each form, used by the page and by the server.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** What is wrong with a phone number or email, or null when it can be used. */
export function reachProblem(value: string): string | null {
  const text = value.trim()
  if (!text) return 'Add a phone number or email so we can reply.'
  if (text.includes('@')) return EMAIL.test(text) ? null : 'That email looks incomplete. Please check it.'
  const digits = text.replace(/\D/g, '')
  if (!digits) return 'Add a phone number or email so we can reply.'
  // A number that starts like an Indian mobile and has no country code should have ten digits.
  if (!text.startsWith('+') && /^[6-9]/.test(digits) && digits.length === 9) {
    return 'That number has 9 digits. Indian mobile numbers have 10.'
  }
  return digits.length < 7 ? `That number has ${digits.length} ${digits.length === 1 ? 'digit' : 'digits'}. Please check it.` : null
}

/** An account's invitation can only go to an email address. */
export function emailProblem(value: string): string | null {
  const text = value.trim()
  if (!text) return 'Add your email so we can reply.'
  return EMAIL.test(text) ? null : 'That email looks incomplete. Please check it.'
}

/** What someone logs in with: an email, or a username on accounts from the old system. */
export function loginProblem(value: string): string | null {
  const text = value.trim()
  if (!text) return 'Add the email you log in with.'
  return text.includes('@') ? emailProblem(text) : null
}
