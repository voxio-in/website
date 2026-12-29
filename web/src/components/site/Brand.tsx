// The logo and the name. A right click offers the proper files instead of a blurry screenshot.

import { useEffect, useRef, useState } from 'react'

import SiteLink from '#/components/site/SiteLink'

const FILES = [
  { href: '/assets/brand/voxio-mark-dark.svg', name: 'For light backgrounds' },
  { href: '/assets/brand/voxio-mark-light.svg', name: 'For dark backgrounds' },
]

/** VAvo, still. On the public site he is only the logo. --head is his colour on this background. */
function Mark() {
  return (
    <svg className="vx-brand-mark" viewBox="-30 -25 60 50" width="42" height="35" aria-hidden="true">
      <rect x="-27" y="-22" width="54" height="44" rx="17" fill="var(--head)" />
      <ellipse cx="-11.5" cy="-2" rx="9.4" ry="10.4" fill="#fff" />
      <ellipse cx="11.5" cy="-2" rx="9.4" ry="10.4" fill="#fff" />
      <path d="M0 -7.5L6.6 6.5L0 1.6L-6.6 6.5z" transform="translate(-11.5 -2) scale(.7) rotate(180)" fill="#062a30" />
      <path d="M0 -7.5L6.6 6.5L0 1.6L-6.6 6.5z" transform="translate(11.5 -2) scale(.7)" fill="#ffc814" stroke="#03191d" strokeWidth="1.9" />
    </svg>
  )
}

export default function Brand({ onFollow }: { onFollow?: () => void }) {
  const [files, setFiles] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!files) return
    const away = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !box.current?.contains(e.target as Node)) setFiles(false)
    }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', away)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', away)
    }
  }, [files])

  return (
    <div className="vx-brand" ref={box}>
      <SiteLink to="/" aria-label="VoxioAgents, home" onClick={onFollow} onContextMenu={(e) => { e.preventDefault(); setFiles(true) }}>
        <Mark />
        <span>voxioagents</span>
      </SiteLink>
      {files ? (
        <div className="vx-brand-files">
          <p>Need the logo? Here are the proper files.</p>
          {FILES.map((f) => <a key={f.href} href={f.href} download onClick={() => setFiles(false)}>{f.name}</a>)}
        </div>
      ) : null}
    </div>
  )
}
