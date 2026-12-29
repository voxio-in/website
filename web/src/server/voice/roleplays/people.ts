// People who run on one written persona, one face and one voice. Someone new is a row here, a persona
// in prompts/roleplays and an entry in lib/demos.ts. The page opens on a picture of them (SitDown, Doors),
// so `face` must stay the clip whose first frame that picture is.

import { accentSpeech, elevenlabs, type AccentId } from '#/lib/accents'
import { md } from '../prompts/render'
import rahim from '../prompts/roleplays/rahim/persona.md?raw'
import sarah from '../prompts/roleplays/sarah/persona.md?raw'
import { buildVoiceCustoms, roleplayWebhook, sttForAccent } from './shared'

const PEOPLE = {
  sr: { name: 'Sarah', persona: sarah, face: 'b0d621e4-f66b-4742-87aa-0bca1f9ec1a8', rests: 'guarded, arms crossed', voice: '6qpxBH5KUSDb40bij36w', quiet: 'So? Are you going to say something?' },
  sv: { name: 'Mr Rahim', persona: rahim, face: '33005b42-59d0-4d56-a3d8-0b1efff8c0c7', rests: 'beside the tank, a little impatient', voice: 'pNInz6obpgDQGcFmaJgB', quiet: 'Hello? My crew is waiting.' },
} as const

export const buildPersonCustoms = (id: keyof typeof PEOPLE) => (_userName: string, accent?: AccentId) => {
  const who = PEOPLE[id]
  return {
    'warmup-agent': true,
    'process-type': 'stt-native',
    faces: [{ uuid: who.face, label: 'main', usage: `the only face: ${who.rests}` }],
    agent_id: {
      workflow: {
        nodes: {
          ask_for_input: { type: 'input', parameters: { input_variables: { user_input: 'str' } }, next: 'transcription' },
          transcription: { type: 'out', parameters: { variables: ['user_input'], interruption_type: 'no', interruption_metadata: {} }, next: 'llm' },
          llm: {
            type: 'llm',
            parameters: {
              input_variables: { user_input: { type: 'str', description: `What the person just said to ${who.name}.` } },
              prompt_template: 'base_llm',
              system_prompt: `${md(who.persona)}\n\n${accentSpeech(accent)}`,
              service: 'openrouter',
              model: 'google/gemini-3.1-flash-lite-preview',
              history_key: 'conversation_history',
              emotion: false,
              llm_return_type: {
                speak: { type: 'str', description: `${who.name}’s next spoken line: one to three short sentences, plain text, numbers as words.` },
                end: { type: 'str', description: 'Exactly "yes" when the talk is over, otherwise exactly "no".' },
              },
            },
            next: ['response', 'judge_end'],
          },
          response: { type: 'out', parameters: { variables: ['speak', 'end'], interruption_type: 'no', interruption_metadata: {} } },
          judge_end: { type: 'conditional', parameters: { input_variables: { end: {} }, mappings: { yes: 'goodbye', no: 'ask_for_input' } } },
          goodbye: { type: 'out', parameters: { variables: ['end'], interruption_type: 'no', interruption_metadata: {} } },
        },
        variables: {
          user_input: { type: 'str' },
          conversation_history: { type: 'list', default: [] },
          speak: { type: 'str' },
          end: { type: 'str', default: 'no' },
          node_type: { type: 'str' },
        },
        start_node: 'ask_for_input',
      },
      'webhook-url': roleplayWebhook(),
    },
    ...buildVoiceCustoms({ accent, preFire: false, inactivityMessage: who.quiet }),
    // Their own voice, whatever accent the visitor picked.
    tts_id: elevenlabs(who.voice),
    stt_id: sttForAccent(accent),
  }
}
