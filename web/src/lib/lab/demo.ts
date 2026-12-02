// Web-nav lab: a scripted "call" with no agent, no LLM and no backend. It drives the SDK's own
// WebActionRunner (the overlay, cursor, ring, pill / island / glow, parallel fills, the gate and
// the hold while the visitor touches the page) with fixed actions per page, so the GUI can be
// tested for free. Voice states and captions are faked on the same overlay a real call uses.

type Action = Record<string, unknown> & { action: string }
type Beat =
  | { voice: 'listening' | 'thinking' | 'speaking' }
  | { say: string; ms?: number }
  | { act: Action }
  | { wait: number }

/** One script per lab page: what she "says" and does there. */
const SCRIPTS: Record<string, Beat[]> = {
  home: [
    { voice: 'speaking' }, { say: 'Hi! I can show you around Sunrise Clinic. Let me point out our doctors first.' },
    { act: { action: 'scroll_to', target: 'Our doctors' } },
    { act: { action: 'highlight', target: 'Doctors' } },
    { say: 'Now opening the booking page for you.' },
    { act: { action: 'navigate', url: '/lab/book' } },
  ],
  doctors: [
    { voice: 'speaking' }, { say: 'Dr Iyer’s waitlist button appears a moment after the page loads, so I’ll wait for it.' },
    { act: { action: 'click', target: 'Join Dr Iyer’s waitlist' } },
    { say: 'हिंदी में बात करने के लिए यह बटन है।' },
    { act: { action: 'highlight', target: 'अपॉइंटमेंट बुक करें' } },
    { voice: 'listening' }, { wait: 1500 },
  ],
  pricing: [
    { voice: 'speaking' }, { say: 'Here are our prices. A general consultation is listed first.' },
    { act: { action: 'scroll_to', target: 'Pricing' } },
    { voice: 'listening' }, { wait: 1200 },
  ],
  book: [
    { voice: 'thinking' }, { wait: 700 },
    { voice: 'speaking' }, { say: 'I’ll fill in your name, phone and email together, then pick Dr Rao.' },
    { act: { action: 'group', parallel: true, actions: [
      { action: 'fill_field', target: 'Full name', value: 'Asha Verma' },
      { action: 'fill_field', target: 'Phone number', value: '9876543210' },
      { action: 'fill_field', target: 'Email', value: 'asha@example.com' },
    ] } },
    { act: { action: 'fill_field', target: 'Doctor', value: 'Dr Rao' } },
    { act: { action: 'fill_field', target: 'Reason for visit', value: 'Fever since Monday' } },
    { say: 'All filled. I’ll confirm the booking only when you say yes.' },
    { act: { action: 'click', target: 'Confirm booking' } },
    { voice: 'listening' }, { wait: 1500 },
  ],
  account: [
    { voice: 'speaking' }, { say: 'This button is inside a shadow root, and the next is inside a frame.' },
    { act: { action: 'click', target: 'Update address' } },
    { act: { action: 'click', target: 'Request a call back' } },
    { say: 'Paying needs your OK, so I’ll ask before pressing it.' },
    { act: { action: 'click', target: 'Pay ₹500' } },
    { voice: 'listening' }, { wait: 1500 },
  ],
}

type Runner = {
  push(msg: { type: 'web_action'; id: string; turn_id: number; action: Action }): void
  present(on: boolean): void
  voice(state: string): void
  say(text: string, final: boolean): void
  level(v: number): void
  dispose(): void
}

let playing: { stop: () => void } | null = null

/**
 * Plays the page's script. `options` are the lab's `webActions` (the Look picked on the dashboard).
 * `log` gets each result. Resolves when the script ends or Stop is pressed.
 */
export async function playDemo(page: string, options: Record<string, unknown>, log: (text: string, ok?: boolean) => void): Promise<void> {
  playing?.stop()
  const { WebActionRunner } = await import('voxioagent/client')
  const waiters = new Map<string, (ok: boolean) => void>()
  let stopped = false
  const runner = new (WebActionRunner as unknown as new (...a: unknown[]) => Runner)(
    { ...options, timing: 'immediate' },
    () => {},
    (msg: { id: string; action: Action }, status: string, result: { reason?: string }) => {
      log(`demo: ${msg.action.action} ${String(msg.action.target ?? msg.action.url ?? '')} → ${status}${result?.reason ? ` · ${result.reason}` : ''}`, status === 'ok')
      waiters.get(msg.id)?.(status === 'ok')
      waiters.delete(msg.id)
    },
    undefined,
    () => { stopped = true; for (const w of waiters.values()) w(false); waiters.clear() },
  )
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
  // A fake voice level, so the orb breathes while she "speaks".
  let speaking = false
  const meter = setInterval(() => runner.level(speaking ? 0.3 + Math.random() * 0.7 : 0.05), 90)
  const end = () => { stopped = true; clearInterval(meter); runner.dispose(); playing = null }
  playing = { stop: end }

  runner.present(true)
  runner.voice('connecting')
  await sleep(600)
  let n = 0
  for (const beat of SCRIPTS[page] ?? SCRIPTS.home) {
    if (stopped) break
    if ('voice' in beat) { speaking = beat.voice === 'speaking'; runner.voice(beat.voice) }
    else if ('say' in beat) {
      speaking = true
      runner.voice('speaking')
      const words = beat.say.split(' ')
      for (let i = 1; i <= words.length && !stopped; i++) { runner.say(words.slice(0, i).join(' '), i === words.length); await sleep(110) }
      await sleep(beat.ms ?? 500)
    } else if ('wait' in beat) await sleep(beat.wait)
    else {
      const id = `demo-${Date.now()}-${n++}`
      const done = new Promise<boolean>((r) => { waiters.set(id, r); setTimeout(() => r(false), 15_000) })
      runner.push({ type: 'web_action', id, turn_id: 1, action: beat.act })
      const ok = await done
      if (!ok && !stopped) { runner.voice('speaking'); runner.say('That didn’t work, so I stopped here.', true); await sleep(1500); break }
      if (beat.act.action === 'navigate') return // the page is leaving; the next page starts fresh
    }
  }
  speaking = false
  if (!stopped) { runner.voice('listening'); await sleep(2500) }
  end()
  log('demo: finished')
}

export function stopDemo(): void {
  playing?.stop()
}
