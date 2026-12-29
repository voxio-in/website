// Back or forward 10 seconds: a round arrow with the number standing clear inside it. Every player uses it.

export function SkipIcon({ back, size = 26 }: { back?: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {/* Only the arrow is mirrored, so the number always reads the right way round. */}
      <g transform={back ? undefined : 'matrix(-1 0 0 1 24 0)'}><path d="M2.6 12.6a9.4 9.4 0 1 0 3-6.9L2.9 8.3" /><path d="M2.6 3.6v4.8h4.8" /></g>
      <text x="12" y="15.6" textAnchor="middle" fontSize="7.6" fontWeight="600" letterSpacing="-0.2" fill="currentColor" stroke="none">10</text>
    </svg>
  )
}
