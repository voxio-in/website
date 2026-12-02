// TripNest: a made-up travel site for testing the voice agent (no real company, no real bookings).
// Serves this folder with clean paths: /flights -> flights/index.html. No dependencies.
//   node server.mjs            -> http://localhost:4400
//   PORT=5000 node server.mjs
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('./site/', import.meta.url))
const PORT = Number(process.env.PORT || 4400)
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.txt': 'text/plain', '.xml': 'application/xml' }

// The city search the site asks while you type: answers slowly on purpose (a real site's server takes time)
const CITIES = [
  ['DEL', 'New Delhi', 'Indira Gandhi International Airport'], ['BOM', 'Mumbai', 'Chhatrapati Shivaji Maharaj International Airport'],
  ['BLR', 'Bengaluru', 'Kempegowda International Airport'], ['JAI', 'Jaipur', 'Jaipur International Airport'],
  ['MAA', 'Chennai', 'Chennai International Airport'], ['CCU', 'Kolkata', 'Netaji Subhas Chandra Bose International Airport'],
  ['HYD', 'Hyderabad', 'Rajiv Gandhi International Airport'], ['GOI', 'Goa', 'Dabolim Airport'], ['GOX', 'Goa', 'Manohar International Airport'],
  ['JSA', 'Jaisalmer', 'Jaisalmer Airport'], ['UDR', 'Udaipur', 'Maharana Pratap Airport'], ['PNQ', 'Pune', 'Pune Airport'],
  ['AMD', 'Ahmedabad', 'Sardar Vallabhbhai Patel International Airport'], ['COK', 'Kochi', 'Cochin International Airport'],
  ['LKO', 'Lucknow', 'Chaudhary Charan Singh International Airport'], ['IXC', 'Chandigarh', 'Chandigarh Airport'],
]

/** One request. Exported so the Voxio site can serve this shop from a demo link (src/server/demo-sites). */
export async function handle(req, res) {
  const BASE = req.headers?.['x-demo-base'] || `http://localhost:${PORT}`
  const url = new URL(req.url, 'http://x')
  if (url.pathname === '/api/cities') {
    const q = (url.searchParams.get('q') || '').toLowerCase()
    // Any word of the city or airport ("Delhi" finds New Delhi, "Indira" its airport), or the code
    const words = (s) => s.toLowerCase().split(/[\s,-]+/)
    // Old and spoken names: "Bangalore" is Bengaluru, "Bombay" Mumbai
    const ALSO = { BLR: 'Bangalore', BOM: 'Bombay', MAA: 'Madras', CCU: 'Calcutta', DEL: 'Dilli', COK: 'Cochin Ernakulam', GOI: 'Panaji', GOX: 'Mopa' }
    const hits = q
      ? CITIES.filter(([code, city, airport]) => code.toLowerCase() === q || city.toLowerCase().startsWith(q) || [...words(city), ...words(airport), ...words(ALSO[code] ?? '')].some((w) => w.startsWith(q))).slice(0, 6)
      : []
    await new Promise((r) => setTimeout(r, 1200 + Math.random() * 1500))
    res.writeHead(200, { 'content-type': 'application/json' })
    return res.end(JSON.stringify(hits.map(([code, city, airport]) => ({ code, city, airport }))))
  }
  let path = normalize(decodeURIComponent(url.pathname)).replace(/^([/\\])+/, '')
  if (path.includes('..')) return res.writeHead(400).end()
  let file = join(ROOT, path)
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html')
  } catch {
    file = join(ROOT, path + '.html')
  }
  try {
    const body = await readFile(file)
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' })
    res.end(body)
  } catch {
    const body = await readFile(join(ROOT, '404.html'))
    res.writeHead(404, { 'content-type': TYPES['.html'] })
    res.end(body)
  }
}

// Run on its own: node server.mjs
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) createServer(handle).listen(PORT, () => console.log(`TripNest test site: http://localhost:${PORT}`))
