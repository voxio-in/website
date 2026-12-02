# TripNest test site

A made-up travel site for testing the Voxio web-navigation agent. It is not a copy of any real site: the brand, text, prices, airlines and phone numbers are all invented. Nothing can be booked.

## Run

```
cd D:\vx\demo-travel
node server.mjs
```

The site runs at http://localhost:4400. To use another port: `$env:PORT=5000; node server.mjs`.

After editing the plain pages in `make-pages.mjs`, run `node make-pages.mjs` again.

## Test her on it (second terminal)

```
cd D:\vx\website\web
node --env-file=.env scripts/webnav-lab/visit.mts http://localhost:4400/
```

## What it tests

| Pattern | Where |
|---|---|
| City boxes whose suggestions load from the server in 1.5–3 s (a spinner first); only a city picked from the list counts | Home: From / To |
| A see-through date input over the date shown; clicking the box opens a calendar; typing does nothing | Home: Departure |
| Error text under the boxes when Search is pressed without picked cities | Home: Search Flights |
| A results list that loads 1.5 s after the page, with filters and sort | /flights/results |
| A menu that opens on hover (More) | Header |
| A menu that opens on click (Support, aria-expanded) | Header |
| "Explore" buttons shown only while the pointer is over the card | Home: Popular destinations |
| A link that opens another site in a new tab | Footer: Airline partners |
| Collapsed FAQ answers (details/summary) | /support/faq |
| Tables of fees, baggage and offers | /offers, /support/cancellation, /support/baggage |
| A form with an error message | /support/contact |
| A page asking the visitor to log in themselves | /login (Book on a result) |

## Pages

`/`, `/flights`, `/flights/results`, `/hotels`, `/trains`, `/holidays` (+ `/jaipur`, `/goa`, `/kerala`, `/ladakh`), `/offers`, `/visa`, `/insurance`, `/gift-cards`, `/corporate`, `/support/faq`, `/support/cancellation`, `/support/baggage`, `/support/contact`, `/about`, `/careers`, `/press`, `/terms`, `/privacy`, `/login`. `robots.txt` and `sitemap.xml` are there for the mapper.
