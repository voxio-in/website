// The workflow of everyone in Home's house. Two steps for each thing the visitor says:
//   judge: reads only the visitor's line, moves the person's mood and picks the clip they play;
//   <who>: acts that mood in their own words, spoken as they are written.
// Someone new is a file next to this one (see sarah.mjs) and a line in HOME in src/server/voice/avatarFlows.ts.
import fs from 'node:fs'

/** Who they are: the same persona the 3D avatar page uses, unless `file` names another. */
export const personaOf = (who, file = 'persona') => fs.readFileSync(new URL(`../../src/server/voice/prompts/roleplays/${who}/${file}.md`, import.meta.url), 'utf8').trim()
const cap = (s) => s[0].toUpperCase() + s.slice(1)
const str = (description) => ({ type: 'str', description })
const llm = (model, max_tokens, effort) => ({
  service: 'bedrock',
  model,
  llm_options: { max_tokens, prompt_cache: true, stop_sequences: [], thinking: false, effort, region: 'ap-south-1' },
  prompt_template: 'base_llm',
  summariser: false,
  emotion: false,
})

const HAIKU = llm('global.anthropic.claude-haiku-5-5', 300, 'low')

const either = (all) => all.slice(0, -1).map((k) => `"${k}"`).join(', ') + ` or "${all.at(-1)}"`

/** `moods`: the first is where they start. `clips`: `main` first, then their movements. `quiet`: said when the visitor stays silent. */
export const person = ({ who, name, his, clips, judge, act, kinds, moods, visitor, tts, quiet }) => ({
  name: `Home: ${name}`,
  workflow: {
    variables: {
      user_input: { type: 'str' },
      speak: { type: 'str', default: '' },
      frame: { type: 'str', default: 'main' },
      kind: { type: 'str', default: 'plain' },
      mood: { type: 'str', default: moods[0] },
      good_lines: { type: 'int', default: 0 },
      end: { type: 'str', default: 'no' },
      conversation_history: { type: 'list', default: [] },
    },
    start_node: 'ask_for_input',
    nodes: {
      ask_for_input: { type: 'input', parameters: { input_variables: { user_input: 'str' } }, next: ['judge', 'transcription'] },
      transcription: { type: 'out', parameters: { input_variables: {}, variables: ['user_input'] }, next: [] },
      judge: {
        type: 'llm',
        parameters: {
          ...HAIKU,
          system_prompt: judge,
          input_variables: {
            user_input: str("The visitor's latest line: the only thing you judge."),
            speak: str(`${name}'s last answer, for context only.`),
            mood: str(`${cap(his)} mood before this line.`),
            good_lines: { type: 'int', description: 'Good lines counted before this one.' },
            frame: str(`The clip ${his === 'her' ? 'she' : 'he'} played last time.`),
          },
          llm_return_type: {
            kind: str(`What the latest line was: ${either(kinds)}.`),
            good_lines: { type: 'int', description: 'Good lines counted, with this one.' },
            mood: str(`${cap(his)} mood now: ${either(moods)}.`),
            frame: str(`The clip for this turn: ${either(Object.keys(clips))}.`),
          },
        },
        next: 'moves',
      },
      // They rest by themselves. Sending "main" would play one more whole resting loop and hold up the next movement.
      moves: { type: 'conditional', parameters: { input_variables: { frame: 'str' }, mappings: Object.fromEntries(Object.keys(clips).map((c) => [c, c === 'main' ? who : 'react'])) }, next: [] },
      // The clip leaves as soon as the line is judged: they react first, then speak.
      react: { type: 'out', parameters: { input_variables: {}, variables: ['frame', 'mood'] }, next: who },
      [who]: {
        type: 'llm-streaming',
        parameters: {
          ...HAIKU,
          system_prompt: act,
          input_variables: {
            user_input: str(`What ${visitor} just said.`),
            mood: str('Your mood this turn, already decided.'),
            frame: str('Your clip this turn, already decided.'),
          },
          history_key: 'conversation_history',
          llm_return_type: {
            speak: str('Your next spoken line: one to three short sentences, plain text, numbers as words.'),
            end: str('Exactly "yes" when the talk is over (see WHEN IT ENDS), otherwise exactly "no".'),
          },
        },
        next: ['response', 'is_over'],
      },
      response: { type: 'out', parameters: { input_variables: {}, variables: ['speak'] }, next: [] },
      is_over: { type: 'conditional', parameters: { input_variables: { end: 'str' }, mappings: { yes: 'goodbye', no: 'ask_for_input' } }, next: [] },
      goodbye: { type: 'out', parameters: { input_variables: {}, out_dict: { end: true } }, next: [] },
    },
  },
  stt: { service: 'soniox', model: 'stt-rt-v4', 'language-hints': ['en'], 'language-hints-strict': true, 'enable-speaker-diarization': true },
  tts,
  // If the visitor pauses and carries on, the early answer is taken back and the whole of it is heard.
  processType: 'speech-native',
  runtime: {
    'warmup-agent': true,
    'lipsync-quality': 'low',
    'pre-fire': true,
    'pre-fire-config': { min: 500, max: 1200, current: 800 },
    'turn-guard': { enabled: true },
    inactivity: true,
    'inactivity-metadata': { 'time-period': 1000, 'max-times': 3, 'inactivity-type': 'static', message: quiet, 'interruption-type': 'full', 'interruption-metadata': {} },
  },
})
