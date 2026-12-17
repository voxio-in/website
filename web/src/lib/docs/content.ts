// The text of each page, loaded only when it is opened or searched.

import { PAGES } from './nav'
import { parse, settingsOf } from './parse'
import { SDK_VERSION } from './version'

const files = import.meta.glob<string>('./content/*.md', { query: '?raw', import: 'default' })
const cell = (s?: string) => (s ?? '').replace(/\|/g, '\\|')

/** One page's text, with the lists it asks for written out. `{version}` is the SDK version. */
export async function pageText(slug: string): Promise<string> {
  const file = files[`./content/${slug}.md`]
  if (!file) throw new Error(`Docs: content/${slug}.md is missing`)
  const text = (await file()).replaceAll('{version}', SDK_VERSION)
  if (slug === 'settings') return `${text}\n${await everySetting()}`
  return text.includes('@choices ') ? withChoices(text) : text
}

/** Voices, models and languages come from the lists the dashboard uses, so both always agree. */
async function withChoices(text: string): Promise<string> {
  const { STT_PROVIDERS, TTS_PROVIDERS } = await import('#/lib/dashboard/providers')
  return text.replace(/^@choices (stt|tts) ([\w-]+) ([\w-]+)$/gm, (_, kind: string, service: string, key: string) => {
    const provider = (kind === 'stt' ? STT_PROVIDERS : TTS_PROVIDERS).find((p) => p.service === service)
    const options = provider?.fields.filter((f) => f.key === key).flatMap((f) => f.options ?? []) ?? []
    if (!options.length) throw new Error(`Docs: no choices for ${kind} ${service} ${key}`)
    const about = options.some((o) => o.hint || o.info)
    const rows = options.map((o) => `| \`${o.value}\` | ${cell(o.label)} |${about ? ` ${cell([o.hint, o.info].filter(Boolean).join('. '))} |` : ''}`)
    return [
      `| Value | Name |${about ? ' About it |' : ''}`, `|---|---|${about ? '---|' : ''}`, ...rows,
      ...(options.length > 12 ? [`^fold See all ${options.length}`] : []),
    ].join('\n')
  })
}

/** The A to Z page, gathered from every other page. */
async function everySetting(): Promise<string> {
  const pages = PAGES.filter((p) => p.slug !== 'settings')
  const found = (await Promise.all(pages.map(async (page) => settingsOf(parse(await pageText(page.slug))).map((s) => ({ ...s, page }))))).flat()
  const letters = new Map<string, string[]>()
  for (const s of found.sort((a, b) => a.key.localeCompare(b.key))) {
    const letter = s.key.replace(/[^a-z]/gi, '').charAt(0).toUpperCase()
    const row = `| [${cell(s.key)}](${s.page.slug}#${s.id}) | ${cell(s.name)} | ${s.page.title} |`
    letters.set(letter, [...(letters.get(letter) ?? []), row])
  }
  return [...letters].map(([l, rows]) => `## ${l}\n\n| Setting | What it is | Page |\n|---|---|---|\n${rows.join('\n')}`).join('\n\n')
}
