// The end of every public page. Inside a closing photo it takes that photo's colours.

import { LEGAL, MAIN, PRODUCTS } from '#/components/site/places'
import SiteLink from '#/components/site/SiteLink'

/** One quiet line, different on each shape of screen. styles/site/shapes.css shows one of them. */
const LINES = {
  any: 'The patient in the demo is fine. There is no patient.',
  watch: 'You’re reading this on your wrist. He can wait.',
  cover: 'Small screen. The avatars don’t mind.',
  sideways: 'You turned your phone, so we moved the desert.',
  tablet: 'Try it sideways. The page has another layout.',
  unfolded: 'You unfolded it. We drew a page for that.',
  book: 'Half folded, like a book. Nothing is printed on the crease.',
  laptop: 'Half folded, like a laptop. The avatar gets the half that stands up.',
  wide: 'That is a lot of desert.',
}

export default function SiteFooter() {
  return (
    <footer className="vx-foot">
      <nav aria-label="Footer">
        <div>{PRODUCTS.map((l) => <SiteLink key={l.to} to={l.to}>{l.name}</SiteLink>)}</div>
        <div>{MAIN.map((l) => <SiteLink key={l.to} to={l.to}>{l.name}</SiteLink>)}</div>
        <div>
          {LEGAL.map((l) => <SiteLink key={l.to} to={l.to}>{l.name}</SiteLink>)}
          <SiteLink to="/login">Log in</SiteLink>
          <SiteLink to="/signup">Sign up</SiteLink>
        </div>
      </nav>
      <p>&copy; 2026 Voxio. Singapore and India. {Object.entries(LINES).map(([shape, line]) => <span key={shape} data-shape={shape}>{line}</span>)}</p>
    </footer>
  )
}
