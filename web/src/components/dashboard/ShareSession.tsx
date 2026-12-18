// Share one conversation: choose what the link shows, then anyone with it can read it.

import { useState } from 'react'

import { ShareLinks } from '#/components/dashboard/kit/ShareLinks'
import { Toggle } from '#/components/dashboard/ui'
import { channelOf } from '#/lib/dashboard/client'
import { takeResult } from '#/lib/dashboard/result'
import { transcript } from '#/lib/dashboard/transcript'
import type { Session } from '#/lib/dashboard/types'
import { createSessionLink, listSessionLinks, type Parts } from '#/server/share/api'

export function ShareSession({ flowKey, s, onClose }: { flowKey: string; s: Session; onClose: () => void }) {
  // Only what this conversation has. Details start off: they can hold a phone number or a name.
  const { turns, result } = takeResult(transcript(s))
  const rows: { part: keyof Parts; name: string; note: string }[] = [
    ...(channelOf(s.type) !== 'chat' ? [{ part: 'recording' as const, name: 'Recording', note: 'The sound, and the video if there is one' }] : []),
    ...(turns.some((t) => !t.data) || channelOf(s.type) !== 'chat' ? [{ part: 'chat' as const, name: 'Chat', note: 'Everything that was said' }] : []),
    ...(result ? [{ part: 'result' as const, name: 'Score and feedback', note: 'How it went' }] : []),
    ...(s.from || s.to || Object.keys(s.variables ?? {}).length || s.webActions?.length || s.actions?.length
      ? [{ part: 'details' as const, name: 'Other details', note: 'Phone number, what the agent noted down, what it did on the website' }] : []),
  ]
  const [on, setOn] = useState<Parts>({ recording: true, chat: true, result: true, details: false })
  const parts: Parts = { recording: false, chat: false, result: false, details: false }
  for (const r of rows) parts[r.part] = on[r.part]

  return (
    <ShareLinks id={s.sessionId} title="Share this conversation"
      sub="Anyone with the link can open it, without an account. They see only what you choose here."
      list={() => listSessionLinks({ data: { key: flowKey, id: s.sessionId } })}
      make={(ttlMinutes) => createSessionLink({ data: { key: flowKey, id: s.sessionId, parts, ttlMinutes } })}
      ready={Object.values(parts).some(Boolean)} onClose={onClose}>
      <h3>What should it show?</h3>
      <ul className="db-shareparts">
        {rows.map((r) => (
          <li key={r.part}>
            <Toggle on={on[r.part]} onChange={(v) => setOn({ ...on, [r.part]: v })} name={r.name} />
            <span>{r.name}<small>{r.note}</small></span>
          </li>
        ))}
      </ul>
    </ShareLinks>
  )
}
