// Share an agent (admins and resellers): choose how long the link works, make it, give it to
// someone. The links that still work are listed below, and each can be ended early.

import { useEffect, useState } from 'react'

import Icon from '#/components/dashboard/Icon'
import { LinkField } from '#/components/dashboard/kit/LinkField'
import { LinkLife, lifeOk, timeLeft } from '#/components/dashboard/kit/LinkLife'
import { Dialog, Loading, Notice } from '#/components/dashboard/ui'
import { clipName } from '#/lib/dashboard/client'
import { createAgentLink, endAgentLink, listAgentLinks, type AgentLink } from '#/server/share/api'

const LOST = 'Couldn’t reach the server. Try again.'

export function ShareAgent({ agent, onClose }: { agent: { key: string; name: string }; onClose: () => void }) {
  const [minutes, setMinutes] = useState(1440)
  const [links, setLinks] = useState<AgentLink[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    let gone = false
    listAgentLinks({ data: { key: agent.key } }).catch(() => ({ ok: false as const, reason: LOST })).then((r) => {
      if (gone) return
      if (!r.ok) setErr(r.reason)
      setLinks((now) => now ?? (r.ok ? r.data : []))
    })
    return () => { gone = true }
  }, [agent.key])

  const make = async () => {
    setBusy(true); setErr(null)
    const r = await createAgentLink({ data: { key: agent.key, ttlMinutes: minutes } }).catch(() => ({ ok: false as const, reason: LOST }))
    setBusy(false)
    if (!r.ok) return setErr(r.reason)
    setLinks((l) => [r.data, ...(l ?? [])])
  }
  const end = async (code: string) => {
    setErr(null)
    const r = await endAgentLink({ data: { code } }).catch(() => ({ ok: false as const, reason: LOST }))
    if (!r.ok) return setErr(r.reason)
    setLinks((l) => (l ?? []).filter((x) => x.code !== code))
  }

  return (
    <Dialog wide title={`Share “${clipName(agent.name)}”`} sub="Anyone with the link can talk to it in their browser, without an account. Their calls show up in its conversations." onClose={onClose}>
      <div className="db-share">
        <h3>How long should the link work?</h3>
        <LinkLife onChange={setMinutes} />
        <button type="button" className="db-btn db-primary db-btn-lg" disabled={busy || !links || !lifeOk(minutes)} aria-busy={busy} onClick={() => void make()}>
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
