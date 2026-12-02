// Web navigation with a face: checks the pure pieces (docs/WEB_NAV_AVATAR_PLAN.md § Tests).
//   node --experimental-strip-types scripts/webnav-avatar/test-customs.mts
import { withSttModel, isWebnavFaceDemo, participantsFor, webnavAvatarCustoms, webnavFaceDemo, webnavFaces } from '../../src/server/voice/webnavAvatar.ts'

let failed = 0
const check = (name: string, ok: boolean, got?: unknown) => {
  if (!ok) failed++
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` — got ${JSON.stringify(got)}`}`)
}

// A web-nav customs shape (keys from buildWebActionCustoms)
const base = { 'warmup-agent': true, 'process-type': 'speech-native', 'streaming-grace-ms': 2500, agent_id: { workflow: { nodes: { greeting: {} } } }, webhook: 'x' }
const withFace = webnavAvatarCustoms(base)

check('keeps every web-nav key unchanged', Object.entries(base).every(([k, v]) => (withFace as any)[k] === v))
check('soniox stt gets a model', (webnavAvatarCustoms({ stt_id: { service: 'soniox' } }) as any).stt_id.model === 'stt-rt-v4')
check('deepgram stt gets a model', (withSttModel({ service: 'deepgram-streaming', 'model-name': 'nova-3' }) as any).model === 'nova-3')
check('an stt model already set is kept', (withSttModel({ service: 'soniox', model: 'x' }) as any).model === 'x')
check('adds wav2lip', withFace['lipsync-model'] === 'wav2lip', withFace['lipsync-model'])
check('low quality', withFace['lipsync-quality'] === 'low', withFace['lipsync-quality'])
check('no startup tuning in the base test', !('lipsync-voice-first' in withFace))
check('one main face', withFace.faces.length === 1 && withFace.faces[0]!.label === 'main', withFace.faces)
check('face uuid looks like a uuid', /^[0-9a-f-]{36}$/.test(withFace.faces[0]!.uuid), withFace.faces[0]!.uuid)
check('face override', webnavAvatarCustoms(base, 'abc').faces[0]!.uuid === 'abc')
check('does not mutate the base', !('faces' in base))
check('env override', (() => { process.env.WEBNAV_FACE_UUID = 'from-env'; const u = webnavFaces()[0]!.uuid; delete process.env.WEBNAV_FACE_UUID; return u === 'from-env' })())

// The graph: the SDK's wantsAgentVideo rule (a non-AI participant gets video from the AI)
const wants = (g: ReturnType<typeof participantsFor>) =>
  g.participants.some((p) => p.name !== g.ai_participant && p.connections.some((c) => c.name === g.ai_participant && c.video))
check('graph with face asks for agent video', wants(participantsFor(true)))
check('graph without face has no video', !wants(participantsFor(false)))

// The proxy marker
check('face demo id', webnavFaceDemo('wa-clinic') === 'wa-clinic:face')
check('proxy allows wa-…:face', isWebnavFaceDemo('wa-clinic:face'))
check('proxy refuses plain web nav', !isWebnavFaceDemo('wa-clinic'))
check('proxy refuses other ids', !isWebnavFaceDemo('jl:face') && !isWebnavFaceDemo('wa-clinic:face:x'))

console.log(failed ? `${failed} failed` : 'all passed')
process.exit(failed ? 1 : 0)
