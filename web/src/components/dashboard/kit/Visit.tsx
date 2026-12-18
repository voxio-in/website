// The public page a share link opens: whose agent it is, what was shared, and until when.

import type { ReactNode } from 'react'

import { AgentPic } from '#/components/dashboard/AgentPic'
import type { AgentFace } from '#/lib/dashboard/types'

export function Visit({ of, about, children }: { of: { name: string; face?: AgentFace; tile: string; expiresAt: string } | null; about: string; children: ReactNode }) {
  return (
    <div className="db db-visit" data-theme="light">
      <main>{of ? (
        <>
          <div className="db-visit-who">
            <AgentPic face={of.face} tile={of.tile} size={112} />
            <h1 className="db-h1">{of.name}</h1>
            <p className="db-muted">{about}</p>
          </div>
          {children}
          <p className="db-muted" suppressHydrationWarning>This link works until {new Date(of.expiresAt).toLocaleString(undefined, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}.</p>
        </>
      ) : (
        <>
          <h1 className="db-h1">This link has ended</h1>
          <p className="db-muted">Ask the person who shared it for a new one.</p>
        </>
      )}</main>
    </div>
  )
}
