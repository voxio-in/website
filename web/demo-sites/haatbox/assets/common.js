// On every page: the cart (kept in this browser), its count in the header, the search suggestions (slow, from the
// server, with a spinner first) and the toast that says what happened.
const CART_KEY = 'haatbox-cart'
window.cart = {
  read() {
    try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]') } catch { return [] }
  },
  write(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items))
    cart.count()
  },
  add(item) {
    const items = cart.read()
    const same = items.find((i) => i.id === item.id && i.size === item.size && i.color === item.color)
    if (same) same.qty = Math.min(5, same.qty + item.qty)
    else items.push(item)
    cart.write(items)
  },
  count() {
    const n = cart.read().reduce((a, i) => a + i.qty, 0)
    const el = document.getElementById('cart-count')
    if (el) el.textContent = String(n)
  },
}
cart.count()

window.toast = (text) => {
  const t = document.getElementById('toast')
  t.textContent = text
  t.classList.add('on')
  clearTimeout(window.__toastTimer)
  window.__toastTimer = setTimeout(() => t.classList.remove('on'), 3500)
}

;(() => {
  const input = document.getElementById('q')
  const form = input.closest('form')
  let ask = 0
  const close = () => form.querySelector('.suggest')?.remove()
  input.addEventListener('input', () => {
    close()
    const q = input.value.trim()
    if (q.length < 2) return
    const pop = document.createElement('div')
    pop.className = 'suggest'
    pop.innerHTML = '<div class="spinner" aria-busy="true" aria-label="Loading suggestions"></div>'
    form.appendChild(pop)
    const mine = ++ask
    fetch('/api/suggest?q=' + encodeURIComponent(q)).then((r) => r.json()).then((list) => {
      if (mine !== ask) return
      pop.innerHTML = list.length
        ? `<ul role="listbox">${list.map((s) => `<li role="option" data-href="${s.href}">${s.text}</li>`).join('')}</ul>`
        : `<ul><li role="option" data-href="/search?q=${encodeURIComponent(q)}">Search for "${q}"</li></ul>`
      pop.querySelectorAll('li').forEach((li) => li.addEventListener('click', () => (location.href = li.dataset.href)))
    })
  })
  document.addEventListener('click', (e) => !form.contains(e.target) && close())
})()
