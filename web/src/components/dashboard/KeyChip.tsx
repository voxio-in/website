// An API key as a lit chip: masked value, then reveal / copy / rotate icons.
// Rotate asks for confirmation in a small popover.

import { CopyButton, ExpandButton } from '#/components/dashboard/kit/ExpandButton'
import { useState } from 'react'

import { maskKey } from '#/lib/dashboard/client'
import Icon from './Icon'

export default function KeyChip({ value, onRotate, label = 'API key' }: { value: string; onRotate: () => void; label?: string }) {
  const [shown, setShown] = useState(false)
  const [confirm, setConfirm] = useState(false)
  return (
    <div className="db-keychip">
      <span className="db-keychip-label"><Icon name="bolt" size={16} />{label}</span>
      <code>{shown ? value : maskKey(value)}</code>
      <span className="db-btngroup is-icons" role="group" aria-label={`${label} actions`}>
        <ExpandButton icon={<Icon name={shown ? 'eyeOff' : 'eye'} size={18} />} label={shown ? 'Hide' : 'Reveal'} onClick={() => setShown(!shown)} />
        <CopyButton text={value} />
        <ExpandButton icon={<Icon name="rotate" size={18} />} label="Rotate" open={confirm} onClick={() => setConfirm(!confirm)} aria-expanded={confirm} />
      </span>
      {confirm && (
        <span className="db-popover" role="dialog">
          <b>Issue a new key?</b>
          <span>The current key stops working straight away.</span>
          <span className="db-popover-actions">
            <button className="db-btn" onClick={() => setConfirm(false)}>Cancel</button>
            <button className="db-btn db-danger" onClick={() => { setConfirm(false); onRotate() }}>Rotate</button>
          </span>
        </span>
      )}
    </div>
  )
}
