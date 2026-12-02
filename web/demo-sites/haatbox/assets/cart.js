// The cart page: lines with quantity and remove, a coupon box (wrong codes and short orders get an error), the
// price summary, and Checkout (goes to login).
const COUPONS = { HAAT10: { pct: 10, min: 999 }, FIRST200: { flat: 200, min: 1499 } }
let coupon = null
const inr = (n) => '₹' + n.toLocaleString('en-IN')
const box = document.getElementById('cart')

function render() {
  const items = cart.read()
  if (!items.length) {
    box.innerHTML = '<p class="empty" role="status">Your cart is empty. <a href="/">Continue shopping</a></p>'
    return
  }
  const subtotal = items.reduce((a, i) => a + i.price * i.qty, 0)
  if (coupon && subtotal < COUPONS[coupon].min) coupon = null
  const discount = coupon ? (COUPONS[coupon].pct ? Math.round((subtotal * COUPONS[coupon].pct) / 100) : COUPONS[coupon].flat) : 0
  const shipping = subtotal - discount > 499 ? 0 : 40
  box.innerHTML = items.map((i, n) => `
    <div class="line">
      <div><b>${i.name}</b><div class="meta">${[i.size && 'Size ' + i.size, i.color].filter(Boolean).join(' · ') || '&nbsp;'}</div></div>
      <label>Qty <select data-n="${n}" class="qty" aria-label="Quantity of ${i.name}">${[1, 2, 3, 4, 5].map((q) => `<option ${q === i.qty ? 'selected' : ''}>${q}</option>`).join('')}</select></label>
      <b>${inr(i.price * i.qty)}</b>
      <button type="button" class="remove" data-n="${n}" aria-label="Remove ${i.name}">Remove</button>
    </div>`).join('') + `
    <div class="summary">
      <div class="coupon"><input id="coupon" type="text" placeholder="Coupon code" aria-label="Coupon code" value="${coupon ?? ''}"><button type="button" id="apply">Apply</button></div>
      <p id="coupon-msg" role="status" class="${coupon ? 'ok' : ''}">${coupon ? `${coupon} applied: you save ${inr(discount)}` : ''}</p>
      <div><span>Price (${items.reduce((a, i) => a + i.qty, 0)} items)</span><span>${inr(subtotal)}</span></div>
      <div><span>Discount</span><span>− ${inr(discount)}</span></div>
      <div><span>Delivery</span><span>${shipping ? inr(shipping) : 'Free'}</span></div>
      <div><b>Total</b><b>${inr(subtotal - discount + shipping)}</b></div>
      <button type="button" class="checkout" id="checkout">Place order</button>
    </div>`
  box.querySelectorAll('.qty').forEach((s) => s.addEventListener('change', () => {
    const all = cart.read()
    all[Number(s.dataset.n)].qty = Number(s.value)
    cart.write(all)
    render()
  }))
  box.querySelectorAll('.remove').forEach((b) => b.addEventListener('click', () => {
    const all = cart.read()
    const [gone] = all.splice(Number(b.dataset.n), 1)
    cart.write(all)
    render()
    toast(`Removed ${gone.name}`)
  }))
  document.getElementById('apply').addEventListener('click', () => {
    const code = document.getElementById('coupon').value.trim().toUpperCase()
    const msg = document.getElementById('coupon-msg')
    if (!COUPONS[code]) return ((msg.className = 'bad'), (msg.textContent = `"${code || 'that'}" is not a valid coupon`))
    if (subtotal < COUPONS[code].min) return ((msg.className = 'bad'), (msg.textContent = `${code} needs an order of ${inr(COUPONS[code].min)} or more`))
    coupon = code
    render()
  })
  document.getElementById('checkout').addEventListener('click', () => (location.href = '/account/login?next=checkout'))
}
render()
