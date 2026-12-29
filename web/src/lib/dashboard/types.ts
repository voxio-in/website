// The dashboard's data model. Shapes follow the backend's documents (flow keys
// are hyphenated like the engine reads them); anything the backend can't hold
// yet lives in the mock store and is marked by `mock` below.

import type { Workflow } from '#/lib/workflow/convert'

export type Source = 'live' | 'mock'

export type ProviderConfig = { service: string; [k: string]: unknown }

export type Session = {
  sessionId: string
  type: string // phone | browser | avatar
  startTime: string
  endTime: string
  totalConnectedTime: number // seconds
  /** Billed minutes, set by the server (server/sessions.server.ts) on every session it sends. */
  minutes?: number
  /** Whether `minutes` is the text estimate (chat / no talk time). */
  estimated?: boolean
  totalAiTime: number
  totalHumanTime: number
  aiTokens: number
  humanTokens: number
  recordingUrl?: string
  transcription: { role: string; content: string }[] | string | unknown
  from?: string
  to?: string
  status?: string
  /** Avatar sessions: the agent's rendered face, and the user's camera if it was on. */
  avatarVideoUrl?: string
  clientVideoUrl?: string
  /** Web-navigation sessions: every action the agent took on the page, in order. */
  webActions?: WebActionEvent[]
  /** The flow's recorded fields: final value and every change (saved by the agent service; docs/VARIABLE_HISTORY_SPEC.md). */
  variables?: Record<string, { value: unknown; history?: { value: unknown; at?: string; turn?: number }[] }>
  /** Test sessions: what the agent did on the page, and every request and message (keys masked). */
  actions?: { id: string; label: string }[]
  wire?: { id: number; dir: 'out' | 'in'; label: string; data: unknown; at: number; ref?: number }[]
}

/** A conversation in a list: what its row shows. The whole session is fetched when it opens. */
export type SessionRow = Pick<Session, 'sessionId' | 'type' | 'startTime' | 'totalConnectedTime' | 'minutes' | 'estimated'> & {
  /** The line the search found, or the caller's first words. */
  said: string
}
export type SessionEnding = 'completed' | 'other' | 'unknown'

/** A session as charts and totals count it. `key`: its agent's. */
export type Point = { key: string; startTime: string; totalConnectedTime: number; minutes: number }

/** What the Test tab may do for a flow. */
export type TestSetup = {
  /** The voice servers can run this flow. */
  testable: boolean
  /** Why not, in plain words, when it can't. */
  reason?: string
  /** Phone tests are available (the backend's calls API is configured). */
  phone: boolean
  /** Voice server for the browser session. */
  baseUrl: string
  /** Chat server for the chat test. */
  chatUrl: string
  /** The flow's API key: tests authenticate with it. Only for a flow this account may test. */
  flowKey?: string
  /** The tester's own account key, sent alongside the flow key as user_api_key. */
  userKey?: string
  /** On a shared link: call setup goes to this address on our site, which adds the keys. */
  relay?: string
  /** Voice server for avatar (face) tests. */
  avatarUrl: string
  /** Copied from the old backend: the voice servers run their own copy of it. */
  imported?: boolean
}

/** `data`: extra keys an agent step sent besides its words (frame, score…), as JSON text. */
export type TestTurn = { role: 'user' | 'assistant'; content: string; data?: boolean }

export type TestCall = {
  id: string
  status: 'scheduled' | 'queued' | 'ringing' | 'in-progress' | 'completed' | 'failed' | 'no-answer' | 'busy' | 'canceled'
  sessionId?: string
  /** Filled once the call has ended and the session could be read. */
  transcript?: TestTurn[]
  seconds?: number
}

export type WebActionEvent = {
  /** Seconds into the session. */
  at: number
  /** What the agent was saying when it acted. */
  said: string
  action: { type: string; target?: string; value?: string }
  status: 'ok' | 'error' | 'timeout' | 'interrupted' | 'no_channel'
  /** How long the page took to ack. */
  ms: number
  /** The page it was on. */
  page?: string
  /** What it touched, in the page's own words (SDK 3.3+). */
  label?: string
  /** The page's title (SDK 3.3+). */
  title?: string
  /** Why it failed, from the page (a group names each item). */
  detail?: string
  /** A group: the actions behind one marker, and whether they ran side by side. */
  items?: { type: string; target?: string; value?: string }[]
  parallel?: boolean
  /** The page reloaded after it (a navigate or a link click). */
  navigating?: boolean
}

