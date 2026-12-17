// Merged into /work. The old address is kept as a permanent redirect.

import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/calling/testimonials')({
  beforeLoad: () => {
    throw redirect({ to: '/work', hash: 'quotes', statusCode: 301 })
  },
})
