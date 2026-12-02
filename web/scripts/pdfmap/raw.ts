// Prints a page's text in the PDF's own (stream) order with x, y and size: to see how a real file is laid out.
//   npx tsx scripts/pdfmap/raw.ts file.pdf page [limit]
import { readFileSync } from 'node:fs'
import { getDocumentProxy } from 'unpdf'
const pdf = await getDocumentProxy(new Uint8Array(readFileSync(process.argv[2])))
const page = await pdf.getPage(Number(process.argv[3]))
const h = page.view[3]
const c = await page.getTextContent()
let n = 0
for (const it of c.items as { str?: string; transform?: number[]; width?: number }[]) {
  if (!it.str?.trim() || !it.transform) continue
  if (n++ >= Number(process.argv[4] ?? 80)) break
  const [a, b, , , x, y] = it.transform
  console.log(`${x.toFixed(0).padStart(4)} ${(h - y).toFixed(0).padStart(4)} ${Math.hypot(a, b).toFixed(1).padStart(5)} w${(it.width ?? 0).toFixed(0).padStart(4)}  ${it.str.slice(0, 90)}`)
}
console.log('page width', page.view[2], 'height', h)
