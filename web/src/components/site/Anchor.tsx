// A price line the founder has not set yet shows as a placeholder in dev and is left out in
// production, so no price is ever guessed (rulebook 27, 28).

import { draft } from '#/lib/draft'
import { PRICES_SHOWN } from '#/lib/price'

export default function PriceAnchor({ text, what }: { text: string | null; what: string }) {
  if (!PRICES_SHOWN) return null
  if (text) return <p className="vx-anchor">{text}</p>
  return draft ? <p className="vx-anchor vx-soon">Placeholder: starting price for {what}</p> : null
}
