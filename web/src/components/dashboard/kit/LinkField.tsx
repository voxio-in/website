// A link to give to someone: the address, Copy and Open, joined. `children` adds more buttons.

import { useState, type ReactNode } from 'react'

import Icon from '#/components/dashboard/Icon'

export function LinkField({ url, label = 'Link', children }: { url: string; label?: string; children?: ReactNode }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(url) } catch { return }
    setCopied(true)
    setTimeout(() => setCopied(false), 1200)
  }
  return (
    <div className="db-btngroup db-lookgroup db-linkgroup" role="group" aria-label={label}>
      <label className="db-gfield is-wide">
        <span className="db-look-cap">{label}</span>
        <input className="db-in" readOnly value={url} onFocus={(e) => e.currentTarget.select()} />
      </label>
      <span className="db-btngroup is-icons">
        <button type="button" className="db-gbtn db-gbtn-tall" aria-label="Copy link" onClick={() => void copy()}>
          <Icon name={copied ? 'check' : 'copy'} size={18} /><span className="db-gbtn-label">{copied ? 'Copied' : 'Copy'}</span>
        </button>
        <a className="db-gbtn db-gbtn-tall" href={url} target="_blank" rel="noreferrer" aria-label="Open link">
          <Icon name="eye" size={18} /><span className="db-gbtn-label">Open</span>
        </a>
        {children}
      </span>
    </div>
  )
}
