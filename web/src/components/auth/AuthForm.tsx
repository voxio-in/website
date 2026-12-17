// The form on log in and sign up: check, send, say what went wrong above the button, or go on to
// where the visitor was headed. The inputs keep their own values, so what a password manager
// fills in is always what gets sent.

import { useId, useState, type ComponentProps, type FormEvent, type ReactNode } from 'react'
import { useNavigate, useRouter } from '@tanstack/react-router'

import { Button } from '#/components/site/Button'
import Combo from '#/components/site/Combo'
import Field from '#/components/site/Field'
import PasswordField from '#/components/site/PasswordField'
import { safeNext } from '#/lib/safe-next'
import type { AuthResult } from '#/server/auth'

type Problem<Name> = { text: string; field?: Name }
type Input<Name> = { name: Name; label: string } & Omit<ComponentProps<'input'>, 'name'>

export default function AuthForm<Name extends string>({ fields, check, send, next, button, sending, help, children }: {
  fields: Input<Name>[]
  /** What is wrong before sending, if anything. */
  check: (values: Record<Name, string>) => Problem<Name> | null
  send: (values: Record<Name, string>) => Promise<AuthResult>
  next?: string
  button: string
  /** On the button while it sends. */
  sending: string
  /** A way out, shown when the server says no. */
  help?: ReactNode
  /** Between the fields and the button. */
  children?: ReactNode
}) {
  const navigate = useNavigate()
  const router = useRouter()
  const noteId = useId()
  const [problem, setProblem] = useState<{ text: string; field?: string; refused?: boolean } | null>(null)
  const [busy, setBusy] = useState(false)

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (busy) return
    const form = e.currentTarget
    const values = Object.fromEntries(new FormData(form)) as Record<Name, string>
    const fail = (p: NonNullable<typeof problem>) => {
      setProblem(p)
      const input = p.field ? form.elements.namedItem(p.field) : null
      if (input instanceof HTMLInputElement) input.focus()
    }

    const wrong = check(values)
    if (wrong) return fail(wrong)
    setBusy(true)
    setProblem(null)
    try {
      const res = await send(values)
      if (!res.ok) return fail({ text: res.reason, field: res.field, refused: true })
      // Drop anything cached for whoever was signed in before, then go. Not invalidate(): that
      // reloads this page first, a round trip just to be redirected away from it.
      router.clearCache()
      await navigate({ href: safeNext(next) })
    } catch {
      fail({ text: 'Something went wrong. Please try again.', refused: true })
    } finally {
      setBusy(false)
    }
  }

  return (
    // post: if it is sent before the page is ready, the password must not end up in the address.
    <form className="vx-auth-form" method="post" onSubmit={onSubmit} onInput={() => setProblem(null)} noValidate>
      <Combo>
        {fields.map(({ label, type, ...rest }) => {
          const bad = problem?.field === rest.name
          const input = { ...rest, required: true, 'aria-invalid': bad || undefined, 'aria-describedby': bad ? noteId : undefined }
          return type === 'password'
            ? <PasswordField key={rest.name} label={label} {...input} />
            : <Field key={rest.name} label={label}><input type={type} {...input} /></Field>
        })}
        {children}
        {problem ? <p className="vx-bad" id={noteId} role="alert">{problem.text} {problem.refused ? help : null}</p> : null}
        <Button type="submit" tone="gold" disabled={busy}>{busy ? sending : button}</Button>
      </Combo>
    </form>
  )
}
