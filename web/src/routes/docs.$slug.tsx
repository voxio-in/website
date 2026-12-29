import { createFileRoute, Link, notFound, redirect } from '@tanstack/react-router'

import DocArticle from '#/components/docs/DocArticle'
import { pageText } from '#/lib/docs/content'
import { DOCS_URL, MOVED, pageBySlug } from '#/lib/docs/nav'
import { parse } from '#/lib/docs/parse'

export const Route = createFileRoute('/docs/$slug')({
  loader: async ({ params: { slug } }) => {
    const moved = MOVED[slug]
    if (moved) throw redirect({ to: '/docs/$slug', params: { slug: moved }, statusCode: 301 })
    if (!pageBySlug(slug)) throw notFound()
    return { slug, blocks: parse(await pageText(slug)) }
  },
  head: ({ params }) => {
    const page = pageBySlug(params.slug)
    if (!page) return { meta: [{ title: 'Not found · VoxioAgents Docs' }] }
    return {
      meta: [{ title: `${page.title} · VoxioAgents Docs` }, { name: 'description', content: page.summary }],
      links: [
        { rel: 'canonical', href: `${DOCS_URL}/${page.slug}` },
        { rel: 'alternate', type: 'text/markdown', href: `/docs/${page.slug}.md` },
        { rel: 'describedby', href: '/docs/llms.txt' },
      ],
    }
  },
  component: function DocPageRoute() {
    const { slug, blocks } = Route.useLoaderData()
    return <DocArticle key={slug} page={pageBySlug(slug)!} blocks={blocks} />
  },
  notFoundComponent: () => (
    <article className="dx-main">
      <header className="dx-head"><div><h1>There is no page here</h1><p>It may have moved. Press Ctrl K to search, or <Link className="dx-link" to="/docs">go to the front of the docs</Link>.</p></div></header>
    </article>
  ),
})
