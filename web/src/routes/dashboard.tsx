// The dashboard: checks who is signed in, then draws the frame (components/dashboard/Shell) around
// the open page. One agent's own menu belongs to its route (dashboard.flows.$flowId).

import { Outlet, createFileRoute, redirect, useMatches, useRouterState } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'

import { Assistant } from '#/components/assistant/Assistant'
import { Canvas } from '#/components/assistant/Canvas'
import { LibraryTabs, Tabs, TopBar, useTheme } from '#/components/dashboard/Shell'
import { VavoHost } from '#/components/vavo/Host'
import { ThemeCtx } from '#/components/dashboard/ui'
import { PolishedToaster } from '#/components/ui/halo-toast'
import type { FlowDoc, Result } from '#/lib/dashboard/types'
import { oldPagePictured, usePageSlide } from '#/lib/dashboard/slide'
import { watchMessages } from '#/lib/dashboard/newMessages'
import { keepViewer, viewer } from '#/lib/dashboard/viewer'
import { ASSISTANT_ON } from '#/lib/features'

import '#/styles/bklit.css'
import '#/styles/dash/index.css'
import '#/styles/assistant.css'

export const Route = createFileRoute('/dashboard')({
  head: () => ({
    meta: [
      { title: 'Dashboard · VoxioAgents' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  // Signed-out visitors go to the login page, and come back here after.
  beforeLoad: async ({ location }) => {
    await oldPagePictured()
    const who = await viewer()
    if (!who) throw redirect({ to: '/login', search: { next: location.href } })
    return who
  },
  loader: ({ context }) => context.user,
  staleTime: 60_000,
  component: DashboardLayout,
})

function DashboardLayout() {
  const user = Route.useLoaderData()
  const who = Route.useRouteContext()
  const { admin, labs } = who
  // Only as the page opens: after signing out or a change, it is asked for again.
  useEffect(() => keepViewer(who), []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => (admin ? watchMessages() : undefined), [admin])
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const [theme, toggleTheme] = useTheme()
  const flow = useOpenFlow()
  const session = useRouterState({ select: (s) => { const q = s.location.search as { session?: string; id?: string }; return q.session ?? q.id } })

  const main = useRef<HTMLElement>(null)
  const shown = usePageSlide(main)

  // Ask VAvo: the button or Ctrl/⌘+K, from anywhere. On its own page the panel isn't needed.
  const onAssistant = pathname === '/dashboard/assistant'
  const [asking, setAsking] = useState(false)
  useEffect(() => {
    if (!ASSISTANT_ON) return
    const onKey = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setAsking((a) => !a) } }
    const onOpen = () => setAsking(true)
    window.addEventListener('keydown', onKey)
    window.addEventListener('vx-assistant-open', onOpen)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('vx-assistant-open', onOpen) }
  }, [])

  const menu = { person: user, labs, admin, theme, onTheme: toggleTheme }
  return (
    <div className="db" data-theme={theme}>
      <TopBar {...menu} asking={asking && !onAssistant} />
      <main className="db-main" ref={main}>
        <ThemeCtx.Provider value={theme}>
          <LibraryTabs admin={admin} path={shown} />
          <Outlet />
        </ThemeCtx.Provider>
      </main>
      <Tabs {...menu} />
      {ASSISTANT_ON && <Canvas />}
      {ASSISTANT_ON && <Assistant open={asking && !onAssistant} onClose={() => setAsking(false)} ctx={{ page: pathname, flow, session }} />}
      <PolishedToaster theme={theme} />
      <VavoHost path={pathname} />
    </div>
  )
}

/** The agent that is open, from its route's loader. */
function useOpenFlow() {
  const loaded = useMatches().find((m) => m.routeId === '/dashboard/flows/$flowId')?.loaderData as Result<FlowDoc> | undefined
  return loaded?.ok ? { key: loaded.data.key, name: loaded.data.flow_name } : undefined
}
