// Lets plain Node run server modules that import "#/x/y" (package.json maps it to ./src/x/y, no extension).
import { register } from 'node:module'
register('data:text/javascript,' + encodeURIComponent(`
import { existsSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
export async function resolve(spec, ctx, next) {
  if (spec.startsWith('#/')) {
    const base = fileURLToPath(new URL('../../src/' + spec.slice(2), ${JSON.stringify(import.meta.url)}))
    for (const ext of ['', '.ts', '.tsx', '/index.ts']) if (existsSync(base + ext) && !(ext === '' && !/\.\w+$/.test(base))) return next(pathToFileURL(base + ext).href, ctx)
  }
  return next(spec, ctx)
}`))
