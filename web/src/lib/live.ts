// One live agent at a time, across the whole site. Whoever starts takes the floor and the
// agent that had it is stopped first.

import type { VoxioSession } from 'voxioagent/client'

export type LiveAgent = 'avatar' | 'site' | 'call'

let holder: { who: LiveAgent; stop: () => void } | null = null

export function claim(who: LiveAgent, stop: () => void) {
  // Two talks with a face can be open on one page (the chair and the doors), so those stop each other too.
  if (holder && (holder.who !== who || who === 'avatar')) holder.stop()
  holder = { who, stop }
}

export function release(who: LiveAgent) {
  if (holder?.who === who) holder = null
}

/** A microphone that hears nothing, for visitors who type: no permission is asked for. */
export async function silentMic(): Promise<MediaStream> {
  const ctx = new AudioContext()
  return ctx.createMediaStreamDestination().stream
}

/** Sends what a visitor typed once the agent has stopped speaking. The words show at once but
 *  the page moves with the voice, so a message sent mid-sentence would cancel the steps left. */
export function typeTo(session: VoxioSession, text: string) {
  if (session.state !== 'speaking') return void session.sendText(text)
  const off = session.on('state', (s) => {
    if (s === 'speaking') return
    off()
    session.sendText(text)
  })
}
