// What a trainee sees after a talk: the review, laid out the way the product shows it. The question
// they never asked stands out, because that is the point of the product (rulebook 5, 17, 29).

import Reveal from '#/components/site/Reveal'
import { EXAMPLE_REVIEW as R } from '#/lib/exampleReview'

export default function ReviewCard() {
  return (
    <Reveal className="vx-review">
      <header>
        <span>Review</span>
        <span>{R.who} · {R.length}</span>
      </header>
      <dl>
        <div><dt>Went well</dt><dd>{R.wentWell}</dd></div>
        <div><dt>Asked about</dt><dd><ul>{R.asked.map((a) => <li key={a}>{a}</li>)}</ul></dd></div>
        <div className="vx-review-miss"><dt>Never asked</dt><dd>{R.neverAsked}</dd></div>
        <div><dt>Turning point</dt><dd>{R.turn}</dd></div>
      </dl>
      <figure>
        <figcaption>Try next time</figcaption>
        <blockquote>&ldquo;{R.next}&rdquo;</blockquote>
      </figure>
    </Reveal>
  )
}
