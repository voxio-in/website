// A link to give to someone: the address, Copy and Open, joined. `children` adds more buttons.

import { CopyButton, ExpandButton } from '#/components/dashboard/kit/ExpandButton'
import type { ReactNode } from 'react'

import Icon from '#/components/dashboard/Icon'

export function LinkField({ url, label = 'Link', children }: { url: string; label?: string; children?: ReactNode }) {
  return (
    <div className="db-btngroup db-lookgroup db-linkgroup" role="group" aria-label={label}>
      <label className="db-gfield is-wide">
        <span className="db-look-cap">{label}</span>
        <input className="db-in" readOnly value={url} onFocus={(e) => e.currentTarget.select()} />
      </label>
      <span className="db-btngroup is-icons">
        <CopyButton text={url} className="db-gbtn-tall" aria-label="Copy link" />
        <ExpandButton href={url} icon={<Icon name="eye" size={20} />} label="Open" className="db-gbtn-tall" aria-label="Open link" />
        {children}
      </span>
    </div>
  )
}
