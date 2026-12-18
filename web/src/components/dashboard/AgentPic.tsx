// An agent's picture, the same everywhere: its own face when it has one, else a nature
// tile that stays with it (chosen by its key), so people find it by sight in any list.

import type { AgentFace } from '#/lib/dashboard/types'
import { tileOf } from '#/lib/dashboard/tiles'
import { FaceMedia } from './kit/FaceMedia'
import { asset } from '#/lib/asset'

export function AgentPic({ id, tile, face, size = 72, className = '' }: { id?: string; tile?: string; face?: AgentFace; size?: number; className?: string }) {
  return (
    <span className={`db-pic ${className}`} style={{ '--pic': `${size}px` } as React.CSSProperties} aria-hidden>
      {face ? <FaceMedia src={face.src} type={face.type} /> : <img src={asset(`/assets/nature/${tile ?? tileOf(id ?? '')}-640.webp`)} alt="" loading="lazy" />}
    </span>
  )
}
