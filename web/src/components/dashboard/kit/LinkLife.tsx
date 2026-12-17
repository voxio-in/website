// How long a public link lasts: four usual lengths, or your own. Used by every link that ends.

import { useState } from 'react'

import { Dropdown, NumberUnit } from '#/components/dashboard/controls'
import { SegmentTabs } from './SegmentTabs'

const UNITS = { minutes: 1, hours: 60, days: 1440 } as const
type Unit = keyof typeof UNITS
const LENGTHS = [
  { value: '60', label: '1 hour' }, { value: '1440', label: '1 day' }, { value: '10080', label: '7 days' },
  { value: '43200', label: '30 days' }, { value: 'custom', label: 'Custom' },
] as const

/** From 5 minutes to 30 days, as the server checks again (server/links.server.ts). */
export const lifeOk = (minutes: number) => minutes >= 5 && minutes <= 43200

export function LinkLife({ onChange }: { /** In minutes. */ onChange: (minutes: number) => void }) {
  const [pick, setPick] = useState<(typeof LENGTHS)[number]['value']>('1440')
  const [n, setN] = useState(2)
  const [unit, setUnit] = useState<Unit>('hours')
  const own = (count: number, u: Unit) => { setN(count); setUnit(u); onChange(Math.round(count * UNITS[u])) }
  return (
    <div className="db-linklife">
      <SegmentTabs label="How long the link works" value={pick} options={LENGTHS}
        onChange={(v) => { setPick(v); onChange(v === 'custom' ? n * UNITS[unit] : Number(v)) }} />
      {pick === 'custom' && (
        <span className="db-lab-pair">
          <NumberUnit value={n} unit="" min={1} step={1} onChange={(v) => own(Math.max(1, v || 1), unit)} />
          <Dropdown aria-label="Minutes, hours or days" value={unit} onChange={(v) => own(n, v as Unit)}
            options={[{ value: 'minutes', label: 'Minutes' }, { value: 'hours', label: 'Hours' }, { value: 'days', label: 'Days' }]} />
        </span>
      )}
      {pick === 'custom' && !lifeOk(n * UNITS[unit]) && <p className="db-fhelp" role="alert">A link can last from 5 minutes to 30 days.</p>}
    </div>
  )
}

/** How long until it ends, in words. */
export function timeLeft(iso: string) {
  const m = Math.max(0, Math.round((Date.parse(iso) - Date.now()) / 60_000))
  return m < 60 ? `${m} min left` : m < 2880 ? `${Math.round(m / 60)} h left` : `${Math.round(m / 1440)} days left`
}
