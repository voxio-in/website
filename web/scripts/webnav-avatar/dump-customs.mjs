// Writes the clinic web-nav customs with a face to argv[2] (for the base live test). No server is started.
import { createServer } from 'vite'
import { writeFileSync } from 'node:fs'
const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' })
try {
  const { buildWebActionCustoms } = await vite.ssrLoadModule('/src/server/voice/webActionCustoms.ts')
  const { webnavAvatarCustoms, participantsFor, withSttModel } = await vite.ssrLoadModule('/src/server/voice/webnavAvatar.ts')
  const base = buildWebActionCustoms('clinic', (await vite.ssrLoadModule('/src/lib/accents.ts')).DEFAULT_ACCENT, '')
  // argv[3] 'noface': the same customs without the face (stt model kept: the avatar server needs it)
  const face = process.argv[3] !== 'noface'
  const customs = face ? webnavAvatarCustoms(base) : { ...base, stt_id: withSttModel(base.stt_id) }
  writeFileSync(process.argv[2], JSON.stringify({ customs, participants: participantsFor(face) }))
  console.log('keys:', Object.keys(customs).join(', '))
} finally { await vite.close() }
