// What every form that writes to us shares (/contact and /access): sending, what went wrong, and what we received.
// If sending fails nothing typed is lost, and it can be copied.

import { useEffect, useState, type ReactNode } from 'react'

import { Button } from '#/components/site/Button'
import { Page, PlainTop } from '#/components/site/Page'
import Rows from '#/components/site/Rows'
import { submitContact, type ContactInput } from '#/server/contact'

export function useSending(whole: () => ContactInput) {
  const [phase, setPhase] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [problem, setProblem] = useState<string | null>(null)

  const send = async () => {
    if (phase !== 'idle') return
    setPhase('sending')
    setProblem(null)
    try {
      const res = await submitContact({ data: whole() })
      if (res.ok) {
        setPhase('sent')
        return
      }
      setProblem(res.reason)
    } catch {
      setProblem('That didn’t send. Your words are still here. Try again, or copy them.')
    }
    setPhase('idle')
  }

  return { phase, send, change: () => setPhase('idle'), failed: problem ? <Failed key={problem} why={problem} whole={whole} /> : null }
}

function Failed({ why, whole }: { why: string; whole: () => ContactInput }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    const v = whole()
    try {
      await navigator.clipboard.writeText([v.message, v.reach, v.name, v.org].filter(Boolean).join('\n'))
      setCopied(true)
    } catch { /* the words are still in the boxes to select by hand */ }
  }
  return (
    <div className="vx-bad" role="alert">
      <p>{why}</p>
      <button className="vx-link" type="button" onClick={() => void copy()}>{copied ? 'Copied' : 'Copy my message'}</button>
    </div>
  )
}

/** The form turns into what we received, so a wrong number or email is noticed straight away. */
export function Received({ lead, rows, onChange, children }: { lead?: string; rows: readonly (readonly [string, string])[]; onChange: () => void; children?: ReactNode }) {
  useEffect(() => window.scrollTo({ top: 0 }), [])
  return (
    <Page
      top={
        <PlainTop title="We have it" lead={lead}>
          <div className="vx-receipt vx-swap" role="status"><Rows rows={rows.filter(([, v]) => v.trim()).map(([k, v]) => [k, v.trim()])} /></div>
          <div className="vx-two">
            {children}
            <Button tone="line" onClick={onChange}>Change it</Button>
          </div>
          <div className="vx-end" />
        </PlainTop>
      }
    />
  )
}
