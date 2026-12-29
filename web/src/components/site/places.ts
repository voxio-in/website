// The public pages, named once, so the menu, the footer and the page finder can't disagree.

import { PRICES_SHOWN } from '#/lib/price'

export const PRODUCTS = [
  { to: '/avatar', name: '3D avatars', line: 'Your team practises hard conversations with them' },
  { to: '/calling', name: 'Phone agent', line: 'Answers and makes calls in Hindi and English' },
  { to: '/webnav', name: 'Website helper', line: 'Fills forms while people watch' },
] as const

// The buttons, named once. Each page has one main action; the second one is always "Talk to us".
export const ACTION = {
  try: 'Talk to one now',
  describe: 'Describe yours',
  talk: 'Talk to us',
  quote: 'Ask for a quote',
} as const

export const MAIN = [
  { to: '/work', name: 'Customers' },
  ...(PRICES_SHOWN ? [{ to: '/pricing', name: 'Pricing' } as const] : []),
  { to: '/about', name: 'About' },
  { to: '/docs', name: 'Docs' },
  { to: '/contact', name: 'Contact' },
] as const

export const LEGAL = [
  { to: '/privacy', name: 'Privacy' },
  { to: '/terms', name: 'Terms' },
] as const
