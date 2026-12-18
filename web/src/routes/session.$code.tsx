// A shared conversation: anyone with the link can read it until the link ends. The server sends
// only the parts its maker chose (server/share); it is drawn by the dashboard's own replay.

import { ClientOnly, createFileRoute } from '@tanstack/react-router'
import { useMemo } from 'react'

import { ConversationView } from '#/components/dashboard/Conversation'
import { Visit } from '#/components/dashboard/kit/Visit'
import { Loading } from '#/components/dashboard/ui'
import type { Session } from '#/lib/dashboard/types'
import { openSharedSession, type SharedSession } from '#/server/share/api'

import '#/styles/bklit.css'
import '#/styles/dash/index.css'

export const Route = createFileRoute('/session/$code')({
  loader: ({ params }) => openSharedSession({ data: { code: params.code } }),
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData ? `A conversation with ${loaderData.name}` : 'This link has ended' }, { name: 'robots', content: 'noindex, nofollow' }],
  }),
  component: SessionPage,
})

function SessionPage() {
  const shared = Route.useLoaderData()
  return <Visit of={shared} about="A saved conversation with an AI.">{shared && (
    // Its dates and times are the reader’s own, which only their browser knows.
    <ClientOnly fallback={<Loading inline label="Opening the conversation" />}><Replay shared={shared} /></ClientOnly>
  )}</Visit>
}

function Replay({ shared }: { shared: SharedSession }) {
  const s = useMemo(() => JSON.parse(shared.session) as Session, [shared.session])
  return <section className="db-card db-visit-read"><ConversationView s={s} showData={false} only={shared.parts} /></section>
}
