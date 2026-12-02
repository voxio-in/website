// Claude models the account can run on AWS Bedrock, for the workflow model picker. The agent
// service reads them with the GPU server's own AWS role (GET /agents/llm-models/bedrock), so the
// website needs no AWS keys. Saved to .data/bedrock-models.json and served from there until
// someone presses Refresh in the picker. If a refresh fails, the saved list stays.

import { createServerFn } from '@tanstack/react-start'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

import type { Option } from '#/lib/dashboard/providers'
import { SERVERS } from '#/server/voice/servers'
import type { ModelList } from './openrouter'

const SAVED = join(process.cwd(), '.data', 'bedrock-models.json')
const FORMAT = 1

type Raw = { id: string; name: string; scope: string; description?: string }

const SCOPE: Record<string, string> = { us: 'US regions', global: 'Any region', eu: 'EU regions', apac: 'Asia-Pacific regions' }

let cache: ModelList | null = null

const toOption = (m: Raw): Option => ({
  value: m.id,
  label: m.scope === 'us' ? m.name : `${m.name} (${m.scope})`,
  info: `${SCOPE[m.scope] ?? m.scope}. ${m.id}`,
})

async function fetchLive(refresh: boolean): Promise<ModelList> {
  const res = await fetch(`https://${SERVERS.chat}/agents/llm-models/bedrock${refresh ? '?refresh=true' : ''}`, { signal: AbortSignal.timeout(15_000) })
  if (!res.ok) throw new Error(`The agent service answered HTTP ${res.status}`)
  const body = (await res.json()) as { models?: Raw[]; error?: string }
  if (body.error && !body.models?.length) throw new Error(`Bedrock: ${body.error}`)
  const models = (body.models ?? []).filter((m) => m.id).map(toOption)
  return { models, fetchedAt: new Date().toISOString(), format: FORMAT }
}

async function readSaved(): Promise<ModelList | null> {
  try {
    const saved = JSON.parse(await readFile(SAVED, 'utf8')) as ModelList
    return saved.format === FORMAT ? saved : null
  } catch { return null }
}

/** The saved list; `refresh: true` asks Bedrock again first and saves the result. */
export const getBedrockModels = createServerFn({ method: 'POST' })
  .inputValidator((d: { refresh?: boolean } | undefined) => ({ refresh: !!d?.refresh }))
  .handler(async ({ data }): Promise<ModelList> => {
    if (!data.refresh) {
      cache ??= await readSaved()
      if (cache) return cache
    }
    try {
      cache = await fetchLive(data.refresh)
      await mkdir(dirname(SAVED), { recursive: true })
      await writeFile(SAVED, JSON.stringify(cache)).catch((e) => console.error('Saving Bedrock models:', e))
      return cache
    } catch (e) {
      console.error(e)
      const kept = cache ?? (await readSaved())
      return { models: kept?.models ?? [], fetchedAt: kept?.fetchedAt ?? null, error: (e as Error).message }
    }
  })
