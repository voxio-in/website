import { useState, type ComponentProps } from 'react'

import Icon from '#/components/dashboard/Icon'
import Field from '#/components/site/Field'

/** A password, with a button to see what was typed. */
export default function PasswordField({ label, ...input }: { label: string } & Omit<ComponentProps<'input'>, 'type'>) {
  const [shown, setShown] = useState(false)
  return (
    <Field label={label}>
      <span className="vx-password">
        {/* Named here too, or its name would include the button's. */}
        <input {...input} type={shown ? 'text' : 'password'} aria-label={label} autoCapitalize="none" spellCheck={false} />
        <button type="button" onClick={() => setShown(!shown)} aria-label={shown ? 'Hide password' : 'Show password'}>
          <Icon name={shown ? 'eyeOff' : 'eye'} size={22} />
        </button>
      </span>
    </Field>
  )
}
