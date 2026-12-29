// Asks the dashboard's VAvo corner to play one scene, for a secret the person set off.
// Free to call from anywhere; it does nothing outside the dashboard.

export const VAVO_EVENT = 'vavo-scene'

export function vavoSays(id: string) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(VAVO_EVENT, { detail: id }))
}
