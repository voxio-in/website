// For people who can't get in: a forgotten password, or no account yet. A person answers; there is no automatic
// reset. The reply to a forgotten password goes only to the email on the account, whatever is typed here, and the
// page never says whether an account exists.

import { useRef, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button } from '#/components/site/Button'
import Choices from '#/components/site/Choices'
import Combo from '#/components/site/Combo'
import Field from '#/components/site/Field'
import { privateHead } from '#/components/site/head'
import { Page } from '#/components/site/Page'
import Scene from '#/components/site/Scene'
import { Received, useSending } from '#/components/site/Sending'
import SiteLink from '#/components/site/SiteLink'
import { emailProblem, loginProblem } from '#/lib/reach'
import { NEEDS, type Need } from '#/lib/topics'

export const Route = createFileRoute('/access')({
  validateSearch: (s: Record<string, unknown>): { need?: Need } => (s.need === 'account' ? { need: 'account' } : {}),
  head: () => privateHead('Password or account | VoxioAgents'),
  component: Access,
})

function Access() {
  const [need, setNeed] = useState<Need>(Route.useSearch().need ?? 'password')
  const [values, setValues] = useState({ reach: '', name: '', org: '' })
  const [wrong, setWrong] = useState<string | null>(null)
  const reach = useRef<HTMLInputElement>(null)
  const forgot = need === 'password'

  const set = (key: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [key]: e.target.value }))
    if (key === 'reach') setWrong(null)
  }
  const { phase, send, change, failed } = useSending(() => ({ about: need, message: '', reach: values.reach, name: forgot ? '' : values.name, org: forgot ? '' : values.org }))

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const no = forgot ? loginProblem(values.reach) : emailProblem(values.reach)
    setWrong(no)
    if (no) reach.current?.focus()
    else void send()
  }

  if (phase === 'sent') {
    return (
      <Received
        onChange={change}
        lead={forgot ? 'If there is an account, a person replies to the email on it.' : 'A person reads it and replies by email.'}
        rows={[['You asked for', forgot ? 'A new password' : 'An account'], [forgot ? 'Your account' : 'The reply goes to', values.reach], ...(forgot ? [] : [['Your name', values.name], ['Your organisation', values.org]] as const)]}
      />
    )
  }

  const button = <Button tone="gold" type="submit" disabled={phase === 'sending'} data-voxio-ignore>{phase === 'sending' ? 'Sending' : 'Send'}</Button>
  return (
    <Page
      top={
        <Scene top form place="fern" title="Can’t get in?">
          <form className="vx-form" onSubmit={onSubmit} noValidate>
            <Combo>
              <Choices label="What do you need?" name="need" options={NEEDS} value={need} onChange={(n) => { setNeed(n); setWrong(null) }} />
              {forgot ? null : (
                <>
                  <Field label="Your name"><input name="name" autoComplete="name" maxLength={120} value={values.name} onChange={set('name')} /></Field>
                  <Field label="Your organisation"><input name="org" autoComplete="organization" maxLength={160} value={values.org} onChange={set('org')} /></Field>
                </>
              )}
              <div className="vx-combo-send">
                <Field label={forgot ? 'The email you log in with' : 'Your work email'} error={wrong ?? undefined}>
                  <input ref={reach} name="reach" type={forgot ? 'text' : 'email'} autoComplete={forgot ? 'username' : 'email'} autoCapitalize="none" spellCheck={false} maxLength={200} aria-invalid={wrong ? true : undefined} value={values.reach} onChange={set('reach')} />
                </Field>
                {button}
              </div>
            </Combo>
            {failed}
            <p className="vx-fine">{forgot ? 'We reply only to the email on the account, so nobody else can ask for your login.' : 'Accounts are by invitation. A person reads this and replies by email.'}</p>
            <p className="vx-fine"><SiteLink className="vx-link" to="/login">Back to log in</SiteLink></p>
          </form>
        </Scene>
      }
    />
  )
}
