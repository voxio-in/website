// Who is behind Voxio, for /about. Each part stays off the page until it is filled in.
// To add the photo: put founder.jpg in src/assets/people, then write the name below.

const PHOTOS = import.meta.glob<string>('../assets/people/*.{jpg,png,webp}', { eager: true, query: '?url', import: 'default' })

export const FOUNDER = {
  name: '',
  /** One or two sentences, in your own words: why you started this. */
  why: '',
  photo: Object.values(PHOTOS)[0] ?? null,
}

/** The filmed series. Add each episode when it is published. */
export const EPISODES: { title: string; note: string; url: string }[] = []

/** A calendar link shown after someone sends the Book a demo form. Empty = not shown. */
export const BOOKING_URL = ''
