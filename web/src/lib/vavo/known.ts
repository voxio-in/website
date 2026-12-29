// What scenes may draw about this person. Pages that already have it say so (Home, the Agents list).

export const known: {
  /** Their agents' names. */
  names: string[]
  /** Conversations on each of the last seven days, oldest first. */
  week?: number[]
} = { names: [] }
