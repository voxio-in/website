// Checks the docs against what Voxio really offers. `npm run check:docs`
//
// 1. Every page in the menu has text, and no text is without a page.
// 2. Every link and #hash leads somewhere.
// 3. Every public name in the installed SDK, and every backend setting in docs-names.json, is in the docs,
//    or is on the list of things left out on purpose, with the reason.
// 4. The sitemap has every page. `npm run check:docs -- --sitemap` writes the docs part of it again.
//
// Anything else is an error. The list of what was left out is printed at the end.

import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import ts from 'typescript'
import { createServer } from 'vite'

const names = JSON.parse(readFileSync(new URL('./docs-names.json', import.meta.url), 'utf8'))
const errors = []

// The docs as a reader gets them, with choices and the A to Z page written out.
const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' })
const { PAGES, MOVED } = await vite.ssrLoadModule('/src/lib/docs/nav.ts')
const { pageText } = await vite.ssrLoadModule('/src/lib/docs/content.ts')
const { parse, settingsOf, hrefOf } = await vite.ssrLoadModule('/src/lib/docs/parse.ts')
const texts = new Map()
for (const p of PAGES) {
  try { texts.set(p.slug, await pageText(p.slug)) } catch (e) { errors.push(`${p.slug}: ${e.message}`) }
}
const known = new Set(PAGES.map((p) => p.slug))
for (const f of readdirSync('src/lib/docs/content')) if (!known.has(f.replace(/\.md$/, ''))) errors.push(`content/${f} belongs to no page`)

// Links
const anchors = new Map()
const headingsOf = (blocks) => blocks.flatMap((b) => (b.kind === 'h2' || b.kind === 'h3' ? [b.id] : []))
for (const [slug, text] of texts) {
  const blocks = parse(text)
  const ids = [...headingsOf(blocks), ...settingsOf(blocks).map((s) => s.id)]
  const twice = ids.filter((id, i) => ids.indexOf(id) !== i)
  if (twice.length) errors.push(`${slug}: the same #${[...new Set(twice)].join(', #')} twice`)
  anchors.set(slug, new Set(ids))
}
for (const [slug, text] of texts) {
  const prose = text.replace(/^```[\s\S]*?^```/gm, '').replace(/(?<!\[)`[^`\n]*`(?!\])/g, '')
  for (const [, to] of prose.matchAll(/\]\(([^)\s]+)\)/g)) {
    const [path, hash] = hrefOf(to).split('#')
    if (path && !path.startsWith('/docs/')) continue
    const target = path ? path.slice(6) : slug
    if (/\.(md|txt)$/.test(target)) continue
    if (!known.has(target) || MOVED[target]) errors.push(`${slug}: link to ${to}, which is not a page`)
    else if (hash && !anchors.get(target)?.has(hash)) errors.push(`${slug}: link to ${to}, which is not on that page`)
  }
}
await vite.close()

// Sitemap
const sitemap = '../public/sitemap.xml'
const before = readFileSync(sitemap, 'utf8')
const line = /  <url><loc>https:\/\/voxio\.in\/docs\/([\w-]+)<\/loc>.*\n/g
const listed = [...before.matchAll(line)].map((m) => m[1])
if (process.argv.includes('--sitemap')) {
  const today = new Date().toISOString().slice(0, 10)
  const lines = PAGES.map((p) => `  <url><loc>https://voxio.in/docs/${p.slug}</loc><lastmod>${today}</lastmod><priority>0.5</priority></url>\n`).join('')
  writeFileSync(sitemap, before.replace(line, '').replace(/(  <url><loc>https:\/\/voxio\.in\/docs<\/loc>.*\n)/, (docs) => docs + lines))
} else if (listed.join() !== PAGES.map((p) => p.slug).join()) errors.push('sitemap.xml does not match the docs menu. Run: npm run check:docs -- --sitemap')

// Names
const all = [...texts.values()].join('\n')
const inDocs = (w) => new RegExp(`${w.startsWith('/') ? '' : '(?<![\\w-])'}${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`).test(all)
const leftOut = new Map(Object.entries(names.leftOut).flatMap(([why, list]) => list.map((n) => [n, why])))
const used = new Set()
const missing = []
let count = 0
const check = (where, name) => {
  count++
  if (inDocs(name)) return
  const key = [`${where}.${name}`, name].find((k) => leftOut.has(k))
  if (key) used.add(key)
  else missing.push(`${where}: ${name}`)
}
for (const [group, list] of Object.entries(names.backend)) for (const n of list) check(group, n)

const root = dirname(createRequire(import.meta.url).resolve('voxioagent/package.json'))
const entries = ['client', 'widget', 'react', 'server'].map((n) => join(root, 'dist', `${n}.d.ts`))
const program = ts.createProgram(entries, { skipLibCheck: true, moduleResolution: ts.ModuleResolutionKind.Bundler, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ESNext, lib: ['lib.esnext.d.ts', 'lib.dom.d.ts'] })
const checker = program.getTypeChecker()
const seen = new Set()
for (const entry of entries) {
  for (let s of checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(entry)))) {
    if (s.flags & ts.SymbolFlags.Alias) s = checker.getAliasedSymbol(s)
    if (seen.has(s)) continue
    seen.add(s)
    const decl = s.declarations?.[0]
    if (!decl) continue
    // A type's own name is only for TypeScript; what is inside it is what people write.
    if (!ts.isInterfaceDeclaration(decl) && !ts.isTypeAliasDeclaration(decl)) check('sdk', s.name)
    const own = ts.isInterfaceDeclaration(decl) || ts.isClassDeclaration(decl) ? decl.members : ts.isTypeAliasDeclaration(decl) && ts.isTypeLiteralNode(decl.type) ? decl.type.members : []
    for (const m of own) {
      if (!m.name || ts.getCombinedModifierFlags(m) & (ts.ModifierFlags.Private | ts.ModifierFlags.Protected)) continue
      const name = m.name.getText().replace(/['"]/g, '')
      if (name.startsWith('#') || name === 'llm') continue
      check(s.name, name)
    }
  }
}
for (const k of leftOut.keys()) if (!used.has(k)) errors.push(`docs-names.json: "${k}" is listed as left out, but it is in the docs or no longer exists`)

console.log(`${PAGES.length} pages, ${count} names checked.`)
if (errors.length) console.error(`\n${errors.length} problems\n  ${errors.join('\n  ')}`)
if (missing.length) console.error(`\n${missing.length} names in no page\n  ${missing.join('\n  ')}`)
console.log('\nLeft out on purpose')
for (const [why, list] of Object.entries(names.leftOut)) console.log(`  ${why}\n    ${list.join(', ')}`)
process.exit(errors.length || missing.length ? 1 : 0)
