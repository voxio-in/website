// VAvo's scenes, by tier. Each person sees the ones they have found; the VoxioAgents team sees all.

import { createFileRoute } from '@tanstack/react-router'

import { Page } from '#/components/dashboard/ui'
import { Collection } from '#/components/vavo/Collection'
import { SCENES } from '#/lib/vavo/catalog'

export const Route = createFileRoute('/dashboard/vavo')({ component: VavoLibrary })

function VavoLibrary() {
  const { admin } = Route.useRouteContext()
  return (
    <Page title="VAvo’s scenes" sub={admin ? `All ${SCENES.length}, as people meet them. Open one to play it; each run is different.` : 'The little scenes VAvo plays while you wait. Open one to play it again.'}>
      <Collection all={admin} />
    </Page>
  )
}
