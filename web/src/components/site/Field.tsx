import type { ReactNode } from 'react'

/** A labelled form field. `hint` is for the ones that can be left empty. */
export default function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label className="vx-field">
      <span>{label}{hint ? <small>{hint}</small> : null}</span>
      {children}
      {error ? <em role="alert">{error}</em> : null}
    </label>
  )
}
