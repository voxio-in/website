// The AI models the workflow editor offers: the curated MODELS from the
// registry, plus every other OpenRouter model (server/dashboard/openrouter) and
// every Claude the account can run on Bedrock (server/dashboard/bedrock), each
// after its provider's curated picks. Loaded once per page and shared by every
// picker; refresh() fetches both lists live, saves them on the server and
// updates every open picker.

import { useEffect, useState } from 'react'

import { getOpenRouterModels, type ModelList } from '#/server/dashboard/openrouter'
import { getBedrockModels } from '#/server/dashboard/bedrock'
import type { Option } from '#/lib/dashboard/providers'
import { MODELS } from './registry'

type State = { list: ModelList | null; bedrock: ModelList | null; refreshing: boolean }

let state: State = { list: null, bedrock: null, refreshing: false }
let loading: Promise<void> | null = null
const listeners = new Set<(s: State) => void>()

function put(next: Partial<State>) {
  state = { ...state, ...next }
  for (const l of listeners) l(state)
}

const failed = (prev: ModelList | null, e: unknown): ModelList => ({ models: prev?.models ?? [], fetchedAt: prev?.fetchedAt ?? null, error: (e as Error).message })

async function load(refresh: boolean) {
  if (refresh) put({ refreshing: true })
  await Promise.all([
    getOpenRouterModels({ data: { refresh } }).then((list) => put({ list }), (e) => put({ list: failed(state.list, e) })),
    getBedrockModels({ data: { refresh } }).then((bedrock) => put({ bedrock }), (e) => put({ bedrock: failed(state.bedrock, e) })),
  ])
  if (refresh) put({ refreshing: false })
}

/** A provider's curated picks first, then the rest of its live list. */
const merged = (curated: Option[], live: Option[] | undefined) => [...curated, ...(live ?? []).filter((m) => !curated.some((c) => c.value === m.value))]

export function useModels() {
  const [s, setS] = useState(state)
  useEffect(() => {
    listeners.add(setS)
    if (!state.list && !state.bedrock) loading ??= load(false)
    return () => { listeners.delete(setS) }
  }, [])
  return {
    models: <Record<string, Option[]>>{
      ...MODELS,
      openrouter: merged(MODELS.openrouter ?? [], s.list?.models),
      bedrock: merged(MODELS.bedrock ?? [], s.bedrock?.models),
    },
    /** How many OpenRouter models the saved list has, and when it was fetched. */
    count: s.list?.models.length ?? 0,
    fetchedAt: s.list?.fetchedAt ?? null,
    error: s.list?.error,
    /** The same for Bedrock's Claude models. */
    bedrockCount: s.bedrock?.models.length ?? 0,
    bedrockError: s.bedrock?.error,
    refreshing: s.refreshing,
    refresh: () => { if (!state.refreshing) void load(true) },
  }
}
