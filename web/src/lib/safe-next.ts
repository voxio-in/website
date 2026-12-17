/** Where to go after signing in: only a path on this site, never another one. Browsers read "/\" as "//". */
export function safeNext(next: unknown): string {
  return typeof next === 'string' && /^\/(?![/\\])/.test(next) ? next : '/dashboard'
}
