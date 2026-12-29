// "Who is it for?": a person, the buyer's worry in the buyer's own words, and what answers it. On Home the
// answer is a room to go into; on the product pages it is one line. Nobody here is anywhere else on the site.

import type { CSSProperties } from 'react'

import { asset } from '#/lib/asset'

export type FitItem = { file: string; alt: string; said: string; answer: string; onGo?: () => void }

export default function Fit({ items }: { items: readonly FitItem[] }) {
  return (
    <section className="fr fr-fit">
      <h2>Who is it for?</h2>
      <ul style={{ '--n': items.length } as CSSProperties}>
        {items.map((x) => {
          const all = (
            <>
              <img src={asset(`/assets/people/fit-${x.file}.webp`)} width={1080} height={1340} alt={x.alt} loading="lazy" />
              <b>“{x.said}”</b>
              <span className={x.onGo ? 'vx-link' : undefined}>{x.answer}</span>
            </>
          )
          return <li key={x.file}>{x.onGo ? <button type="button" onClick={x.onGo}>{all}</button> : <div>{all}</div>}</li>
        })}
      </ul>
    </section>
  )
}
