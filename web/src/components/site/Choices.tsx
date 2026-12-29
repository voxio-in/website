// A few answers to tap, joined into one block at the top of a form's box (Combo). The chosen one turns dark.

export default function Choices<T extends string>({ label, name, options, value, onChange }: {
  label: string
  name: string
  options: readonly { id: T; name: string }[]
  value: T | null
  onChange: (id: T) => void
}) {
  return (
    <div className="vx-choices" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <label key={o.id}>
          <input type="radio" name={name} value={o.id} checked={o.id === value} onChange={() => onChange(o.id)} />
          {o.name}
        </label>
      ))}
    </div>
  )
}
