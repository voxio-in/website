import Icon from '#/components/dashboard/Icon'
import { PASSWORD_RULES } from '#/lib/password'

/** What the password needs, each one ticked as soon as it is met. */
export default function PasswordRules({ password }: { password: string }) {
  return (
    <ul className="vx-combo-row" aria-label="Your password needs">
      {PASSWORD_RULES.map((r) => {
        const ok = r.ok(password)
        return (
          <li key={r.text} data-ok={ok || undefined}>
            <span role="img" aria-label={ok ? 'Done:' : 'Needed:'}>{ok ? <Icon name="check" size={15} /> : null}</span>
            {r.text}
          </li>
        )
      })}
    </ul>
  )
}
