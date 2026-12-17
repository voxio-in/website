// Which live demos the public site offers. SITE_DEMOS in .env is a comma list of
// call, avatar, site. Unset means all of them in development and none in
// production, so a deploy never starts spending on calls by accident. The same check
// guards the server functions, not only the buttons.

import { createServerFn } from '@tanstack/react-start'

export type SiteDemo = 'call' | 'avatar' | 'site'
const ALL: SiteDemo[] = ['call', 'avatar', 'site']

export function demoOn(demo: SiteDemo): boolean {
  const set = process.env.SITE_DEMOS
  if (set === undefined) return import.meta.env.DEV
  return set.split(',').some((d) => d.trim() === demo)
}

export const liveDemos = createServerFn({ method: 'GET' }).handler(async (): Promise<SiteDemo[]> => ALL.filter(demoOn))
