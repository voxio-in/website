// Messages to us: the form on /contact, and the one on /access for a password or an account.
//
// This used to compose a mailto: draft and hand it to the visitor's mail app,
// which meant every enquiry depended on them having a mail client configured
// and on the address in that link being live. It was not. Nothing was stored
// and nothing was sent, so the form looked like it worked and lost everything
// put into it.
//
// It writes to the database now. The ContactSubmission table has been in the
// schema the whole time with nothing writing to it — this is what it is for.

import { createServerFn } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'

import { emailProblem, loginProblem, reachProblem } from '#/lib/reach'
import { isAbout, type About } from '#/lib/topics'
import { db, withDb } from '#/server/db'

export type ContactInput = {
  /** What it is about, when they chose something. */
  about: About | null
  /** Empty when they didn't give one. */
  name: string
  /** A phone number or an email address, whichever they gave. For a password: what they log in with. */
  reach: string
  org: string
  message: string
}

export type ContactResult = { ok: true } | { ok: false; reason: string }

/** Enough to keep a bored visitor from filling the table, not a real defence. */
const MAX_PER_IP_PER_DAY = Number(process.env.CONTACT_LIMIT_PER_IP_DAY) || 8

/* Long enough for a real enquiry and short enough that the column cannot be
   used as storage. The textarea is the only field anyone writes prose into. */
const LIMITS = { name: 120, org: 160, reach: 200, message: 4000 }

function clientIp(): string | null {
  const h = getRequest().headers
  const fwd = h.get('x-forwarded-for')
  if (fwd) return fwd.split(',')[0]!.trim()
  return h.get('x-real-ip')
}

function clean(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

export const submitContact = createServerFn({ method: 'POST' })
  .inputValidator((data: ContactInput) => data)
  .handler(async ({ data }): Promise<ContactResult> => {
    const name = clean(data.name, LIMITS.name)
    const reach = clean(data.reach, LIMITS.reach)
    const byEmail = reach.includes('@')
    const about = isAbout(data.about) ? data.about : null

    const wrong = (about === 'password' ? loginProblem : about === 'account' ? emailProblem : reachProblem)(reach)
    if (wrong) return { ok: false, reason: wrong }

    const ip = clientIp()
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)

    if (ip) {
      const used = await withDb(() =>
        db.contactSubmission.count({
          where: { ip, createdAt: { gte: dayAgo } },
        }),
      )
      if (used >= MAX_PER_IP_PER_DAY) {
        return {
          ok: false,
          reason: 'We already have a few messages from you today. We’ll be in touch.',
        }
      }
    }

    await withDb(() =>
      db.contactSubmission.create({
        data: {
          name: name || reach,
          // This column is required too, so a phone-only enquiry leaves it empty and puts the number first in the message.
          email: byEmail ? reach : '',
          org: clean(data.org, LIMITS.org) || null,
          surface: about,
          message: [!byEmail && `${about === 'password' ? 'Username' : 'Phone'}: ${reach}`, clean(data.message, LIMITS.message)].filter(Boolean).join('\n\n') || null,
          ip,
          userAgent: getRequest().headers.get('user-agent'),
        },
      }),
    )

    return { ok: true }
  })
