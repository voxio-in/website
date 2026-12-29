// Confirming an agent's deletion: what goes, what stays, and a box to tick before Delete works.

import { useState } from 'react'

import { Dialog, DialogActions } from '#/components/dashboard/ui'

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
      <DialogActions danger cancel="Keep it" onCancel={close} busy={busy} disabled={!sure} onAction={() => void confirm()} action={busy ? 'Deleting…' : 'Delete'} />
    </Dialog>
  )
}
