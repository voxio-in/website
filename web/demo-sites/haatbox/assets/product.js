// Product page: colour swatches (named only by aria-label), sizes (some sold out), quantity stepper, a delivery check
// by PIN code (answered by the server after a moment), Add to cart (needs a size), Buy now (goes to login) and the
// size chart dialog.
const pdp = document.querySelector('.pdp')
const id = pdp.dataset.id
const name = document.querySelector('.info h1').textContent
const price = Number(document.querySelector('.price.big b').textContent.replace(/[^\d]/g, ''))
const err = document.getElementById('buy-error')
let size = null
let color = document.querySelector('.swatch.on')?.dataset.color ?? null

document.querySelectorAll('.swatch').forEach((s) =>
  s.addEventListener('click', () => {
    document.querySelectorAll('.swatch').forEach((x) => (x.classList.remove('on'), x.setAttribute('aria-pressed', 'false')))
    s.classList.add('on')
    s.setAttribute('aria-pressed', 'true')
    color = s.dataset.color
    document.getElementById('color-shown').textContent = color
  }),
)

document.querySelectorAll('.size').forEach((b) =>
  b.addEventListener('click', () => {
    document.querySelectorAll('.size').forEach((x) => x.classList.remove('on'))
    b.classList.add('on')
    size = b.dataset.size
    document.getElementById('size-shown').textContent = size
    err.textContent = ''
  }),
)

const qty = document.getElementById('qty')
const clampQty = () => (qty.value = String(Math.max(1, Math.min(5, Number(qty.value) || 1))))
document.getElementById('qty-minus').addEventListener('click', () => ((qty.value = String(Number(qty.value) - 1)), clampQty()))
document.getElementById('qty-plus').addEventListener('click', () => {
  if (Number(qty.value) >= 5) return toast('You can buy at most 5 of this item')
  qty.value = String(Number(qty.value) + 1)
})
qty.addEventListener('change', clampQty)

const needsSize = () => document.querySelector('.sizes') && !size
document.getElementById('add-to-cart').addEventListener('click', () => {
  if (needsSize()) return (err.textContent = 'Please select a size')
  cart.add({ id, name, price, qty: Number(qty.value), size, color })
  err.textContent = ''
  toast(`Added ${qty.value} × ${name}${size ? `, size ${size}` : ''}${color ? `, ${color}` : ''} to your cart`)
})
document.getElementById('buy-now').addEventListener('click', () => {
  if (needsSize()) return (err.textContent = 'Please select a size')
  location.href = '/account/login?next=checkout'
})

const pinOut = document.getElementById('pin-result')
document.getElementById('pin-check').addEventListener('click', async () => {
  pinOut.className = ''
  pinOut.textContent = 'Checking…'
  const r = await (await fetch('/api/delivery?pin=' + encodeURIComponent(document.getElementById('pin').value.trim()))).json()
  pinOut.className = r.ok ? 'ok' : 'bad'
  pinOut.textContent = r.text
})

const chart = document.getElementById('chart')
document.getElementById('size-chart')?.addEventListener('click', () => chart.showModal())
document.getElementById('chart-close').addEventListener('click', () => chart.close())

if (new URLSearchParams(location.search).get('choose') === 'size') err.textContent = 'Please select a size'
