// Docs pages as plain Markdown, for "Copy page", /docs/<page>.md and AI tools.

import { pageText } from './content'
import { DOCS_URL, PAGES, TREE, type DocPage } from './nav'
import { hrefOf, inline, parse, type Block, type Inline } from './parse'
import { SDK_VERSION } from './version'

const mdUrl = (slug: string) => `${DOCS_URL}/${slug}.md`

function address(to: string) {
  const href = hrefOf(to)
  if (href.startsWith('/docs/')) return href.replace(/^\/docs\/([\w-]+)/, (_, slug: string) => mdUrl(slug))
  return href.startsWith('/') ? `https://voxio.in${href}` : href
}

const line = (text: string) => written(inline(text))
const written = (parts: Inline[]): string => parts.map((x) => {
  if (x.kind === 'bold') return `**${x.text}**`
  if (x.kind === 'code') return `\`${x.text}\``
  return x.kind === 'link' ? `[${written(x.parts)}](${address(x.to)})` : x.text
}).join('')

const row = (cells: string[]) => `| ${cells.map((c) => line(c).replace(/\|/g, '\\|')).join(' | ')} |`

function write(blocks: Block[], page: DocPage): string[] {
  return blocks.flatMap((b): string[] => {
    switch (b.kind) {
      case 'h2': return [`## ${line(b.text)}`]
      case 'h3': return [`### ${line(b.text)}`]
      case 'p': return [line(b.text)]
      case 'list': return [b.items.map((t, i) => `${b.ordered ? `${b.from + i}.` : '-'} ${line(t)}`).join('\n')]
      case 'code': return b.fences.map((f) => `${f.tab ? `${f.tab}:\n\n` : ''}\`\`\`${f.lang}\n${f.code}\n\`\`\``)
      case 'table': return [[row(b.head), `|${b.head.map(() => '---').join('|')}|`, ...b.rows.map(row)].join('\n')]
      case 'note': return [`> **${b.warn ? 'Careful' : 'Tip'}:** ${line(b.text)}`]
      case 'talk': return [b.lines.map((l) => `> **${l.who}:** ${line(l.text)}`).join('\n>\n')]
      case 'path': return [b.steps.map((s) => (s.subject ? `**${s.text}**` : s.text)).join(' → ')]
      case 'pages': return [page.pages.map((p) => `- [${p.title}](${mdUrl(p.slug)}): ${p.summary}`).join('\n')]
      case 'preview': return []
      case 'settings': return b.items.flatMap((s) => [
        `### ${s.name} (\`${s.key}\`)`,
        ...(s.line ? [line(s.line)] : []),
        ...(s.type || s.fallback ? [[s.type && `Type: ${line(s.type)}.`, s.fallback && `If you leave it out: ${line(s.fallback)}.`].filter(Boolean).join(' ')] : []),
        ...write(s.body, page),
      ])
    }
  })
}

export async function pageMarkdown(page: DocPage): Promise<string> {
  return [
    `# ${page.title}`,
    `> ${page.summary}`,
    `Source: ${DOCS_URL}/${page.slug} · voxioagent ${SDK_VERSION} · Index: ${DOCS_URL}/llms.txt`,
    ...write(parse(await pageText(page.slug)), page),
  ].join('\n\n') + '\n'
}

/** /docs/llms.txt: the index, in the llmstxt.org format. */
export function llmsTxt(): string {
  const list = (pages: DocPage[], depth = 0): string[] =>
    pages.flatMap((p) => [`${'  '.repeat(depth)}- [${p.title}](${mdUrl(p.slug)}): ${p.summary}`, ...list(p.pages, depth + 1)])
  return [
    '# VoxioAgents',
    `> VoxioAgents runs voice agents: on phone numbers, and on websites as a button, a talking face or a chat. The npm package is voxioagent (${SDK_VERSION}).`,
    `Browser code uses the flow key (\`flowKey\`). Server code uses the account key (\`secretKey\`), which must never be in a browser. Every page is plain Markdown, and all of them are in one file at ${DOCS_URL}/llms-full.txt.`,
    ...TREE.map(({ area, pages }) => `## ${area.title}\n\n${list(pages).join('\n')}`),
  ].join('\n\n') + '\n'
}

/** /docs/llms-full.txt: every page in one file. */
export const llmsFullTxt = async () => (await Promise.all(PAGES.map(pageMarkdown))).join('\n---\n\n')
