// A date and time in the reader's own time zone. The server doesn't know that zone, so the page
// arrives in UTC and changes to the reader's as soon as the browser has it.

import { useHydrated } from '@tanstack/react-router'

import { ago, fmtDate, fmtDay } from '#/lib/dashboard/format'

export function When({ at, day, relative, className }: {
  at?: string | null
  /** The date without the time. */
  day?: boolean
  /** "3 hours ago", with the exact time on hover. */
  relative?: boolean
  className?: string
}) {
  const zone = useHydrated() ? undefined : 'UTC'
  if (!at) return <span className={className}>—</span>
  const exact = fmtDate(at, zone)
  return (
    <time className={className} dateTime={at} title={relative || day ? exact : undefined} suppressHydrationWarning={relative}>
      {relative ? ago(at) : day ? fmtDay(at, zone) : exact}
    </time>
  )
}
