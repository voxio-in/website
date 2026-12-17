/** True when the visitor's device asks for less movement. */
export const calm = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
