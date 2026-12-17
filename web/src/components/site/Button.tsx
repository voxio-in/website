// The site's one button. `to` makes it a link to a page, `href` a link to a place on this page
// or another website, and neither makes it a button.

import type { ComponentProps } from 'react'
import { clsx } from 'clsx'
import { createLink } from '@tanstack/react-router'

/** ink: on light. gold: on dark. soft: the second button in a group. line: a quiet one alone. */
export type Tone = 'ink' | 'gold' | 'soft' | 'line'
type Look = { tone?: Tone; small?: boolean }

const look = ({ tone = 'ink', small }: Look, className?: string) => clsx('vx-btn', `vx-btn--${tone}`, small && 'vx-btn--small', className)

export function Button({ tone, small, className, type = 'button', ...rest }: Look & ComponentProps<'button'>) {
  return <button type={type} className={look({ tone, small }, className)} {...rest} />
}

export function ButtonAnchor({ tone, small, className, ...rest }: Look & ComponentProps<'a'>) {
  return <a className={look({ tone, small }, className)} {...rest} />
}

const Routed = createLink(ButtonAnchor)
export const ButtonLink: typeof Routed = (props) => <Routed viewTransition {...props} />
