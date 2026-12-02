# Haatbox: a made-up shopping site for testing the voice agent

An original test shop with its own name, brands and products. It copies no real store, and nothing on it can be bought. It is built to have the patterns typical Indian shopping sites have, so she can be tested on them.

## Run it

```
cd D:\vx\demo-shop
node server.mjs
```

It runs on http://localhost:4500/. Set `PORT` to use another port. There are no dependencies. Then, in another window:

```
cd D:\vx\website\web
node --env-file=.env scripts/webnav-lab/visit.mts http://localhost:4500/
```

## What it tests

| Pattern | Where |
|---|---|
| Search suggestions load from the server in 0.6–1.5 s (a spinner first); "voltix" matches several products, so the visitor picks one | Header: Search products |
| Product cards with brand, name, price, MRP, % off, rating and their own Add to cart; a wishlist heart | Home, /c/…, /search |
| Filters (brand checkboxes, price) and sort that reload the page with a new query | /c/… |
| Add to cart on a card for shoes or clothes: a toast, then the product page asks for a size | /c/men-shoes |
| Colour swatches named only by aria-label, sizes with one sold out (disabled), a quantity stepper capped at 5 | /p/… |
| "Please select a size" when Add to cart is pressed without one | /p/… |
| Delivery check by PIN code: "Checking…", then the answer; PINs starting with 9 get "we don't deliver" | /p/… |
| A size chart in a dialog | /p/ (shoes, clothes) |
| Toasts (role=status) saying what was added | Everywhere |
| Cart: quantity select, Remove, coupon codes (wrong code, order below the minimum, applied), delivery charge below ₹499 | /cart |
| Place order and Buy now go to a login page the visitor uses themselves | /cart, /p/… |
| Collapsed FAQ answers (details/summary) | /help/faq |

Coupons: `HAAT10` (10% off, orders of ₹999 or more) and `FIRST200` (₹200 off, orders of ₹1,499 or more).

## Pages

`/`, `/c/<category>` (6), `/search?q=`, `/p/<product>` (22), `/cart`, `/offers`, `/help/shipping`, `/help/returns`, `/help/faq`, `/help/contact`, `/about`, `/sell`, `/terms`, `/privacy`, `/account/login`. `robots.txt` and `sitemap.xml` are there for the mapper. APIs: `/api/suggest?q=`, `/api/delivery?pin=`, `/api/products`.

The cart is kept in the browser (localStorage), so it lasts between page loads.
