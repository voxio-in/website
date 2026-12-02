// The header and footer every page shares, and the Support menu that opens on click.
const HEADER = `
<div class="note">TripNest is a made-up test site. Nothing here can be booked.</div>
<header class="top"><div class="wrap">
  <a class="logo" href="/">Trip<span>Nest</span></a>
  <nav class="nav" aria-label="Main">
    <div class="item"><a href="/flights">Flights</a></div>
    <div class="item"><a href="/hotels">Hotels</a></div>
    <div class="item"><a href="/trains">Trains</a></div>
    <div class="item"><a href="/holidays">Holiday Packages</a></div>
    <div class="item"><a href="/offers">Offers</a></div>
    <div class="item hover"><a href="#" aria-haspopup="true">More</a>
      <div class="mega">
        <a href="/visa">Visa assistance</a>
        <a href="/insurance">Travel insurance</a>
        <a href="/gift-cards">Gift cards</a>
        <a href="/corporate">TripNest for business</a>
      </div>
    </div>
    <div class="item" id="support"><button type="button" aria-expanded="false" aria-controls="support-menu">Support</button>
      <div class="mega" id="support-menu">
        <a href="/support/faq">FAQs</a>
        <a href="/support/cancellation">Cancellation &amp; refunds</a>
        <a href="/support/baggage">Baggage rules</a>
        <a href="/support/contact">Contact us</a>
      </div>
    </div>
  </nav>
  <a class="login" href="/login">Log in / Sign up</a>
</div></header>`

const FOOTER = `
<footer><div class="wrap cols">
  <div><h4>TripNest</h4><a href="/about">About us</a><a href="/careers">Careers</a><a href="/press">Press</a></div>
  <div><h4>Book</h4><a href="/flights">Flights</a><a href="/hotels">Hotels</a><a href="/trains">Trains</a><a href="/holidays">Holidays</a></div>
  <div><h4>Help</h4><a href="/support/faq">FAQs</a><a href="/support/cancellation">Cancellation &amp; refunds</a><a href="/support/contact">Contact us</a></div>
  <div><h4>Partners</h4><a href="https://example.org/airline-partners" target="_blank" rel="noopener">Airline partners (opens a new tab)</a><a href="/terms">Terms of use</a><a href="/privacy">Privacy</a></div>
</div></footer>`

document.body.insertAdjacentHTML('afterbegin', HEADER)
document.body.insertAdjacentHTML('beforeend', FOOTER)

const support = document.getElementById('support')
const toggle = support.querySelector('button')
toggle.addEventListener('click', (e) => {
  e.stopPropagation()
  const open = support.classList.toggle('open')
  toggle.setAttribute('aria-expanded', String(open))
})
document.addEventListener('click', (e) => {
  if (!support.contains(e.target)) {
    support.classList.remove('open')
    toggle.setAttribute('aria-expanded', 'false')
  }
})
