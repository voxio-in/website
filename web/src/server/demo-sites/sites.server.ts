// The sample sites in demo-sites/ (Haatbox, TripNest, JNU Jaipur), served under a demo link: /d/<code>/...
//
// Each site was written to run at the root of its own host, so its absolute paths ("/cart", "/assets/x.js",
// fetch('/api/...')) are rewritten to start with the link's prefix as they are served. Every HTML page also
// gets a "demo" note and the voice button (the CDN build of voxioagent), pointed at this server's voice relay.

import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { pathToFileURL } from 'node:url'

import { db, withDb } from '#/server/db'
import { SERVERS } from '#/server/voice/servers'

/** Every demo link runs the web-nav lab flow (as visit.mts does); resellers use it too, for now. */
const LAB_FLOW_ID = 'cmw6nmkat0000vhcov9bi8cuj'
export const labFlowKey = async () => (await withDb(() => db.flow.findUnique({ where: { id: LAB_FLOW_ID }, select: { apiKey: true } })))?.apiKey ?? null

export const DEMO_SITES = [
  { id: 'haatbox', name: 'Haatbox', what: 'A shopping site: search, filters, sizes, cart and coupons', label: 'Ask Haatbox' },
  { id: 'tripnest', name: 'TripNest', what: 'A travel site: flights, hotels, trains, slow city search', label: 'Ask TripNest' },
  { id: 'jnu-jaipur', name: 'JNU Jaipur', what: 'A university site: programmes, fees, admissions', label: 'Ask about admissions' },
] as const
export type DemoSiteId = (typeof DEMO_SITES)[number]['id']
export const isDemoSite = (s: string): s is DemoSiteId => DEMO_SITES.some((d) => d.id === s)

const ROOT = join(process.cwd(), 'demo-sites')

/** The voice server's origin (VX_VOICEBOT), as the dashboard's Test tab uses it. */
export function voiceOrigin(): string {
  const h = SERVERS.voicebot
  return !h ? '' : /^(localhost|127\.|\d+\.\d+\.\d+\.\d+)/.test(h) ? `http://${h}` : `https://${h}`
}
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.txt': 'text/plain', '.xml': 'application/xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
}

/* ------------------------------------------------------------------ links */

export type DemoLinkRow = {
  code: string; site: string; flowKey: string; look: unknown; createdById: string
  expiresAt: Date; revokedAt: Date | null; createdAt: Date
}
/** The DemoLink table (prisma/schema.prisma). Typed here until the Prisma client is regenerated. */
export const demoLinks = () => (db as unknown as { demoLink: {
  findUnique(a: { where: { code: string } }): Promise<DemoLinkRow | null>
  findMany(a: { where?: object; orderBy?: object; take?: number }): Promise<DemoLinkRow[]>
  create(a: { data: Omit<DemoLinkRow, 'createdAt' | 'revokedAt'> }): Promise<DemoLinkRow>
  update(a: { where: { code: string }; data: Partial<DemoLinkRow> }): Promise<DemoLinkRow>
} }).demoLink

/** The link, if it is still live. */
export async function liveLink(code: string): Promise<DemoLinkRow | null> {
  if (!/^[a-z0-9]{4,16}$/i.test(code)) return null
  const row = await withDb(() => demoLinks().findUnique({ where: { code } })).catch(() => null)
  if (!row || row.revokedAt || row.expiresAt.getTime() <= Date.now()) return null
  return row
}

/* ------------------------------------------------------------------ serving */

let general: Promise<unknown> | null = null
/** The general web-nav graph and prompt for any site (the same one "Open a real website" uses). */
function webnavCustoms(): Promise<unknown> {
  general ??= readFile(join(process.cwd(), 'scripts', 'webnav-lab', 'webnav-customs.json'), 'utf8').then((t) => JSON.parse(t)).catch(() => { general = null; return undefined })
  return general
}

let sdk: Promise<Buffer> | null = null
/** The script-tag build of the SDK this site is installed with (voxioagent/dist/voxio.js), so demos match the dashboard. */
export function sdkScript(): Promise<Buffer> {
  sdk ??= readFile(join(process.cwd(), 'node_modules', 'voxioagent', 'dist', 'voxio.js')).catch((e) => { sdk = null; throw e })
  return sdk
}

type Out = { status: number; headers: Record<string, string>; body: Buffer }

/** Runs a site's Node-style handler (its server.mjs) and collects what it writes. */
async function runNode(file: string, url: string, method: string, base: string): Promise<Out> {
  const mod = (await import(/* @vite-ignore */ pathToFileURL(file).href)) as { handle: (req: unknown, res: unknown) => unknown }
  return new Promise((resolve) => {
    const out: Out = { status: 200, headers: {}, body: Buffer.alloc(0) }
    const res = {
      writeHead(status: number, headers?: Record<string, string>) { out.status = status; Object.assign(out.headers, headers ?? {}); return res },
      setHeader(k: string, v: string) { out.headers[k.toLowerCase()] = v },
      end(body?: string | Buffer) { out.body = body == null ? Buffer.alloc(0) : Buffer.isBuffer(body) ? body : Buffer.from(body); resolve(out); return res },
    }
    void Promise.resolve(mod.handle({ url, method, headers: { 'x-demo-base': base } }, res)).catch(() =>
      resolve({ status: 500, headers: { 'content-type': 'text/plain' }, body: Buffer.from('Error') }))
  })
}

