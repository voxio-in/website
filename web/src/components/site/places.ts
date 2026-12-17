// The public pages, named once, so the menu, the footer and the page finder can't disagree.

export const PRODUCTS = [
  { to: '/avatar', name: 'Avatars', line: '3D people your team can talk to' },
  { to: '/calling', name: 'Phone agent', line: 'Answers and makes your calls' },
  { to: '/webnav', name: 'Website helper', line: 'Fills forms while people watch' },
] as const

export const MAIN = [
  { to: '/work', name: 'Customers' },
  { to: '/pricing', name: 'Pricing' },
  { to: '/docs', name: 'Docs' },
  { to: '/about', name: 'About' },
  { to: '/contact', name: 'Contact' },
] as const

export const LEGAL = [
  { to: '/privacy', name: 'Privacy' },
  { to: '/terms', name: 'Terms' },
] as const
