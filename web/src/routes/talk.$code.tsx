// A shared agent: anyone with the link can talk to it until the link ends. It is the Test page's
// own browser call; only the keys stay on our server (server/share).

import { ClientOnly, createFileRoute } from '@tanstack/react-router'
import { Suspense, lazy, useState } from 'react'

import { Visit } from '#/components/dashboard/kit/Visit'
import { Loading, Toggle } from '#/components/dashboard/ui'
import { facesOn } from '#/lib/dashboard/participants'
import type { TestSetup } from '#/lib/dashboard/types'
import { openSharedAgent, type SharedAgent } from '#/server/share/api'

import '#/styles/bklit.css'
import '#/styles/dash/index.css'

// WebRTC only exists in the browser.
const BrowserTest = lazy(() => import('#/components/dashboard/test/BrowserTest'))

export const Route = createFileRoute('/talk/$code')({
  loader: ({ params }) => openSharedAgent({ data: { code: params.code } }),
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData ? `Talk to ${loaderData.name}` : 'This link has ended' }, { name: 'robots', content: 'noindex, nofollow' }],
  }),
  component: TalkPage,
})

const nothing = () => {}
const noLog = () => 0

function TalkPage() {
  const agent = Route.useLoaderData()
  const { code } = Route.useParams()
  const [live, setLive] = useState(false)
  return (
    <Visit of={agent} about={live ? 'This is an AI. Calls are recorded.' : 'This is an AI. Press the button, allow the microphone and speak. Calls are recorded.'}>
      {agent && <Talk key={code} code={code} agent={agent} live={live} onLive={setLive} />}
    </Visit>
  )
}

function Talk({ code, agent, live, onLive }: { code: string; agent: SharedAgent; live: boolean; onLive: (on: boolean) => void }) {
  const [camera, setCamera] = useState(false)
  // Made once: the call is built from these when it mounts.
  const [participants] = useState(() => (agent.participants ? JSON.parse(agent.participants) : undefined))
  const [setup] = useState<TestSetup>(() => ({ testable: true, phone: false, chatUrl: '', baseUrl: agent.origin, avatarUrl: agent.origin, relay: `/api/talk/${code}` }))
  return (
    <>
      {agent.camera && (
        <label className="db-testopt">
          <Toggle on={camera} onChange={setCamera} disabled={live} />
          <span>Let it see my camera</span>
        </label>
      )}
      <ClientOnly fallback={<Loading inline label="Getting ready" />}><Suspense fallback={<Loading inline label="Getting ready" />}>
        {/* The SDK needs some key to start; the relay drops it and adds the real one. */}
        <BrowserTest key={String(camera)} flowKey={`shared-${code}`} setup={setup} video={facesOn(participants)} camera={camera} participants={participants} showData={agent.showData} who={agent} log={noLog} onLive={onLive} onDone={nothing} />
      </Suspense></ClientOnly>
    </>
  )
}
