import { useState } from 'react'
import { createFileRoute, redirect } from '@tanstack/react-router'

import AuthForm from '#/components/auth/AuthForm'
import AuthPage from '#/components/auth/AuthPage'
import PasswordRules from '#/components/auth/PasswordRules'
import { ButtonLink } from '#/components/site/Button'
import ButtonGroup from '#/components/site/ButtonGroup'
import { privateHead } from '#/components/site/head'
import SiteLink from '#/components/site/SiteLink'
import { passwordProblem } from '#/lib/password'
import { forgetViewer } from '#/lib/dashboard/viewer'
import { safeNext } from '#/lib/safe-next'
import { checkInvite, getMe, signUp } from '#/server/auth'

export const Route = createFileRoute('/signup')({
  validateSearch: (s: Record<string, unknown>): { next?: string; invite?: string } => ({
    ...(typeof s.next === 'string' ? { next: s.next } : {}),
    ...(s.invite != null ? { invite: String(s.invite) } : {}),
  }),
  beforeLoad: async ({ search }) => {
    forgetViewer()
    if (await getMe()) throw redirect({ href: safeNext(search.next) })
  },
  loaderDeps: ({ search }) => ({ invite: search.invite }),
  loader: async ({ deps }) => ({ invited: deps.invite ? await checkInvite({ data: { invite: deps.invite } }) : false }),
  head: () => privateHead('Create your account | VoxioAgents'),
  component: SignupPage,
})

function SignupPage() {
  return Route.useLoaderData().invited ? <Signup /> : <ByInvitation />
}

function ByInvitation() {
  const { next, invite } = Route.useSearch()
  return (
    <AuthPage
      place="hill"
      title="Accounts are by invitation"
      lead={invite ? 'This invite link no longer works. Ask us for a new one.' : 'Tell us what you need and we will set up your account with you.'}
    >
      <ButtonGroup label="Get in">
        <ButtonLink tone="gold" to="/access" search={{ need: 'account' }}>Ask for access</ButtonLink>
        <ButtonLink tone="soft" to="/login" search={{ next }}>Log in</ButtonLink>
      </ButtonGroup>
    </AuthPage>
  )
}

function Signup() {
  const { next, invite = '' } = Route.useSearch()
  const [password, setPassword] = useState('')
  return (
    <AuthPage
      place="hill"
      title="Create your account"
      lead="You are invited. Three things and you are in."
      foot={<span>Already have an account? <SiteLink className="vx-link" to="/login" search={{ next }}>Log in</SiteLink></span>}
    >
      <AuthForm
        fields={[
          { name: 'name', label: 'Your name', autoComplete: 'name', autoFocus: true },
          { name: 'email', label: 'Work email', type: 'email', autoComplete: 'email' },
          { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password', onChange: (e) => setPassword(e.target.value) },
        ]}
        check={(v) => {
          if (!v.name.trim()) return { text: 'Enter your name.', field: 'name' }
          if (!v.email.trim()) return { text: 'Enter your work email.', field: 'email' }
          const weak = passwordProblem(v.password)
          return weak ? { text: weak, field: 'password' } : null
        }}
        send={(v) => signUp({ data: { ...v, invite } })}
        next={next}
        button="Create account"
        sending="Creating account"
      >
        <PasswordRules password={password} />
      </AuthForm>
    </AuthPage>
  )
}
