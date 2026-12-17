// The avatar price in the visitor's own currency, next to the rupee price.
//
// The rupee figure is the price; the local one is a guide, labelled "about" on the
// page. Country comes from geoip-lite's bundled database, so a visitor's IP is never
// sent to an outside service. Rates come from the ECB table via frankfurter.dev,
// fetched at most once a day and carrying no visitor data. Anything missing (an
// unknown country, a private IP in dev, the rate service down) returns rupees only,
// so a failed conversion can never show a wrong price.

import geoip from 'geoip-lite'

import { INR_PER_MINUTE } from '#/lib/price'

const CURRENCY: Record<string, string> = {
  SG: 'SGD', JP: 'JPY', US: 'USD', GB: 'GBP', AU: 'AUD', NZ: 'NZD', CA: 'CAD',
  AE: 'AED', MY: 'MYR', HK: 'HKD', CH: 'CHF', TH: 'THB', ID: 'IDR', PH: 'PHP',
  KR: 'KRW', CN: 'CNY',
  DE: 'EUR', FR: 'EUR', NL: 'EUR', IT: 'EUR', ES: 'EUR', IE: 'EUR', AT: 'EUR',
  BE: 'EUR', FI: 'EUR', PT: 'EUR', GR: 'EUR', LU: 'EUR',
}

const DAY = 24 * 60 * 60 * 1000
let cache: { at: number; rates: Record<string, number> } | null = null

async function inrRates(): Promise<Record<string, number> | null> {
  if (cache && Date.now() - cache.at < DAY) return cache.rates
  try {
    const res = await fetch('https://api.frankfurter.dev/v1/latest?from=INR', {
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return cache?.rates ?? null
    const body = (await res.json()) as { rates?: Record<string, number> }
    if (!body.rates) return cache?.rates ?? null
    cache = { at: Date.now(), rates: body.rates }
    return body.rates
  } catch {
    // A stale table is better than none; rates move little in a day.
    return cache?.rates ?? null
  }
}

export function clientIp(req: Request): string | null {
  const fwd = req.headers.get('x-forwarded-for')
  if (fwd) return fwd.split(',')[0]!.trim()
  return req.headers.get('x-real-ip')
}

export type LocalPrice = {
  inrPerMinute: number
  currency: string | null
  perMinute: number | null
}

export async function localPrice(ip: string | null): Promise<LocalPrice> {
  const base: LocalPrice = { inrPerMinute: INR_PER_MINUTE, currency: null, perMinute: null }
  if (!ip) return base
  const country = geoip.lookup(ip)?.country
  const currency = country ? CURRENCY[country] : undefined
  if (!currency) return base
  const rate = (await inrRates())?.[currency]
  if (!rate) return base
  return { ...base, currency, perMinute: INR_PER_MINUTE * rate }
}
