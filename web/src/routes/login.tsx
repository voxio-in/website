import { createFileRoute, redirect } from '@tanstack/react-router'

import AuthForm from '#/components/auth/AuthForm'
import AuthPage from '#/components/auth/AuthPage'
import { privateHead } from '#/components/site/head'
import SiteLink from '#/components/site/SiteLink'
import { forgetViewer } from '#/lib/dashboard/viewer'
import { safeNext } from '#/lib/safe-next'
import { getMe, logIn } from '#/server/auth'

export const Route = createFileRoute('/login')({
  validateSearch: (s: Record<string, unknown>): { next?: string } => (typeof s.next === 'string' ? { next: s.next } : {}),
  beforeLoad: async ({ search }) => {
    forgetViewer()
    if (await getMe()) throw redirect({ href: safeNext(search.next) })
  },
  head: () => privateHead('Log in | Voxio'),
  component: Login,
})

function Login() {
  const { next } = Route.useSearch()
  return (
    <AuthPage
      place="monstera"
      title="Welcome back"
      lead="Log in to your agents."
      foot={<>
        {/* No reset flow yet: send people to the contact form until one exists. */}
        <SiteLink className="vx-link" to="/contact">Forgot password?</SiteLink>
        <span>New here? <SiteLink className="vx-link" to="/contact">Ask for access</SiteLink></span>
      </>}
    >
      <AuthForm
        fields={[
          // Accounts from the old backend still log in by username; the server accepts either.
          { name: 'email', label: 'Email', type: 'text', autoComplete: 'username', autoCapitalize: 'none', spellCheck: false, autoFocus: true },
          { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
        ]}
        check={(v) => !v.email.trim() ? { text: 'Enter your email.', field: 'email' } : !v.password ? { text: 'Enter your password.', field: 'password' } : null}
        send={(v) => logIn({ data: { login: v.email, password: v.password } })}
        next={next}
        button="Log in"
        sending="Logging in"
        help={<SiteLink to="/contact">Reset it with us</SiteLink>}
      />
    </AuthPage>
  )
}
