// Where the site's pictures come from. They live in public/assets. With VITE_ASSETS_URL set when the
// site is built, pages load them from that address instead (Cloudflare R2; npm run assets:upload puts
// them there). If that address does not answer, each file comes from the site after all. Fonts, icons and the sharing image always come from the site itself.

export const ASSETS_URL = String(import.meta.env.VITE_ASSETS_URL ?? '').replace(/\/+$/, '')

export const asset = (path: `/assets/${string}`) => `${ASSETS_URL}${path}`

/** The same file on the site itself, or null when that is where it came from already. */
const atHome = (url: string) => (ASSETS_URL && url.startsWith(ASSETS_URL) ? url.slice(ASSETS_URL.length) : null)

/** Runs in the page's head, before any picture is asked for (routes/__root). A picture or film that will not load is
 *  asked for once more, from the site. The first failure also moves every film's poster, which fails in silence. */
export const ASSET_GUARD = ASSETS_URL ? `(function(b){var d=0;document.addEventListener('error',function(e){var t=e.target;if(!t||!/^(IMG|VIDEO)$/.test(t.tagName))return;var s=t.getAttribute('src')||'';if(s.indexOf(b)&&(t.currentSrc||'').indexOf(b))return;e.stopImmediatePropagation();if(!d){d=1;document.querySelectorAll('video[poster]').forEach(function(v){v.poster=v.getAttribute('poster').replace(b,'')})}var go=t.tagName==='VIDEO'&&!t.paused;if(t.poster)t.poster=t.getAttribute('poster').replace(b,'');if(t.srcset)t.srcset=t.srcset.split(b).join('');t.setAttribute('src',s.replace(b,''));if(go)t.play().catch(function(){})},true)})(${JSON.stringify(ASSETS_URL)})` : ''

/** A file read by a script. */
export async function fetchAsset(url: string): Promise<Response> {
  const home = atHome(url)
  if (!home) return fetch(url)
  const r = await fetch(url).catch(() => null)
  return r?.ok ? r : fetch(home)
}

/** A picture drawn by a script, ready to draw. */
export async function loadImage(url: string): Promise<HTMLImageElement> {
  const i = new Image()
  i.src = url
  try {
    await i.decode()
  } catch (e) {
    const home = atHome(url)
    if (!home) throw e
    i.src = home
    await i.decode()
  }
  return i
}
