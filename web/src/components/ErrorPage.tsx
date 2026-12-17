// Shown in place of a page that broke while opening. The menu around it keeps working; the technical
// reason is there to copy to us, folded away.

import { useRouter, type ErrorComponentProps } from '@tanstack/react-router'

export default function ErrorPage({ error, reset }: ErrorComponentProps) {
  const router = useRouter()
  return (
    <div className="vx-broke" role="alert">
      <h1>This page did not open</h1>
      <p>Try it again. If it still does not open, write to us and paste the reason below.</p>
      <button type="button" className="vx-btn vx-btn--ink" onClick={() => { reset(); void router.invalidate() }}>Try again</button>
      <details>
        <summary>The reason</summary>
        <code>{error instanceof Error ? error.message : String(error)}</code>
      </details>
    </div>
  )
}
