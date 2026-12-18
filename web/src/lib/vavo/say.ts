// Asks the dashboard's VAvo corner to play one scene: after a save, on a moment, for a secret.
// Free to call from anywhere; it does nothing outside the dashboard.

export const VAVO_EVENT = 'vavo-scene'

export function vavoSays(id: string) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(VAVO_EVENT, { detail: id }))
}

/** After a save: a short scene from the saving pool. */
export const vavoSaved = () => vavoSays('place:save')
