// The flight search box: cities suggested from the server as you type (slowly, with a spinner), a city must be picked
// from that list, a date box that is a see-through input over the date shown (clicking opens a calendar), and an
// error under the boxes when Search is pressed without them.
const $ = (s, r = document) => r.querySelector(s)
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const picked = { from: null, to: null }
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const today = new Date()
today.setHours(0, 0, 0, 0)
let depart = new Date(today.getTime() + 86400000)

function cityBox(key) {
  const field = $(`#f-${key}`)
  const input = $('input', field)
  const note = $('small', field)
  let timer = null
  let ask = 0
  const close = () => $('.suggest', field)?.remove()
  input.addEventListener('input', () => {
    picked[key] = null
    note.textContent = 'Pick a city from the list'
    field.classList.remove('bad')
    clearTimeout(timer)
    close()
    const q = input.value.trim()
    if (q.length < 2) return
    const pop = document.createElement('div')
    pop.className = 'suggest'
    pop.innerHTML = '<div class="spinner" aria-busy="true" aria-label="Loading cities"></div>'
    field.appendChild(pop)
    const mine = ++ask
    timer = setTimeout(async () => {
      const res = await fetch('/api/cities?q=' + encodeURIComponent(q))
      const list = await res.json()
      if (mine !== ask) return
      pop.innerHTML = list.length
        ? `<ul role="listbox">${list.map((c) => `<li role="option" data-code="${c.code}" data-city="${c.city}"><b>${c.city} (${c.code})</b><span>${c.airport}</span></li>`).join('')}</ul>`
        : '<ul><li>No city found</li></ul>'
      pop.querySelectorAll('li[data-code]').forEach((li) =>
        li.addEventListener('click', (e) => {
          e.stopPropagation()
          picked[key] = { code: li.dataset.code, city: li.dataset.city }
          input.value = li.dataset.city
          note.textContent = `${li.dataset.code}, India`
          close()
        }),
      )
    }, 250)
  })
  document.addEventListener('click', (e) => !field.contains(e.target) && close())
}

function dateBox() {
  const field = $('#f-depart')
  const shown = $('.shown', field)
  const day = $('small', field)
  const input = $('input', field)
  let month = new Date(depart.getFullYear(), depart.getMonth(), 1)
  const paint = () => {
    shown.textContent = `${depart.getDate()} ${MONTHS[depart.getMonth()]}'${String(depart.getFullYear()).slice(2)}`
    day.textContent = DAYS[depart.getDay()]
    input.value = ymd(depart)
  }
  const close = () => $('.cal', field)?.remove()
  const open = () => {
    close()
    const cal = document.createElement('div')
    cal.className = 'cal'
    const first = month.getDay()
    const n = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    let cells = DAYS.map((d) => `<span>${d.slice(0, 2)}</span>`).join('') + '<i></i>'.repeat(first)
    for (let d = 1; d <= n; d++) {
      const at = new Date(month.getFullYear(), month.getMonth(), d)
      cells += `<button type="button" ${at < today ? 'disabled' : ''} aria-label="${d} ${MONTHS[month.getMonth()]} ${month.getFullYear()}" data-d="${d}">${d}</button>`
    }
    cal.innerHTML = `<header><button type="button" aria-label="Previous month">‹</button><b>${MONTHS[month.getMonth()]} ${month.getFullYear()}</b><button type="button" aria-label="Next month">›</button></header><div class="grid">${cells}</div>`
    const [prev, next] = cal.querySelectorAll('header button')
    prev.addEventListener('click', (e) => (e.stopPropagation(), (month = new Date(month.getFullYear(), month.getMonth() - 1, 1)), open()))
    next.addEventListener('click', (e) => (e.stopPropagation(), (month = new Date(month.getFullYear(), month.getMonth() + 1, 1)), open()))
    cal.querySelectorAll('.grid button').forEach((b) =>
      b.addEventListener('click', (e) => {
        e.stopPropagation()
        depart = new Date(month.getFullYear(), month.getMonth(), Number(b.dataset.d))
        paint()
        close()
      }),
    )
    field.appendChild(cal)
  }
  // Typing into it does nothing: the input is read only, the calendar is the only way
  input.readOnly = true
  field.addEventListener('click', (e) => !$('.cal', field)?.contains(e.target) && open())
  document.addEventListener('click', (e) => !field.contains(e.target) && close())
  paint()
}

function travellers() {
  const sel = $('#travellers')
  sel.addEventListener('change', () => ($('#f-pax .shown').textContent = sel.options[sel.selectedIndex].text))
}

cityBox('from')
cityBox('to')
dateBox()
travellers()

$('#search-form').addEventListener('submit', (e) => {
  e.preventDefault()
  const err = $('#search-error')
  const missing = ['from', 'to'].filter((k) => !picked[k])
  missing.forEach((k) => $(`#f-${k}`).classList.add('bad'))
  if (missing.length === 2) return (err.textContent = 'Enter departure and arrival cities, picked from the list')
  if (missing[0] === 'from') return (err.textContent = 'Enter the departure city, picked from the list')
  if (missing[0] === 'to') return (err.textContent = 'Enter the arrival city, picked from the list')
  if (picked.from.code === picked.to.code) return (err.textContent = 'Departure and arrival cities must be different')
  err.textContent = ''
  const q = new URLSearchParams({
    from: picked.from.code, to: picked.to.code, fromCity: picked.from.city, toCity: picked.to.city,
    date: ymd(depart), pax: $('#travellers').value, cabin: $('#cabin').value,
  })
  location.href = '/flights/results?' + q
})
