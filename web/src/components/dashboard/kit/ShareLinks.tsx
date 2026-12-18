// The share dialog (admins and resellers): choose how long the link works, make it, give it to
// someone. The links that still work are listed below, and each can be ended early.
// What is shared is the caller's: an agent (ShareAgent) or one conversation (ShareSession).

import { useEffect, useState, type ReactNode } from 'react'

import Icon from '#/components/dashboard/Icon'
import { LinkField } from '#/components/dashboard/kit/LinkField'
import { LinkLife, lifeOk, timeLeft } from '#/components/dashboard/kit/LinkLife'
import { Dialog, Loading, Notice } from '#/components/dashboard/ui'
import { endShareLink, type ShareLink } from '#/server/share/api'

type Res<T> = { ok: true; data: T } | { ok: false; reason: string }
const lost = () => ({ ok: false as const, reason: 'Couldn’t reach the server. Try again.' })

export function ShareLinks({ id, title, sub, list, make, ready = true, onClose, children }: {
  /** Which thing this is: the list is fetched again when it changes. */
  id: string
  title: string
  sub: string
  list: () => Promise<Res<ShareLink[]>>
  make: (ttlMinutes: number) => Promise<Res<ShareLink>>
  /** False while the choices in `children` don't make a link yet. */
  ready?: boolean
  onClose: () => void
  /** Choices to make before the link. */
  children?: ReactNode
}) {
  const [minutes, setMinutes] = useState(1440)
  const [links, setLinks] = useState<ShareLink[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    let gone = false
    list().catch(lost).then((r) => {
      if (gone) return
      if (!r.ok) setErr(r.reason)
      setLinks((now) => now ?? (r.ok ? r.data : []))
    })
    return () => { gone = true }
  }, [id])

  const add = async () => {
    setBusy(true); setErr(null)
    const r = await make(minutes).catch(lost)
    setBusy(false)
    if (!r.ok) return setErr(r.reason)
    setLinks((l) => [r.data, ...(l ?? [])])
  }
  const end = async (code: string) => {
    setErr(null)
    const r = await endShareLink({ data: { code } }).catch(lost)
    if (!r.ok) return setErr(r.reason)
    setLinks((l) => (l ?? []).filter((x) => x.code !== code))
  }

  return (
    <Dialog wide title={title} sub={sub} onClose={onClose}>
      <div className="db-share">
        {children}
        <h3>How long should the link work?</h3>
        <LinkLife onChange={setMinutes} />
        <button type="button" className="db-btn db-primary db-btn-lg" disabled={busy || !links || !ready || !lifeOk(minutes)} aria-busy={busy} onClick={() => void add()}>
          {busy ? 'Making it…' : 'Make a link'}
        </button>
        {err && <Notice kind="err">{err}</Notice>}
        {!links && <Loading inline label="Looking for links" />}
        {!!links?.length && (
          <>
            <h3>Links that work now</h3>
            {links.map((l) => (
              <LinkField key={l.code} url={l.url} label={timeLeft(l.expiresAt)}>
                <button type="button" className="db-gbtn db-gbtn-tall is-danger" aria-label="End this link now" onClick={() => void end(l.code)}>
                  <Icon name="close" size={18} /><span className="db-gbtn-label">End</span>
                </button>
              </LinkField>
            ))}
          </>
        )}
      </div>
    </Dialog>
  )
}
