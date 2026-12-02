// Haatbox's made-up catalogue: brands, products and prices are invented for testing.
export const CATEGORIES = [
  { id: 'men-shoes', name: "Men's Shoes", group: 'Fashion' },
  { id: 'women-kurtas', name: "Women's Kurtas", group: 'Fashion' },
  { id: 'tshirts', name: 'T-shirts', group: 'Fashion' },
  { id: 'headphones', name: 'Headphones', group: 'Electronics' },
  { id: 'smartwatches', name: 'Smartwatches', group: 'Electronics' },
  { id: 'kitchen', name: 'Kitchen & Dining', group: 'Home' },
]

const P = (id, cat, name, brand, price, mrp, rating, reviews, extra = {}) => ({ id, cat, name, brand, price, mrp, rating, reviews, ...extra })

export const PRODUCTS = [
  P('stride-run-1', 'men-shoes', 'Stride AirLite Running Shoes', 'Stride', 2499, 4999, 4.3, 1820, { sizes: ['6', '7', '8', '9', '10', '11'], soldOut: ['11'], colors: ['Black', 'Navy', 'Grey'] }),
  P('stride-walk-2', 'men-shoes', 'Stride Comfort Walking Shoes', 'Stride', 1799, 2999, 4.1, 960, { sizes: ['6', '7', '8', '9', '10'], colors: ['Black', 'White'] }),
  P('urbano-sneak-3', 'men-shoes', 'Urbano Canvas Sneakers', 'Urbano', 999, 1999, 3.9, 2410, { sizes: ['7', '8', '9', '10'], soldOut: ['7'], colors: ['White', 'Olive'] }),
  P('urbano-loafer-4', 'men-shoes', 'Urbano Suede Loafers', 'Urbano', 2199, 3499, 4.0, 380, { sizes: ['7', '8', '9', '10', '11'], colors: ['Tan', 'Brown'] }),
  P('nimbus-trail-5', 'men-shoes', 'Nimbus Trail Hiking Shoes', 'Nimbus', 3299, 5499, 4.5, 640, { sizes: ['7', '8', '9', '10', '11'], colors: ['Grey'] }),
  P('nimbus-slide-6', 'men-shoes', 'Nimbus Cloud Slides', 'Nimbus', 599, 999, 4.2, 3120, { sizes: ['6', '7', '8', '9', '10', '11'], colors: ['Black', 'Blue'] }),
  P('kalaa-kurta-1', 'women-kurtas', 'Kalaa Cotton Block-Print Kurta', 'Kalaa', 899, 1999, 4.4, 2750, { sizes: ['XS', 'S', 'M', 'L', 'XL'], soldOut: ['XS'], colors: ['Indigo', 'Rust'] }),
  P('kalaa-kurta-2', 'women-kurtas', 'Kalaa Chikankari Straight Kurta', 'Kalaa', 1499, 2999, 4.6, 1310, { sizes: ['S', 'M', 'L', 'XL'], colors: ['White', 'Pink'] }),
  P('rangrez-kurta-3', 'women-kurtas', 'Rangrez Anarkali Kurta Set', 'Rangrez', 2299, 4599, 4.2, 870, { sizes: ['S', 'M', 'L', 'XL', 'XXL'], colors: ['Maroon', 'Green'] }),
  P('rangrez-kurta-4', 'women-kurtas', 'Rangrez Rayon A-Line Kurta', 'Rangrez', 649, 1299, 3.8, 4020, { sizes: ['S', 'M', 'L', 'XL'], colors: ['Yellow', 'Blue'] }),
  P('basix-tee-1', 'tshirts', 'Basix Round-Neck Cotton T-shirt (Pack of 3)', 'Basix', 799, 1499, 4.1, 6300, { sizes: ['S', 'M', 'L', 'XL', 'XXL'], colors: ['Multicolour'] }),
  P('basix-tee-2', 'tshirts', 'Basix Polo T-shirt', 'Basix', 549, 999, 4.0, 2180, { sizes: ['S', 'M', 'L', 'XL'], colors: ['Navy', 'White', 'Red'] }),
  P('urbano-tee-3', 'tshirts', 'Urbano Oversized Graphic T-shirt', 'Urbano', 699, 1299, 3.7, 940, { sizes: ['M', 'L', 'XL'], colors: ['Black', 'Beige'] }),
  P('voltix-hp-1', 'headphones', 'Voltix Beat 300 Wireless Headphones', 'Voltix', 1999, 4999, 4.2, 5400, { colors: ['Black', 'Blue'], specs: { 'Battery': '40 hours', 'Bluetooth': '5.3', 'Noise cancelling': 'No', 'Weight': '210 g' } }),
  P('voltix-hp-2', 'headphones', 'Voltix Quiet ANC Headphones', 'Voltix', 4499, 8999, 4.4, 1980, { colors: ['Black', 'Silver'], specs: { 'Battery': '30 hours', 'Bluetooth': '5.3', 'Noise cancelling': 'Yes, up to 35 dB', 'Weight': '250 g' } }),
  P('sonora-buds-3', 'headphones', 'Sonora Pods Pro Earbuds', 'Sonora', 1299, 3999, 4.0, 8800, { colors: ['White', 'Black'], specs: { 'Battery': '6 hours (30 with case)', 'Bluetooth': '5.2', 'Noise cancelling': 'Yes, up to 25 dB', 'Weight': '4.5 g per bud' } }),
  P('sonora-neck-4', 'headphones', 'Sonora FlexBand Neckband', 'Sonora', 899, 2499, 3.9, 12100, { colors: ['Black'], specs: { 'Battery': '24 hours', 'Bluetooth': '5.0', 'Noise cancelling': 'No', 'Weight': '28 g' } }),
  P('voltix-watch-1', 'smartwatches', 'Voltix Fit 2 Smartwatch', 'Voltix', 1799, 5999, 4.1, 7200, { colors: ['Black', 'Pink', 'Green'], specs: { 'Display': '1.8 inch AMOLED', 'Battery': '7 days', 'Calling': 'Bluetooth calling', 'Water resistance': 'IP68' } }),
  P('pulse-watch-2', 'smartwatches', 'Pulse Pro GPS Smartwatch', 'Pulse', 5499, 9999, 4.5, 1150, { colors: ['Black', 'Silver'], specs: { 'Display': '1.43 inch AMOLED', 'Battery': '12 days', 'Calling': 'Bluetooth calling', 'Water resistance': '5 ATM' } }),
  P('homely-cook-1', 'kitchen', 'Homely Non-Stick Cookware Set (3 pieces)', 'Homely', 1499, 2999, 4.3, 3300, { specs: { 'Pieces': 'Kadai, fry pan, tawa', 'Induction': 'Yes', 'Warranty': '1 year' } }),
  P('homely-bottle-2', 'kitchen', 'Homely Steel Water Bottle 1 L (Pack of 2)', 'Homely', 549, 999, 4.4, 9100, { colors: ['Silver', 'Blue'], specs: { 'Capacity': '1 litre each', 'Keeps': 'Cold 24 h, hot 12 h' } }),
  P('tatva-mixer-3', 'kitchen', 'Tatva 750 W Mixer Grinder', 'Tatva', 2899, 4999, 4.2, 2650, { specs: { 'Power': '750 W', 'Jars': '3', 'Warranty': '2 years' } }),
]

export const COUPONS = { HAAT10: { pct: 10, min: 999, note: '10% off on orders of ₹999 or more' }, FIRST200: { flat: 200, min: 1499, note: '₹200 off your first order of ₹1,499 or more' } }

/** Delivery by PIN code: the first digit decides (made up). */
export function delivery(pin) {
  if (!/^\d{6}$/.test(pin)) return { ok: false, text: 'Please enter a valid 6-digit PIN code' }
  if (pin.startsWith('9')) return { ok: false, text: `Sorry, we don't deliver to ${pin} yet` }
  const days = pin.startsWith('1') || pin.startsWith('4') || pin.startsWith('5') || pin.startsWith('6') ? 2 : 4
  return { ok: true, text: `Delivery to ${pin} in ${days} days. Free delivery on orders above ₹499. Cash on delivery available.` }
}

export const off = (p) => Math.round((1 - p.price / p.mrp) * 100)
