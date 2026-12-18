// Share an agent: anyone with the link can talk to it.

import { ShareLinks } from '#/components/dashboard/kit/ShareLinks'
import { clipName } from '#/lib/dashboard/client'
import { createAgentLink, listAgentLinks } from '#/server/share/api'

export function ShareAgent({ agent, onClose }: { agent: { key: string; name: string }; onClose: () => void }) {
  return (
    <ShareLinks id={agent.key} title={`Share “${clipName(agent.name)}”`}
      sub="Anyone with the link can talk to it in their browser, without an account. Their calls show up in its conversations."
      list={() => listAgentLinks({ data: { key: agent.key } })}
      make={(ttlMinutes) => createAgentLink({ data: { key: agent.key, ttlMinutes } })}
      onClose={onClose} />
  )
}
