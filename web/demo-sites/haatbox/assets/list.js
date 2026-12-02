// Listing pages: filters and sort reload the page with the new query (as many shops do); Add to cart and the
// wishlist heart (shown on hover) work from the card.
const PRICES = {}
document.querySelectorAll('.card').forEach((c) => {
  const id = c.querySelector('.add').dataset.id
  PRICES[id] = { name: c.querySelector('.name').textContent, price: Number(c.querySelector('.price b').textContent.replace(/[^\d]/g, '')) }
})

const form = document.getElementById('filter-form')
if (form) {
  form.addEventListener('change', () => form.submit())
  document.getElementById('sort').addEventListener('change', (e) => {
    form.querySelector('[name=sort]').value = e.target.value
    form.submit()
  })
}

document.querySelectorAll('.card .add').forEach((b) =>
  b.addEventListener('click', () => {
    const p = PRICES[b.dataset.id]
    // Clothes and shoes need a size: from the card it goes to the product page to choose one
    if (/shoes|kurta|t-shirt|slides|sneakers|loafers/i.test(p.name)) {
      toast(`Choose a size for ${p.name} first`)
      setTimeout(() => (location.href = '/p/' + b.dataset.id + '?choose=size'), 900)
      return
    }
    cart.add({ id: b.dataset.id, name: p.name, price: p.price, qty: 1 })
    toast(`Added ${p.name} to your cart`)
  }),
)

document.querySelectorAll('.card .wish').forEach((b) =>
  b.addEventListener('click', () => {
    const on = b.classList.toggle('on')
    b.firstElementChild.textContent = on ? '♥' : '♡'
    toast(on ? 'Added to your wishlist' : 'Removed from your wishlist')
  }),
)
