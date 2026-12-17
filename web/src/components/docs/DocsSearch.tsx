// Search, opened from the bar or with Ctrl K. Arrow keys move through the results and Enter opens one.

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from '@tanstack/react-router'

import { search, searchIndex, type Hit } from '#/lib/docs/search'

const IDEAS = ['The agent cuts people off', 'Answer faster', 'Hindi and English together', 'Transfer to a person', 'Change the button colour']
type Items = Awaited<ReturnType<typeof searchIndex>>

export default function DocsSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null)
  const router = useRouter()
  const [items, setItems] = useState<Items | null>(null)
  const [failed, setFailed] = useState(false)
  const [query, setQuery] = useState('')
  const [at, setAt] = useState(0)

  useEffect(() => {
    const el = box.current
    if (!el) return
    if (!open) return el.close()
    if (!el.open) el.showModal()
    setFailed(false)
    searchIndex().then(setItems, () => setFailed(true))
  }, [open])

  const found = useMemo(() => (items ? search(items, query) : { settings: [], pages: [] }), [items, query])
  const hits = [...found.settings, ...found.pages]
  const go = (hit?: Hit) => {
    if (!hit) return
    const [to, hash] = hit.href.split('#')
    onClose()
    void router.navigate({ to: to!, hash })
  }
  const group = (title: string, list: Hit[], from: number) => list.length ? (
    <section>
      <h2>{title}</h2>
      <ul>
        {list.map((h, i) => (
          <li key={h.href}>
            <button type="button" id={`dx-hit-${from + i}`} data-on={at === from + i || undefined} onPointerMove={() => setAt(from + i)} onClick={() => go(h)}>
              <b>{h.title}</b>{h.key ? <code className="dx-code">{h.key}</code> : null}<small>{h.where}</small>
            </button>
          </li>
        ))}
      </ul>
    </section>
  ) : null

  return (
    <dialog ref={box} className="dx-find" aria-label="Search the docs" onClose={onClose} onClick={(e) => { if (e.target === box.current) onClose() }}>
      <div className="dx-find-in">
        <div className="dx-find-bar">
          <input
            type="search" autoFocus value={query} placeholder="What do you want to do?" aria-label="What do you want to do?"
            aria-activedescendant={hits.length ? `dx-hit-${at}` : undefined}
            onChange={(e) => { setQuery(e.target.value); setAt(0) }}
            onKeyDown={(e) => {
              const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
              if (step && hits.length) {
                e.preventDefault()
                const next = (at + step + hits.length) % hits.length
                setAt(next)
                document.getElementById(`dx-hit-${next}`)?.scrollIntoView({ block: 'nearest' })
              } else if (e.key === 'Enter') go(hits[at])
            }}
          />
          <button type="button" onClick={onClose}>Close</button>
        </div>
        <div className="dx-find-list" aria-live="polite">
          {failed ? <p>Search could not load. Check your connection and open it again.</p>
            : !query.trim() ? (
              <section><h2>People often look for</h2><ul className="dx-ideas">{IDEAS.map((t) => <li key={t}><button type="button" onClick={() => { setQuery(t); setAt(0); box.current?.querySelector('input')?.focus() }}>{t}</button></li>)}</ul></section>
            ) : !items ? <p>Searching…</p>
              : hits.length ? <>{group('Settings', found.settings, 0)}{group('Pages', found.pages, found.settings.length)}</>
                : <p>Nothing found for “{query.trim()}”. Try fewer words, or a word such as “voice”, “button” or “phone”.</p>}
        </div>
      </div>
    </dialog>
  )
}
