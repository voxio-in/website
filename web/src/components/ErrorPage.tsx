// Shown in place of a page that broke while opening. The menu around it keeps working; the technical
// reason is there to copy to us, folded away. On the live site it is a short code, never the raw
// message: server errors can name databases, hosts and accounts. In dev the full message shows.

import { useRouter, type ErrorComponentProps } from '@tanstack/react-router'

import { draft } from '#/lib/draft'

/** The same message always gives the same code, so a pasted code can be matched to the server log. */
const code = (text: string) => { let h = 0; for (const c of text) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36).toUpperCase() }

export default function ErrorPage({ error, reset }: ErrorComponentProps) {
  const router = useRouter()
  return (
    <div className="vx-broke" role="alert">
      <h1>This page did not open</h1>
      <p>Try it again. If it still does not open, write to us and paste the reason below.</p>
      <button type="button" className="vx-btn vx-btn--ink" onClick={() => { reset(); void router.invalidate() }}>Try again</button>
      <details>
        <summary>The reason</summary>
        <code>{(() => { const m = error instanceof Error ? error.message : String(error); return draft ? m : `Error ${code(m)}` })()}</code>
      </details>
    </div>
  )
}
