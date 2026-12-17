// A link between public pages. The page it leads to fades in instead of cutting (styles/site/base.css).
// Links into the dashboard use the router's own Link.

import { createLink } from '@tanstack/react-router'
import type { ComponentProps } from 'react'

const Anchor = (props: ComponentProps<'a'>) => <a {...props} />
const Base = createLink(Anchor)

const SiteLink: typeof Base = (props) => <Base viewTransition {...props} />
export default SiteLink
