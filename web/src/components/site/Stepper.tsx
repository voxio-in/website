import { useId } from 'react'

/** A number you can type, with a button on each side to lower and raise it. */
export default function Stepper({ label, value, step, max, onChange }: {
  label: string
  value: string
  step: number
  max: number
  onChange: (value: string) => void
}) {
  const id = useId()
  const now = Math.floor(Number(value) || 0)
  const move = (by: number) => onChange(String(Math.min(max, Math.max(0, now + by))))
  return (
    <div className="vx-step">
      <label htmlFor={id}>{label}</label>
      <div>
        <button type="button" aria-label={`${label}: ${step} fewer`} disabled={now <= 0} onClick={() => move(-step)}>&minus;</button>
        <input id={id} type="number" inputMode="numeric" min={0} max={max} value={value} onChange={(e) => onChange(e.target.value)} />
        <button type="button" aria-label={`${label}: ${step} more`} disabled={now >= max} onClick={() => move(step)}>+</button>
      </div>
    </div>
  )
}
