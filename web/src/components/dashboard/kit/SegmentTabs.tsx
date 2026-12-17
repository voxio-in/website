// A few choices side by side, joined; the chosen one is filled in.

export function SegmentTabs<T extends string>({ label, value, options, onChange }: {
  label: string
  value: T | null
  options: readonly { value: T; label: string }[]
  onChange: (v: T) => void
}) {
  return (
    <div className="db-btngroup" role="radiogroup" aria-label={label}>
      {options.map((o) => {
        const on = o.value === value
        return (
          <button key={o.value} type="button" role="radio" aria-checked={on} className={`db-gbtn${on ? ' is-sel' : ''}`} onClick={() => onChange(o.value)}>{o.label}</button>
        )
      })}
    </div>
  )
}
