// Haatbox: a made-up shopping site for testing the voice agent (no real brand, nothing can be bought).
// Pages are rendered on the server from data.mjs; the cart lives in the browser. No dependencies.
//   node server.mjs   -> http://localhost:4500
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { CATEGORIES, COUPONS, PRODUCTS, delivery, off } from './data.mjs'

const ASSETS = fileURLToPath(new URL('./assets/', import.meta.url))
const PORT = Number(process.env.PORT || 4500)
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const inr = (n) => '₹' + n.toLocaleString('en-IN')
const stars = (r) => `${r.toFixed(1)} ★`

function page(title, body, { scripts = [] } = {}) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | Haatbox</title><link rel="stylesheet" href="/assets/shop.css"></head>
<body>
<div class="note">Haatbox is a made-up test shop. Nothing here can be bought.</div>
<header class="top"><div class="wrap">
  <a class="logo" href="/">haat<span>box</span></a>
  <div class="cats" id="cats"><button type="button" class="cats-btn" aria-haspopup="true">Categories ▾</button>
    <div class="mega">${['Fashion', 'Electronics', 'Home'].map((g) => `<div><b>${g}</b>${CATEGORIES.filter((c) => c.group === g).map((c) => `<a href="/c/${c.id}">${esc(c.name)}</a>`).join('')}</div>`).join('')}</div>
  </div>
  <form class="search" action="/search" method="get" role="search" autocomplete="off">
    <input id="q" name="q" type="search" placeholder="Search for products, brands and more" aria-label="Search products">
    <button type="submit" aria-label="Search">Search</button>
  </form>
  <a href="/offers">Offers</a>
  <a href="/account/login">Login</a>
  <a href="/cart" class="cartlink">Cart <span id="cart-count" aria-label="items in cart">0</span></a>
</div></header>
<main class="wrap">${body}</main>
<footer><div class="wrap cols">
  <div><h4>Haatbox</h4><a href="/about">About us</a><a href="/sell">Sell on Haatbox</a></div>
  <div><h4>Help</h4><a href="/help/shipping">Shipping</a><a href="/help/returns">Returns &amp; refunds</a><a href="/help/faq">FAQs</a><a href="/help/contact">Contact us</a></div>
  <div><h4>Shop</h4>${CATEGORIES.map((c) => `<a href="/c/${c.id}">${esc(c.name)}</a>`).join('')}</div>
  <div><h4>More</h4><a href="https://example.org/haatbox-careers" target="_blank" rel="noopener">Careers (opens a new tab)</a><a href="/terms">Terms</a><a href="/privacy">Privacy</a></div>
</div></footer>
<div id="toast" role="status" aria-live="polite"></div>
<script src="/assets/common.js"></script>${scripts.map((s) => `<script src="/assets/${s}"></script>`).join('')}
</body></html>`
}

const card = (p) => `
<div class="card">
  <a class="pic" href="/p/${p.id}" aria-label="${esc(p.name)}"><span aria-hidden="true">${esc(p.brand)}</span></a>
  <button type="button" class="wish" aria-label="Add ${esc(p.name)} to wishlist" data-id="${p.id}"><span aria-hidden="true">♡</span></button>
  <div class="brand">${esc(p.brand)}</div>
  <a class="name" href="/p/${p.id}">${esc(p.name)}</a>
  <div class="price"><b>${inr(p.price)}</b><s>${inr(p.mrp)}</s><em>${off(p)}% off</em></div>
  <div class="rating">${stars(p.rating)} (${p.reviews.toLocaleString('en-IN')})</div>
  <button type="button" class="add" data-id="${p.id}">Add to cart</button>
</div>`

function home() {
  const deals = PRODUCTS.filter((p) => off(p) >= 55).slice(0, 6)
  return page('Online shopping for fashion, electronics and home', `
