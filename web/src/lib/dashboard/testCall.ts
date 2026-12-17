// What a call from this site needs from the saved agent. The Test page and a shared link both
// read it here, so a shared agent behaves exactly like a test.

import { KNOBS } from './knobs'
import type { FlowDoc } from './types'

/** A provider config the voice server can use: a populated document, or an id it will look up. */
export const isSet = (p: unknown) => (typeof p === 'string' ? !!p : !!(p && typeof p === 'object' && (p as { service?: unknown }).service))

export const hasSteps = (flow: FlowDoc) => Object.keys(flow.workflow?.nodes ?? {}).length > 0

/** It can hear, speak and has something to say. */
export const canTalk = (flow: FlowDoc) => isSet(flow.stt) && isSet(flow.tts) && hasSteps(flow)

/**
 * Agents copied from the old backend: the voice servers run their own copy, which dashboard saves
 * don't reach. Sending what is saved here with the call runs the agent as the dashboard shows it.
 */
export function importedCustoms(flow: FlowDoc): Record<string, unknown> {
  const c: Record<string, unknown> = {}
  if (isSet(flow.stt)) c.stt_id = flow.stt
  if (isSet(flow.tts)) c.tts_id = flow.tts
  if (hasSteps(flow)) {
    const { ui: _ui, ...workflow } = flow.workflow
    // The engine requires the key on the agent; empty is fine (no webhook is sent).
    c.agent_id = { workflow, 'webhook-url': flow['webhook-url'] ?? '' }
  }
  for (const k of KNOBS) if (flow[k.key] !== undefined && flow[k.key] !== null) c[k.key] = flow[k.key]
  return c
}
