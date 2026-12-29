// Which flow each talk with a face runs on. A flow key is all the voice server needs: an account
// key sent alongside is checked too, and an old one gets the whole talk refused.
//
// The people in Home's house have flows of their own, made for the room they sit in: their clips,
// their background, their movements (scripts/home-flows). /avatar never uses those, and Home never
// changes what /avatar runs on.

import type { DemoId } from '#/lib/demos'
import { md } from './prompts/render'
import graderRules from './prompts/roleplays/cheryl/grader_rules.md?raw'

const SHARED = process.env.VX_FLOW_API_KEY || ''
/** Mrs Lim has a flow of her own, with her three faces, her stages and her feedback. */
const MRS_LIM = process.env.VOXIO_FLOW_API_KEY_MRS_LIM || ''

const HOME: Partial<Record<DemoId, string | undefined>> = {
  sr: process.env.VOXIO_FLOW_API_KEY_HOME_SARAH,
  kg: process.env.VOXIO_FLOW_API_KEY_HOME_KOGA,
  mm: process.env.VOXIO_FLOW_API_KEY_HOME_MUTHU,
  sv: process.env.VOXIO_FLOW_API_KEY_HOME_RAHIM,
}
const AT_HOME = ':home'
/** Put behind a talk that came through a link somebody sent, so it doesn't use up the visitor's own. */
export const SENT = ':sent'
const unsent = (saved: string) => (saved.endsWith(SENT) ? saved.slice(0, -SENT.length) : saved)
/** Without their own flow these have no other face or story to fall back on, so the talk is refused. */
const HOUSE_ONLY: readonly string[] = ['kg'] satisfies DemoId[]

/** What a session is saved as, so the rtc proxy knows its flow: `sr`, or `sr:home` for someone with a flow in the house. */
export function sessionDemo(demo: DemoId, house: boolean): string {
  return house && HOME[demo] ? demo + AT_HOME : demo
}

/** The character behind a saved session. */
export function characterOf(row: string): string {
  const saved = unsent(row)
  return saved.endsWith(AT_HOME) ? saved.slice(0, -AT_HOME.length) : saved
}

/** `saved`: what `sessionDemo` returned. */
export function avatarFlowKey(row: string): string {
  const saved = unsent(row)
  if (saved.endsWith(AT_HOME)) return HOME[characterOf(saved) as DemoId] || ''
  if (HOUSE_ONLY.includes(saved)) return ''
  return saved === 'pr' && MRS_LIM ? MRS_LIM : SHARED
}

/** What to lay over a character's own flow, or null when the website sends the whole graph. */
export function ownFlowCustoms(row: string): Record<string, unknown> | null {
  const saved = unsent(row)
  // Everything they need is saved in the flow.
  if (saved.endsWith(AT_HOME)) return {}
  if (saved !== 'pr' || !MRS_LIM) return null
  // Her feedback step reads these rules and her flow has no value for them.
  const str = (value: string) => ({ type: 'str', default: value })
  return { agent_id: { workflow: { variables: { grader_rules: str(md(graderRules)) } } } }
}
