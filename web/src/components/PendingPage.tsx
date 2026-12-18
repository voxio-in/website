// What a route shows while it resolves.
//
// Skeletons in the shape of a page — a heading, three lines, a row of cards —
// rather than a spinner, so the layout is already standing when the real
// content arrives and nothing jumps.

import { useRouterState } from '@tanstack/react-router'

import { Scene } from '#/components/vavo/Scene'
import { placeOf } from '#/lib/vavo/place'

export default function PendingPage() {
  // The dashboard shows VAvo instead: its pages are data, not a layout to hold.
  const path = useRouterState({ select: (s) => s.location.pathname })
  if (path.startsWith('/dashboard')) {
    return (
      <div className="db-loading" role="status" aria-label="Loading">
        <Scene className="db-vavo" place={placeOf(path)} />
        <span>Loading</span>
      </div>
    )
  }
  return (
    <main className="pending" aria-busy="true" aria-label="Loading">
      <div className="skel skel--title" />
      <div className="skel skel--line" />
      <div className="skel skel--line" />
      <div className="skel skel--line" />
      <div className="skel--grid">
        <div className="skel skel--card" />
        <div className="skel skel--card" />
        <div className="skel skel--card" />
      </div>
    </main>
  )
}
