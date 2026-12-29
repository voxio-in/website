// How a page ends: one landscape that holds everything. The question and its button stand on
// the photograph, the footer in the shade at the bottom, so there is never a screen of photograph with
// nothing on it. The photo keeps its own colours and starts at a clean edge: fading it into the pale page
// was tried in grey, gold and cyan, and spoiled the pictures each time.
// Every scene can be walked around (Orbit), and someone is always sitting or standing in it: empty chairs made
// the site look like a furniture shop.

import { ButtonLink } from '#/components/site/Button'
import SiteFooter from '#/components/site/SiteFooter'
import Orbit from '#/components/site/Orbit'
import { asset } from '#/lib/asset'

const SCENES = {
  forest: 'A woman in a teal armchair in a sunlit forest clearing talks towards an empty gold armchair.', // Home
  avatar: 'Among ferns in a dark forest, a young man in a teal armchair asks something of an empty gold one.',   // 3D avatars
  phone: 'A woman in a pale coat talks on a desk telephone in front of a low gold sun.',            // Phone agent
  web: 'A young man in a teal armchair smiles and talks to the laptop on his knees, a misty ridge behind him.',                    // Website helper
  hill: 'A woman listens from a gold armchair on a sunlit hill beside dark pines.',                  // Customers
  price: 'In a forest covered in golden leaves, a woman in a gold armchair listens to an empty teal one.', // Pricing
  about: 'Under the stars, a man in a gold armchair leans towards an empty teal one, a lantern between them.', // About
} as const

export default function Ending({ scene, title, button }: { scene: keyof typeof SCENES; title: string; button: string }) {
  return (
    <section className="tc">
      <Orbit photo={asset(`/assets/ends/${scene}.webp`)} clip={(small) => asset(`/assets/ends/${scene}${small ? '-small' : ''}.mp4`)} at={[0.5, scene === 'phone' ? 0.65 : 0.9]} alt={SCENES[scene]} />
      <div className="tc-words"><h2>{title}</h2><ButtonLink tone="gold" to="/contact">{button}</ButtonLink></div>
      <div className="tc-foot vx-dark"><SiteFooter /></div>
    </section>
  )
}
