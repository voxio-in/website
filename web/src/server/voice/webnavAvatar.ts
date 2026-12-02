// Web navigation with a face (docs/WEB_NAV_AVATAR_PLAN.md): the same web-nav
// customs, plus what the avatar voicebot needs to render a talking face.
// Pure, so scripts/webnav-avatar/test-customs.mts can check it.

/* PLACEHOLDER until a web-nav host face is made: Jeremy's "main" face (an
   existing, prepared wav2lip face). WEBNAV_FACE_UUID overrides it. */
const PLACEHOLDER_FACE = 'e3ec3023-7b7c-4559-8c21-ff4db0264bab'

export function webnavFaces(uuid = process.env.WEBNAV_FACE_UUID || PLACEHOLDER_FACE) {
  return [{ uuid, label: 'main', usage: 'The host. Held for the whole call.' }]
}

/** Who sends what to whom. `video` turns the agent's face on (the server builds lipsync from this). */
export function participantsFor(video: boolean) {
  return {
    ai_participant: 'ai',
    participants: [
      { name: 'user', connections: [{ name: 'ai', video, audio: true }] },
      { name: 'ai', connections: [{ name: 'user', video, audio: true }] },
    ],
  }
}

/** The web-nav customs with a face. Every web-nav key is kept; only the avatar keys are added. */
/* The avatar voicebot refuses an stt config without `model` (422 "The stt config for 'soniox' is missing
   'model'"). The website's configs leave it out, so the face path fills it in; other demos are untouched. */
const STT_MODEL: Record<string, string> = { soniox: 'stt-rt-v4', 'deepgram-streaming': 'nova-3' }

export function withSttModel(stt: unknown) {
  if (!stt || typeof stt !== 'object') return stt
  const s = stt as Record<string, unknown>
  if (s.model) return s
  const model = STT_MODEL[String(s.service)] ?? (typeof s['model-name'] === 'string' ? s['model-name'] : undefined)
  return model ? { ...s, model } : s
}

export function webnavAvatarCustoms<T extends Record<string, unknown>>(base: T, faceUuid?: string) {
  return {
    ...base,
    ...('stt_id' in base ? { stt_id: withSttModel(base.stt_id) } : {}),
    'lipsync-model': 'wav2lip',
    'lipsync-quality': 'low',
    faces: webnavFaces(faceUuid),
  }
}

/** The room-session `demo` of a web-nav session with a face, and the check the rtc proxy uses. */
export const webnavFaceDemo = (id: string) => `${id}:face`
export const isWebnavFaceDemo = (demo: string) => /^wa-[a-z]+:face$/.test(demo)
