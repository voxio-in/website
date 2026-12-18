// Where the site's pictures come from. They live in public/assets. With VITE_ASSETS_URL set when the
// site is built, pages load them from that address instead (Cloudflare R2; npm run assets:upload puts
// them there). Fonts, icons and the sharing image always come from the site itself.

export const ASSETS_URL = String(import.meta.env.VITE_ASSETS_URL ?? '').replace(/\/+$/, '')

export const asset = (path: `/assets/${string}`) => `${ASSETS_URL}${path}`