/** JNU Jaipur: plain files. "/" is index.html, "/about" is about.html. */
async function runStatic(dir: string, path: string): Promise<Out> {
  let p = normalize(decodeURIComponent(path)).replace(/^([/\\])+/, '')
  if (p.includes('..')) return { status: 400, headers: {}, body: Buffer.alloc(0) }
  if (!p) p = 'index.html'
  let file = join(dir, p)
  try { if ((await stat(file)).isDirectory()) file = join(file, 'index.html') } catch { file = join(dir, `${p}.html`) }
  if (!extname(file) || /\.(py|md|mjs)$/.test(file)) return { status: 404, headers: { 'content-type': 'text/plain' }, body: Buffer.from('Not found') }
  try {
    return { status: 200, headers: { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }, body: await readFile(file) }
  } catch {
    return { status: 404, headers: { 'content-type': TYPES['.html']! }, body: Buffer.from('<!doctype html><h1>Page not found</h1><p><a href="/">Home</a></p>') }
  }
}

/** Absolute paths in the site's own text start with the link's prefix; its localhost base becomes the link. */
function rewrite(text: string, type: string, prefix: string, base: string): string {
  let t = text.replace(/https?:\/\/localhost:\d+/g, base)
  // A quote (or CSS url( ) then "/" and not "//": a path on the site's own host
  const open = type.includes('css') ? `["'\`(]` : `["'\`]`
  t = t.replace(new RegExp(`(${open})\\/(?![\\/*\\s])`, 'g'), (_m, q: string) => `${q}${prefix}/`)
  return t
}


/** The demo note and the voice button, added to every page. */
function inject(html: string, site: (typeof DEMO_SITES)[number], link: DemoLinkRow, origin: string, prefix: string, customs: unknown): string {
  // The SDK only takes a voxio.in voice origin, so it gets the real one; its fetch sends those requests to this
  // link's relay (/__voice), which adds the account key. Media still goes browser <-> voice server.
  const voice = voiceOrigin()
  const relay = `${prefix}/__voice`
  const config = {
    flowKey: link.flowKey,
    baseUrl: voice,
    label: site.label,
    customs,
    webActions: { ...(link.look as object | null ?? {}), siteMap: `${origin}/api/site-map` },
  }
  const note = `<div data-voxio-ignore style="position:fixed;left:12px;top:12px;z-index:2147483000;font:600 12px/1.2 system-ui,sans-serif;padding:6px 10px;border-radius:999px;background:rgba(10,20,30,.78);color:#5ee6c8;pointer-events:none">Voxio demo · not a real site</div>`
  const tags = `${note}
<script src="${prefix}/__voxio.js"></script>
<script>(function(){var c=${JSON.stringify(config).replace(/</g, '\\u003c')},v=${JSON.stringify(voice)},r=${JSON.stringify(relay)};c.env={fetch:function(u,i){u=String(u&&u.url||u);if(u.indexOf(v)===0)u=r+u.slice(v.length);return fetch(u,i)}};function go(){if(window.Voxio)window.Voxio.mountVoiceButton(c)}document.readyState==='loading'?document.addEventListener('DOMContentLoaded',go):go()})()</script>`
  const head = '<meta name="robots" content="noindex, nofollow">'
  let out = html.includes('</head>') ? html.replace('</head>', `${head}</head>`) : head + html
  out = out.includes('</body>') ? out.replace(/<\/body>(?![\s\S]*<\/body>)/, `${tags}</body>`) : out + tags
  return out
}

/** One request to a demo site under its link. `path` is what follows /d/<code>. */
export async function serveDemoSite(link: DemoLinkRow, path: string, search: string, method: string, origin: string): Promise<Response> {
  const site = DEMO_SITES.find((s) => s.id === link.site)
  if (!site) return new Response('Unknown site', { status: 404 })
  const prefix = `/d/${link.code}`
  const base = `${origin}${prefix}`
  const out = site.id === 'jnu-jaipur'
    ? await runStatic(join(ROOT, 'jnu-jaipur'), path)
    : await runNode(join(ROOT, site.id, 'server.mjs'), `${path || '/'}${search}`, method, base)
  const type = out.headers['content-type'] ?? out.headers['Content-Type'] ?? 'application/octet-stream'
  const headers = new Headers({ 'content-type': type, 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' })
  if (/text|javascript|json|xml|svg/.test(type)) {
    let text = rewrite(out.body.toString('utf8'), type, prefix, base)
    if (type.includes('html')) text = inject(text, site, link, origin, prefix, await webnavCustoms())
    return new Response(text, { status: out.status, headers })
  }
  return new Response(new Uint8Array(out.body), { status: out.status, headers })
}
