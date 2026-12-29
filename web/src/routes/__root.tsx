// The document every route is drawn in, and the menu the public pages share.

import { ASSET_GUARD, ASSETS_URL } from '#/lib/asset'
import { useEffect, useState } from 'react'
import {
  HeadContent,
  Scripts,
  createRootRoute,
  Outlet,
  useRouterState,
} from '@tanstack/react-router'

import bundleCss from '#/styles/bundle.css?url'

import BootVeil from '#/components/BootVeil'
import PerfTier from '#/components/PerfTier'
import RouteProgress from '#/components/RouteProgress'
import { SmoothCaret } from '#/components/SmoothCaret'
import SiteMenu from '#/components/site/SiteMenu'
import { liveDemos } from '#/server/demos'
import NotFound from '#/components/NotFound'

// Where the site is served from. Link previews are fetched by a scraper with no
// page context, so og:image and og:url have to be absolute — a leading slash
// resolves against the scraper, not against us.
const SITE = 'https://voxio.in'

const LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE}/#org`,
      name: 'VoxioAgents',
      /* The domain is short and two testimonials quote customers saying just
         "VoxioAgents", so a machine reading this page sees both forms. alternateName
         is what tells it they are one company rather than two. */
      alternateName: ['VoxioAgents', 'VoxioAgents AI'],
      url: SITE,
      logo: `${SITE}/apple-touch-icon.png`,
      description:
        '3D avatars that can be anyone you need. People talk to them out loud, and they answer like a person would.',
      areaServed: ['Singapore', 'India'],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE}/#site`,
      url: SITE,
      name: 'VoxioAgents',
      alternateName: 'VoxioAgents',
      publisher: { '@id': `${SITE}/#org` },
    },
  ],
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      /* The browser chrome on mobile picks this up, so the address bar sits in
         the same world as the page instead of a white band above it. */
      { name: 'theme-color', content: '#f7f4ec' },
      /* The title names the category first and the products second, because
         the category is what anyone is searching for and the products are what
         separates us once they are looking. Kept under sixty characters so it
         survives a search result without being cut mid-word. */
      { title: 'VoxioAgents: 3D Avatars People Can Talk To' },
      {
        name: 'description',
        content:
          '3D avatars that can be anyone you need. People talk to them out loud, and they answer like a person would.',
      },

      /* Open Graph and Twitter, which the site had none of. Without them Slack,
         WhatsApp, LinkedIn and X have nothing to read and fall back to whatever
         they scraped years ago — which is why the old "VoxioAgents AI · Intelligent
         Chat & Voice Bots" line kept reappearing in previews long after it had
         left the code. Absolute URL on the image because every one of those
         scrapers fetches it out of context. */
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'VoxioAgents' },
      { property: 'og:title', content: '3D avatars that can be anyone you need' },
      {
        property: 'og:description',
        content:
          'People talk to them out loud, and they answer like a person would.',
      },
      { property: 'og:image', content: `${SITE}/assets/og-card.png` },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: 'VoxioAgents: 3D avatars that can be anyone you need' },
      { property: 'og:url', content: SITE },

      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: '3D avatars that can be anyone you need' },
      {
        name: 'twitter:description',
        content:
          'People talk to them out loud, and they answer like a person would.',
      },
      { name: 'twitter:image', content: `${SITE}/assets/og-card.png` },
    ],
    links: [
      /* SVG first, so a browser that understands one takes it and never fetches
         the rasters. The 32px PNG and the .ico are for the engines that do not:
         the .ico last, because a few of them stop at the first icon they can
         parse and it is the worst-looking of the three. */
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'icon', href: '/favicon-32.png', type: 'image/png', sizes: '32x32' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
      /* "shortcut icon" rather than "alternate icon": browsers treat the two
         the same, but several SEO checkers only recognise the older keyword and
         report the site as having no favicon at all without it. */
      { rel: 'shortcut icon', href: '/favicon.ico', sizes: '48x48' },

      /* The faces pages open with: Geologica on the public ones, Figtree elsewhere. The rest load when text needs them. */
      { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/figtree-normal-latin.woff2', crossOrigin: 'anonymous' },
      { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/geologica-latin.woff2', crossOrigin: 'anonymous' },
      ...(ASSETS_URL ? [{ rel: 'preconnect', href: ASSETS_URL }] : []),
      { rel: 'stylesheet', href: bundleCss },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
  // Which live demos are on. It can't change while someone browses, so it is asked once.
  loader: async () => ({ demos: await liveDemos() }),
  staleTime: Infinity,
})

const app = (path: string) => path.startsWith('/dashboard') || path.startsWith('/v/') || path.startsWith('/talk/') || path.startsWith('/session/') || path.startsWith('/lab/')
/** Pages without the public menu: the app, the docs, which have their own, and log in and sign up, which need only the logo. */
const bare = (path: string) => app(path) || /^\/docs(\/|$)/.test(path) || path === '/login' || path === '/signup' || path.startsWith('/meet/')

function SiteChrome() {
  const outside = useRouterState({ select: (st) => bare(st.location.pathname) })
  useEffect(() => {
    if (!outside) console.info('Reading the code? The docs are at /docs.')
  }, [outside])
  return outside ? null : <SiteMenu />
}

/** The veil covers the first second when the dashboard is the first page opened. Public pages draw at once, and coming from one needs no veil. */
function Veil() {
  const first = useRouterState({ select: (st) => st.location.pathname })
  const [veiled] = useState(() => app(first))
  return veiled ? <BootVeil /> : null
}

function RootDocument() {
  return (
    <html lang="en">
      <head>
        <HeadContent />
        {ASSET_GUARD ? <script dangerouslySetInnerHTML={{ __html: ASSET_GUARD }} /> : null}
        {/* Organization and WebSite, so a search engine has something to
            attach the name, the logo and the three products to rather than
            inferring them from the copy. Kept in the shell because a JSON-LD
            block is a <script>, which the route head's `links` cannot carry. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(LD) }}
        />
        {/* Paint the ground before anything external can arrive: ivory everywhere, dark once the dashboard is in its dark colours. */}
        <style>{`html,body{background:#f7f4ec;color:#0a3138}html:has(.db[data-theme=dark]),html:has(.db[data-theme=dark]) body{background:#071f24;color:#eef1e8}`}</style>
      </head>
      <body>
        {/* Measures the browser and stands the costly effects down if it
            cannot hold frame rate. Must mount before anything animates. */}
        <PerfTier />
        <Veil />
        <RouteProgress />
        <SmoothCaret />
        <SiteChrome />
        <Outlet />
        <Scripts />
      </body>
    </html>
  )
}