<div class="banner"><div><h1>Big Saving Days</h1><p>Up to 70% off on fashion, headphones and smartwatches. Ends 30 November 2026.</p>
<a class="btn" href="/offers">See all offers</a></div></div>
<section><h2>Shop by category</h2><div class="tiles">${CATEGORIES.map((c) => `<a class="tile" href="/c/${c.id}">${esc(c.name)}</a>`).join('')}</div></section>
<section><h2>Deals of the day</h2><div class="grid">${deals.map(card).join('')}</div></section>
<section><h2>Why shop with Haatbox</h2><div class="why">
<div><b>Free delivery</b><p>On orders above ₹499. Below that, delivery costs ₹40.</p></div>
<div><b>Easy returns</b><p>Return most items within 10 days of delivery for a full refund.</p></div>
<div><b>Cash on delivery</b><p>Pay when your order arrives, on orders up to ₹10,000.</p></div>
</div></section>`, { scripts: ['list.js'] })
}

function listing(title, items, q, url) {
  const brands = [...new Set(items.map((p) => p.brand))]
  const sel = url.searchParams.getAll('brand')
  const max = Number(url.searchParams.get('max') || 0)
  const sort = url.searchParams.get('sort') || 'popular'
  let shown = items.filter((p) => (!sel.length || sel.includes(p.brand)) && (!max || p.price <= max))
  shown = [...shown].sort((a, b) => (sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : sort === 'rating' ? b.rating - a.rating : b.reviews - a.reviews))
  const SORTS = { popular: 'Popularity', low: 'Price: low to high', high: 'Price: high to low', rating: 'Customer rating' }
  return page(title, `
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> › <span>${esc(title)}</span></nav>
<div class="layout">
  <aside class="filters" aria-label="Filters"><h3>Filters</h3>
    <form id="filter-form" method="get">
      ${q ? `<input type="hidden" name="q" value="${esc(q)}">` : ''}
      <fieldset><legend>Brand</legend>${brands.map((b) => `<label><input type="checkbox" name="brand" value="${esc(b)}" ${sel.includes(b) ? 'checked' : ''}> ${esc(b)}</label>`).join('')}</fieldset>
      <fieldset><legend>Price</legend>
        <label><input type="radio" name="max" value="" ${!max ? 'checked' : ''}> Any price</label>
        <label><input type="radio" name="max" value="999" ${max === 999 ? 'checked' : ''}> Under ₹999</label>
        <label><input type="radio" name="max" value="1999" ${max === 1999 ? 'checked' : ''}> Under ₹1,999</label>
        <label><input type="radio" name="max" value="4999" ${max === 4999 ? 'checked' : ''}> Under ₹4,999</label>
      </fieldset>
      <input type="hidden" name="sort" value="${esc(sort)}">
    </form>
  </aside>
  <div>
    <div class="bar"><h1>${esc(title)}</h1><span>${shown.length} of ${items.length} products</span>
      <label class="sort">Sort by <select id="sort">${Object.entries(SORTS).map(([k, v]) => `<option value="${k}" ${k === sort ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>
    ${shown.length ? `<div class="grid">${shown.map(card).join('')}</div>` : `<p class="empty" role="status">No products match these filters. <a href="?${q ? 'q=' + encodeURIComponent(q) : ''}">Clear filters</a></p>`}
  </div>
</div>`, { scripts: ['list.js'] })
}

