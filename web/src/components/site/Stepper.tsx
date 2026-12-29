import { useId } from 'react'

/** A number you can type, with a button on each side to lower and raise it.
 *  What you type is kept inside 0..max when you leave the box, so the box and the sum always agree. */
export default function Stepper({ label, value, step, max, onChange }: {
  label: string
  value: string
  step: number
  max: number
  onChange: (value: string) => void
}) {
  const id = useId()
  const fit = (n: number) => Math.min(max, Math.max(0, Math.floor(n || 0)))
  const now = fit(Number(value))
  const move = (by: number) => onChange(String(fit(now + by)))
  return (
    <div className="vx-step">
      <label htmlFor={id}>{label}</label>
      <div>
        <button type="button" aria-label={`${label}: ${step} fewer`} disabled={now <= 0} onClick={() => move(-step)}>&minus;</button>
        <input id={id} type="number" inputMode="numeric" min={0} max={max} value={value}
          onChange={(e) => onChange(Number(e.target.value) > max ? String(max) : e.target.value)}
          onBlur={() => onChange(String(now))} />
        <button type="button" aria-label={`${label}: ${step} more`} disabled={now >= max} onClick={() => move(step)}>+</button>
      </div>
    </div>
  )
}
