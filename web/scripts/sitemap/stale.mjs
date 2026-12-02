// Marks a site's map stale so the next prepare maps it again: node scripts/sitemap/stale.mjs localhost
import { PrismaClient } from '@prisma/client'
const db = new PrismaClient()
const r = await db.site.updateMany({ where: { domain: process.argv[2] ?? 'localhost' }, data: { crawl: {} } })
console.log('reset', r.count); await db.$disconnect()
