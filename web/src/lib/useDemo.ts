import { getRouteApi } from '@tanstack/react-router'

import type { SiteDemo } from '#/server/demos'

const root = getRouteApi('__root__')

/** Whether a live demo is switched on (see server/demos.ts). */
export function useDemo(demo: SiteDemo): boolean {
  const data = root.useLoaderData() as { demos?: SiteDemo[] } | undefined
  return data?.demos?.includes(demo) ?? false
}
