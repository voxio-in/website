// The front page of the docs: one clear place to start, then the seven areas.

import { createFileRoute, Link } from '@tanstack/react-router'

import { ButtonLink } from '#/components/site/Button'
import ButtonGroup from '#/components/site/ButtonGroup'
import { DOCS_URL, TREE } from '#/lib/docs/nav'
import { photo } from '#/lib/photos'

const ABOUT = 'How to make a voice agent with VoxioAgents, put it on a phone number or a website, and change every setting it has.'

export const Route = createFileRoute('/docs/')({
  head: () => ({
    meta: [{ title: 'VoxioAgents Docs' }, { name: 'description', content: ABOUT }],
    links: [{ rel: 'canonical', href: DOCS_URL }, { rel: 'describedby', href: '/docs/llms.txt' }],
  }),
  component: DocsHome,
})

function DocsHome() {
  return (
    <main className="dx-home">
      <h1>Build your first agent</h1>
      <p>No experience needed. It takes a few steps, and you can talk to it at the end.</p>
      <ButtonGroup label="Where to start">
        <ButtonLink tone="gold" to="/docs/$slug" params={{ slug: 'introduction' }}>Start from zero</ButtonLink>
        <ButtonLink to="/docs/$slug" params={{ slug: 'workflows' }}>I know the basics</ButtonLink>
      </ButtonGroup>
      <ul className="dx-cards">
        {TREE.map(({ area, pages }) => (
          <li key={area.title}>
            <img {...photo(area.photo)} sizes="96px" alt="" />
            <div>
              <h2><Link to="/docs/$slug" params={{ slug: pages[0]!.slug }}>{area.title}</Link></h2>
              <p>{area.summary}</p>
            </div>
          </li>
        ))}
      </ul>
    </main>
  )
}