function product(p) {
  const cat = CATEGORIES.find((c) => c.id === p.cat)
  const similar = PRODUCTS.filter((x) => x.cat === p.cat && x.id !== p.id).slice(0, 4)
  return page(p.name, `
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/c/${cat.id}">${esc(cat.name)}</a> › <span>${esc(p.name)}</span></nav>
<div class="pdp" data-id="${p.id}">
  <div class="gallery"><span>${esc(p.brand)}</span></div>
  <div class="info">
    <div class="brand">${esc(p.brand)}</div>
    <h1>${esc(p.name)}</h1>
    <div class="rating">${stars(p.rating)} · ${p.reviews.toLocaleString('en-IN')} ratings</div>
    <div class="price big"><b>${inr(p.price)}</b><s>MRP ${inr(p.mrp)}</s><em>${off(p)}% off</em></div>
    <p class="tax">Inclusive of all taxes</p>
    ${p.colors ? `<div class="opt"><div class="optname">Colour: <span id="color-shown">${esc(p.colors[0])}</span></div>
      <div class="swatches">${p.colors.map((c, i) => `<button type="button" class="swatch ${i ? '' : 'on'}" aria-label="Colour ${esc(c)}" aria-pressed="${i ? 'false' : 'true'}" data-color="${esc(c)}" title="${esc(c)}"></button>`).join('')}</div></div>` : ''}
    ${p.sizes ? `<div class="opt"><div class="optname">Size: <span id="size-shown">Select a size</span> <button type="button" id="size-chart" class="linkish">Size chart</button></div>
      <div class="sizes">${p.sizes.map((s) => `<button type="button" class="size" data-size="${s}" ${p.soldOut?.includes(s) ? 'disabled aria-disabled="true" title="Sold out"' : ''}>${s}</button>`).join('')}</div></div>` : ''}
    <div class="opt"><label class="optname" for="qty">Quantity</label>
      <div class="stepper"><button type="button" id="qty-minus" aria-label="Decrease quantity">−</button><input id="qty" type="number" value="1" min="1" max="5" aria-label="Quantity"><button type="button" id="qty-plus" aria-label="Increase quantity">+</button></div></div>
    <div class="buy"><button type="button" id="add-to-cart" class="add big">Add to cart</button><button type="button" id="buy-now" class="buynow">Buy now</button></div>
    <p class="err" id="buy-error" role="alert"></p>
    <div class="pin"><label for="pin">Check delivery</label><div><input id="pin" type="text" inputmode="numeric" maxlength="6" placeholder="Enter PIN code"><button type="button" id="pin-check">Check</button></div><p id="pin-result" role="status"></p></div>
    ${p.specs ? `<h2>Specifications</h2><table class="specs">${Object.entries(p.specs).map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table>` : ''}
    <h2>Returns</h2><p>Return or exchange within 10 days of delivery. ${p.cat === 'headphones' ? 'Headphones and earbuds can only be replaced, not returned, once opened.' : ''}</p>
    <details><summary>Ratings &amp; reviews</summary><p>"Comfortable and worth the price." 5 ★</p><p>"Size runs a little small, order one size up." 4 ★</p><p>"Colour slightly different from the photo." 3 ★</p></details>
  </div>
</div>
<section><h2>Similar products</h2><div class="grid">${similar.map(card).join('')}</div></section>
<dialog id="chart" aria-label="Size chart"><h2>Size chart</h2><table class="specs"><tr><th>Size</th><th>Foot length (cm)</th></tr><tr><td>6</td><td>24.5</td></tr><tr><td>7</td><td>25.4</td></tr><tr><td>8</td><td>26.2</td></tr><tr><td>9</td><td>27.1</td></tr><tr><td>10</td><td>27.9</td></tr><tr><td>11</td><td>28.8</td></tr></table><button type="button" id="chart-close">Close</button></dialog>`, { scripts: ['product.js'] })
}

const DOCS = {
  '/offers': ['Offers and coupons', `<h1>Offers and coupon codes</h1><table class="specs"><tr><th>Coupon code</th><th>What you get</th><th>Minimum order</th></tr>${Object.entries(COUPONS).map(([k, c]) => `<tr><td>${k}</td><td>${esc(c.note)}</td><td>${inr(c.min)}</td></tr>`).join('')}</table><p>One code per order. Apply it in your cart.</p>`],
  '/help/shipping': ['Shipping', `<h1>Shipping</h1><p>Delivery is free on orders above ₹499; below that it costs ₹40.</p><p>Metro cities: 2 days. Other places: 4 days. Check your PIN code on any product page.</p>`],
  '/help/returns': ['Returns & refunds', `<h1>Returns &amp; refunds</h1><table class="specs"><tr><th>Category</th><th>Return window</th><th>How</th></tr><tr><td>Fashion and shoes</td><td>10 days</td><td>Free pickup</td></tr><tr><td>Headphones and smartwatches</td><td>7 days</td><td>Replacement only once opened</td></tr><tr><td>Kitchen</td><td>10 days</td><td>Free pickup</td></tr></table><p>Refunds reach your bank or UPI in 5 to 7 working days after pickup.</p>`],
  '/help/faq': ['FAQs', `<h1>FAQs</h1><details><summary>How do I track my order?</summary><p>Go to My Orders after logging in.</p></details><details><summary>Can I change my delivery address?</summary><p>Yes, until the order is shipped.</p></details><details><summary>Is cash on delivery available?</summary><p>Yes, on orders up to ₹10,000.</p></details>`],
  '/help/contact': ['Contact us', `<h1>Contact us</h1><p>Call 1800-111-2222 (toll free, 9 am to 9 pm) or write to help@haatbox.example.</p>`],
  '/about': ['About us', `<h1>About Haatbox</h1><p>Haatbox is a made-up shop, built only to test a voice assistant on a shopping site. Its brands, products, prices and numbers are invented.</p>`],
  '/sell': ['Sell on Haatbox', `<h1>Sell on Haatbox</h1><p>Not open: this is a test site.</p>`],
  '/terms': ['Terms', `<h1>Terms</h1><p>This test site sells nothing.</p>`],
  '/privacy': ['Privacy', `<h1>Privacy</h1><p>This test site stores your cart in your own browser only.</p>`],
  '/account/login': ['Login', `<h1>Login</h1><p>Logins are not part of this test site. In a real shop the visitor would sign in here themselves.</p>`],
  '/cart': ['Cart', `<h1>Your cart</h1><div id="cart"></div>`],
}

const routes = (url) => {
  const path = url.pathname.replace(/\/$/, '') || '/'
  if (path === '/') return home()
  if (path.startsWith('/c/')) {
    const c = CATEGORIES.find((x) => x.id === path.slice(3))
    return c && listing(c.name, PRODUCTS.filter((p) => p.cat === c.id), '', url)
  }
  if (path === '/search') {
    const q = (url.searchParams.get('q') || '').trim()
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    const hits = PRODUCTS.filter((p) => words.every((w) => `${p.name} ${p.brand} ${CATEGORIES.find((c) => c.id === p.cat).name}`.toLowerCase().includes(w.replace(/s$/, ''))))
    return listing(q ? `Results for "${q}"` : 'All products', q ? hits : PRODUCTS, q, url)
  }
  if (path.startsWith('/p/')) {
    const p = PRODUCTS.find((x) => x.id === path.slice(3))
    return p && product(p)
  }
  if (DOCS[path]) return page(DOCS[path][0], DOCS[path][1], { scripts: path === '/cart' ? ['cart.js'] : [] })
  return null
}

/** One request. Exported so the Voxio site can serve this shop from a demo link (src/server/demo-sites). */
export async function handle(req, res) {
  const BASE = req.headers?.['x-demo-base'] || `http://localhost:${PORT}`
  const url = new URL(req.url, 'http://x')
  const json = (o, ms = 0) => setTimeout(() => (res.writeHead(200, { 'content-type': 'application/json' }), res.end(JSON.stringify(o))), ms)
  if (url.pathname === '/api/suggest') {
    const q = (url.searchParams.get('q') || '').toLowerCase()
    const out = q.length < 2 ? [] : [
      ...CATEGORIES.filter((c) => c.name.toLowerCase().includes(q)).map((c) => ({ text: c.name, href: `/c/${c.id}` })),
      ...PRODUCTS.filter((p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().startsWith(q)).map((p) => ({ text: p.name, href: `/p/${p.id}` })),
    ].slice(0, 7)
    return json(out, 600 + Math.random() * 900)
  }
  if (url.pathname === '/api/delivery') return json(delivery(url.searchParams.get('pin') || ''), 700)
  if (url.pathname === '/api/products') return json({ PRODUCTS, COUPONS })
  if (url.pathname === '/robots.txt') return res.writeHead(200, { 'content-type': 'text/plain' }).end(`User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`)
  if (url.pathname === '/sitemap.xml') {
    const urls = ['/', ...CATEGORIES.map((c) => `/c/${c.id}`), ...PRODUCTS.map((p) => `/p/${p.id}`), ...Object.keys(DOCS).filter((d) => d !== '/cart')]
    res.writeHead(200, { 'content-type': 'application/xml' })
    return res.end(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${BASE}${u}</loc></url>`).join('\n')}\n</urlset>\n`)
  }
  if (url.pathname.startsWith('/assets/')) {
    try {
      const body = await readFile(join(ASSETS, url.pathname.slice(8).replace(/\.\./g, '')))
      res.writeHead(200, { 'content-type': { '.css': 'text/css', '.js': 'text/javascript' }[extname(url.pathname)] || 'application/octet-stream' })
      return res.end(body)
    } catch {
      return res.writeHead(404).end()
    }
  }
  const html = routes(url)
  res.writeHead(html ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' })
  res.end(html ?? page('Page not found', `<h1>Page not found</h1><p>That page doesn't exist on Haatbox. <a href="/">Go to the home page</a>.</p>`))
}

// Run on its own: node server.mjs
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) createServer(handle).listen(PORT, () => console.log(`Haatbox test shop: http://localhost:${PORT}`))
