// How the person did: the agent's score as a ring, its feedback beside it. Shown the same way in a
// test, on a shared link and in a saved conversation.

import { Markdown } from '#/components/assistant/Markdown'
import { feedbackMarkdown, type Result } from '#/lib/dashboard/result'

export function ResultCard({ result: { score, feedback } }: { result: Result }) {
  return (
    <section className={`db-result${score && feedback ? '' : ' is-one'}`} aria-label="Result">
      {score && (
        <div className="db-result-ring" role="img" aria-label={`Score: ${score.text}`}>
          <svg viewBox="0 0 120 120" aria-hidden>
            <circle cx="60" cy="60" r="50" />
            {score.part > 0 && <circle className="is-part" cx="60" cy="60" r="50" pathLength={100} strokeDasharray={`${score.part * 100} 100`} />}
          </svg>
          <span aria-hidden><b>{score.text}</b>Score</span>
        </div>
      )}
      {feedback && (
        <div className="db-result-words">
          <h3>Feedback</h3>
          <Markdown text={feedbackMarkdown(feedback)} />
        </div>
      )}
    </section>
  )
}
