// Confirming an agent's deletion: what goes, what stays, and a box to tick before Delete works.

import { useState } from 'react'

import { Dialog } from '#/components/dashboard/ui'

export function DeleteFlowDialog({ name, open, onOpenChange, onDelete }: {
  name: string
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Resolves when the delete is done; the dialog stays open (and busy) until then. */
  onDelete: () => Promise<void>
}) {
  const [sure, setSure] = useState(false)
  const [busy, setBusy] = useState(false)
  if (!open) return null

  const close = () => {
    if (busy) return
    setSure(false)
    onOpenChange(false)
  }
  const confirm = async () => {
    setBusy(true)
    try { await onDelete() } finally { setBusy(false); setSure(false) }
  }

  return (
    <Dialog title={`Delete “${name}”?`} onClose={close}>
      <p>The agent stops working right away: its key is turned off and its phone numbers are freed. Its past conversations stay in your list, marked “Deleted”, but can’t be opened.</p>
      <label className="db-tick">
        <input type="checkbox" checked={sure} disabled={busy} onChange={(e) => setSure(e.target.checked)} />
        I understand this can’t be undone
      </label>
      <div className="db-btngroup db-dialog-split is-two">
        <button type="button" className="db-gbtn" disabled={busy} onClick={close}>Keep it</button>
        <button type="button" className="db-gbtn is-danger" disabled={!sure || busy} onClick={() => void confirm()}>{busy ? 'Deleting…' : 'Delete'}</button>
      </div>
    </Dialog>
  )
}
