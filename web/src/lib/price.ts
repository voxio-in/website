/** Prices are off the public site for now. Set this to true and they all come back: the pricing page and
 *  its links, the questions about cost, the lines on the product pages and /api/price. Put /pricing back
 *  in public/sitemap.xml too. */
export const PRICES_SHOWN: boolean = false

/** The practice avatar price, in rupees a minute. Used by the pricing page and /api/price. */
export const INR_PER_MINUTE = 9.5

/** Price anchors still to be set by the founder (rulebook 27, 28). null shows a placeholder in dev
    and nothing in production; never guess these. */
export const SETUP_RANGE: string | null = null     // e.g. 'Setup usually ₹X–₹Y, once'
export const PHONE_FROM: string | null = null      // e.g. 'From ₹X a minute'
export const WEBNAV_FROM: string | null = null     // e.g. 'From ₹X a month'
