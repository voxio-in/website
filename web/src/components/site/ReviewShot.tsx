// The real review screen, above the written example. A dev-only placeholder until the screenshot exists.

import { draft } from '#/lib/draft'
import { REVIEW_SHOT } from '#/lib/recordings'

export default function ReviewShot() {
  if (REVIEW_SHOT) return <img className="vx-review-shot" src={REVIEW_SHOT} alt="The review screen a person sees after a talk" loading="lazy" />
  return draft ? <p className="vx-review-shot vx-soon">Placeholder: a screenshot of the real review screen</p> : null
}
