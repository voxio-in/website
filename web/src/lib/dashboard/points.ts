// Sessions as charts count them. They cross to the browser as short lists of numbers, so the
// browser can sort them into days by its own clock.

import type { Point } from './types'

/** How far back the figures sent with a page go: the longest preset period. */
export const RECENT_DAYS = 90

/** `keys`: the agents. A row: which agent, when (ms), seconds talked, billed minutes. */
export type PackedPoints = { keys: string[]; rows: [agent: number, at: number, seconds: number, minutes: number][] }

/** `flows`: each agent's id and key. */
export function packPoints(flows: [id: string, key: string][], counted: { flowId: string; rows: [number, number, number][] }[]): PackedPoints {
  const by = new Map(counted.map((c) => [c.flowId, c.rows]))
  return { keys: flows.map(([, key]) => key), rows: flows.flatMap(([id], i) => (by.get(id) ?? []).map((r): PackedPoints['rows'][number] => [i, ...r])) }
}

export const unpackPoints = (p: PackedPoints): Point[] =>
  p.rows.map(([i, at, totalConnectedTime, minutes]) => ({ key: p.keys[i]!, startTime: new Date(at).toISOString(), totalConnectedTime, minutes }))
