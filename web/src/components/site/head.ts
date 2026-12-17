const SITE = 'https://voxio.in'

/** The head of a public page: title, description, and its own address for search and sharing. */
export function pageHead({ path, title, description, bar = '#f7f4ec' }: {
  path: string
  title: string
  description: string
  /** The phone browser's own bar: ivory, or dark cyan on a page that opens dark. */
  bar?: string
}) {
  const url = `${SITE}${path}`
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { name: 'theme-color', content: bar },
      // Without this an Apple Watch draws a phone page and shrinks it. styles/site/shapes.css has a watch page.
      { name: 'disabled-adaptations', content: 'watch' },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: url },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
    ],
    links: [{ rel: 'canonical', href: url }],
  }
}

/** The head of log in and sign up, which search engines should leave out. */
export const privateHead = (title: string) => ({
  meta: [{ title }, { name: 'robots', content: 'noindex' }, { name: 'theme-color', content: '#071f24' }, { name: 'disabled-adaptations', content: 'watch' }],
})
