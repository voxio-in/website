// A conversation as message bubbles, the way a phone shows one: theirs on the left, yours on the right,
// a tail on the last of a run. The agent is gold on the left, the person dark cyan on the right, on every
// page: the live call and its example on /calling, and the three moments on /about.

export type Line = { who: 'them' | 'me'; text: string; /** Still being said. */ open?: boolean; /** Stopped by the other one talking. */ cut?: boolean; /** What happens before it is said, in words between the bubbles. */ note?: string }

/** `next`: who is about to speak, shown as three dots. */
export default function Messages({ lines, next, label, live }: { lines: readonly Line[]; next?: Line['who'] | null; label: string; live?: boolean }) {
  return (
    <ol className="msg" aria-label={label} role={live ? 'log' : undefined}>
      {lines.map((l, i) => [
        l.note ? <li key={`${i}-note`} className="msg-note">{l.note}</li> : null,
        <li key={i} data-who={l.who} data-tail={(lines[i + 1]?.who ?? (next || null)) !== l.who || undefined}>
          <p>{l.text}{l.cut ? '…' : ''}</p>
        </li>,
      ])}
      {next ? <li key="next" data-who={next} data-tail aria-hidden="true"><p className="msg-dots"><i /><i /><i /></p></li> : null}
    </ol>
  )
}