export type NumberDoc = { phone_number: string; provider?: string; added_at?: string }

export type WebAction = { type: string; description: string; params?: string }

export type Delivery = {
  id: string
  at: string
  event: string
  url: string
  status: number | null
  ms: number
  attempt: number
  request: unknown
  response?: string
}

export type FlowDoc = {
  key: string
  source: Source
  /** Fields held by the mock store because the backend can't store them yet. */
  mock: string[]
  flow_name: string
  /** The owner's name, only when an admin opens someone else's flow. */
  owner?: string
  created_at?: string

  workflow: Workflow
  'webhook-url': string
  'webhook-secret'?: string
  'webhook-events'?: string[]

  stt: ProviderConfig | null
  tts: ProviderConfig | null
  /** Shared voice presets this flow points at (mock until the backend supports references). */
  stt_ref?: string | null
  tts_ref?: string | null

  kbs: string[]
  faces: { version?: string | null; expressions: { uuid: string; label: string; usage?: string }[]; transitions: { from: string; to: string; uuid: string; label: string }[] }
  vision_id: Record<string, unknown> | null
  running_vision_id: Record<string, unknown> | null
  integrations: string[]
  'web-actions': WebAction[]

  numbers: NumberDoc[]
  deliveries: Delivery[]

  /** Added on the way out, never saved: when its last session started, and its face. */
  lastAt?: string
  face?: AgentFace

  /** Runtime knobs (pre-fire, inactivity, process-type, …) — see lib/dashboard/knobs. */
  [knob: string]: unknown
}

export type Connection = { kind: 'number' | 'integration' | 'webhook' | 'web'; label: string }
/** The picture an agent shows as: its own face's preview. Agents without one get a nature tile (AgentPic). */
export type AgentFace = { src: string; type?: 'image' | 'video' }
export type FlowSummary = {
  key: string; name: string; createdAt?: string; source: Source
  sessions: number
  /** When the last session started (ISO), if any. */
  lastAt?: string
  minutes: number; connections: Connection[]
  /** Sessions in each of the last 14 spans of 24 hours, oldest first. */
  days: number[]
  face?: AgentFace
  /** What the agent is: a face on the web, a phone line, or voice only. */
  kind: 'avatar' | 'phone' | 'voice'
  /** The owner's name, for an admin looking at someone else's flow. */
  owner?: string
  error?: string
}

export type VoicePreset = { id: string; name: string; kind: 'stt' | 'tts'; config: ProviderConfig; used_by: string[] }
/** How a knowledge base's PDFs are cut into passages (backend limits: chunk_size 200 to 2000, overlap 0 to half of it). */
export type KbSettings = { chunk_size?: number; overlap?: number }
/** One PDF in a knowledge base, as the backend writes it to Neon (knowledge_documents). */
export type KbDocument = {
  id: string; filename: string; size: number; pages: number; chunks: number; images_skipped: number
  status: 'processing' | 'ready' | 'failed'; error?: string; settings: KbSettings
  metadata: Record<string, string | number | boolean | null>; created_at: string
}
export type KnowledgeBase = {
  id: string; name: string
  /** Embedding model, fixed for the base's life; empty means the service default. */
  model?: string
  settings: KbSettings
  documents: KbDocument[]
}
export type Avatar = { uuid: string; label: string; detector: 's3fd' | 'dwpose'; frames: number; fps: number; created_at: string; /** A short looping preview of the face, or a photo (see previewType). */ preview?: string; previewType?: 'image' | 'video'; /** Flows whose looks or smooth changes use it (Avatars page). */ usedBy?: { key: string; name: string }[]; /** Someone else's face, for an admin. */ owner?: string }
export type Integration = { id: string; kind: 'shopify'; name: string; status: 'connected' | 'error'; connected_at: string }

export type OwnedNumber = { phone_number: string; label?: string; added_at: string }

export type Account = {
  /** Numbers VoxioAgents has provisioned for this account. */
  numbers?: OwnedNumber[]
  name: string
  email: string
  apiKey: string
  apiKeyRotatedAt?: string
  voices: VoicePreset[]
  knowledge: KnowledgeBase[]
  avatars: Avatar[]
  integrations: Integration[]
}

export type Result<T = unknown> = { ok: true; data: T; note?: string } | { ok: false; reason: string }
