// Merged into /calling. The old address is kept as a permanent redirect.

import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/calling/about')({
  beforeLoad: () => {
    throw redirect({ to: '/calling', hash: 'questions', statusCode: 301 })
  },
})
