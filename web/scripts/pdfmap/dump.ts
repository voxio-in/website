import { readFileSync, writeFileSync } from 'node:fs'
import { readPages } from '../../src/server/pdf/pdfmap.server'
const data = new Uint8Array(readFileSync(process.argv[2]))
const out: string[] = []
for (let p = 1; p <= Number(process.argv[4] ?? 999); p++) out.push(await readPages(data, p, p, 100000))
writeFileSync(process.argv[3], out.join('\n\n'))
