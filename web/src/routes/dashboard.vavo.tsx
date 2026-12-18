// Every VAvo scene, by tier, for the Voxio team. Open one to play it.

import { createFileRoute, redirect } from '@tanstack/react-router'

import { Collection } from '#/components/vavo/Collection'

export const Route = createFileRoute('/dashboard/vavo')({
  beforeLoad: ({ context }) => {
    if (!context.admin) throw redirect({ to: '/dashboard' })
  },
  component: VavoLibrary,
})

function VavoLibrary() {
  return (
    <div className="db-page">
      <header className="db-pagehead">
        <div>
          <h1 className="db-h1">VAvo scenes</h1>
          <p className="db-sub">All 363, as people meet them: open one to play it. Each run is different.</p>
        </div>
      </header>
      <Collection all />
    </div>
  )
}
