// Who is signed in, for the pages' beforeLoad. The browser keeps the answer, so moving between
// pages never waits for it; after a minute it asks again in the background. This decides only what
// is shown: every server function checks the person itself.

import { getViewer, type Viewer } from '#/server/auth'

const FRESH_MS = 60_000
let kept: { at: number; viewer: Viewer } | null = null

async function ask(): Promise<Viewer | null> {
  const viewer = await getViewer()
  kept = viewer && { at: Date.now(), viewer }
  return viewer
}

export async function viewer(): Promise<Viewer | null> {
  // The server answers many people at once, so it keeps nothing here.
  if (typeof window === 'undefined') return getViewer()
  if (!kept) return ask()
  const { viewer: known, at } = kept
  if (Date.now() - at > FRESH_MS) {
    kept.at = Date.now()
    void ask().catch(() => {})
  }
  return known
}

/** The page came with the answer from the server: the first click needn't ask for it again. */
export const keepViewer = (viewer: Viewer) => { kept ??= { at: Date.now(), viewer } }

/** After signing out, or when the person's details change. */
export const forgetViewer = () => { kept = null }
