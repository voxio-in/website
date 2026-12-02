// Packs each scenario's hand-written caller.md and scorer.md into its workflow JSON (the engine's node layout,
// same as the AU caller files). No content is generated here: the prompts are the .md files, verbatim.
// node docs/workflows/roche/pack.mjs
import fs from 'node:fs'
import path from 'node:path'

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))
const FALLBACK = { nz: 'Sorry, you cut out there. Can you say that again?', india: 'Sorry, the line is not clear. Can you please repeat?', thailand: 'Sorry, can you say again please?' }
const words = ['yes', 'yeah', 'yep', 'okay', 'ok', 'mm-hmm', 'uh-huh', 'right', 'i see', 'got it', 'sure', 'alright', 'all right', 'mhm', 'hmm', 'mm', 'no worries', 'cheers', 'sweet', 'correct', 'ka', 'krub', 'khrap', 'haan', 'achha', 'theek hai']
const IGNORE = [...new Set(words.flatMap((w) => [w, w[0].toUpperCase() + w.slice(1)]))].flatMap((w) => [w, `${w}.`, `${w},`])
const SKILLS = ['structured_troubleshooting', 'triage_and_impact', 'technical_accuracy', 'ownership_and_expectations', 'customer_handling', 'identification_and_call_control']
const UI = { positions: { llm: { x: 848, y: 462 }, input1: { x: 171, y: 181 }, feedback: { x: 1656, y: 188 }, feedbacko: { x: 2060, y: 40 }, response1: { x: 1252, y: 462 }, reset_frame: { x: 1656, y: 462 }, transcription1: { x: 848, y: 139 }, judge_if_diagnosis_is_ended: { x: 1252, y: 112 } }, edgeStyle: 'step' }

for (const dir of fs.readdirSync(HERE).filter((d) => /^S\d_/.test(d) && fs.existsSync(path.join(HERE, d, 'scorer.md'))).sort()) {
  const caller = fs.readFileSync(path.join(HERE, dir, 'caller.md'), 'utf8').trim()
  const scorer = fs.readFileSync(path.join(HERE, dir, 'scorer.md'), 'utf8').trim()
  const market = dir.split('_')[1]
  const wf = {
    variables: {
      frame: { type: 'str', default: 'main' }, mood: { type: 'str', default: 'calm' }, speak: { type: 'str' }, movement: { type: 'list', default: [] },
      user_input: { type: 'str' }, end_diagnosis: { type: 'str' },
      stress_level: { type: 'str', default: 'frustrated' }, difficulty: { type: 'str', default: 'medium' },
      score_weights: { type: 'str', value: 'structured_troubleshooting 25, triage_and_impact 20, technical_accuracy 15, ownership_and_expectations 15, customer_handling 15, identification_and_call_control 10' },
      pass_mark: { type: 'int', value: 70 },
      feedback: { type: 'str' }, score: { type: 'float' }, total: { type: 'int' }, passed: { type: 'str', default: '' },
      compliance_serial_and_case: { type: 'str', default: '' }, compliance_official_steps: { type: 'str', default: '' }, compliance_reason: { type: 'str', default: '' }, ...Object.fromEntries(SKILLS.map((k) => [`skill_${k}`, { type: 'int', default: 0 }])), outcome: { type: 'str', default: '' },
      feedback_conversation_history: { type: 'list', default: [] }, diagnosis_conversation_history: { type: 'list', default: [] },
    },
    start_node: 'input1',
    nodes: {
      llm: {
        type: 'llm',
        parameters: {
          model: 'google/gemini-3.1-flash-lite', emotion: false, service: 'openrouter', summariser: false, emotion_tts: 'eleven_v3', history_key: 'diagnosis_conversation_history',
          system_prompt: caller,
          input_variables: {
            user_input: { type: 'str', description: 'What the support agent (trainee) just said.' },
            stress_level: { type: 'str', description: 'Session setting: calm, frustrated or escalating.' },
            difficulty: { type: 'str', description: 'Session setting: easy, medium or hard.' },
          },
          llm_return_type: {
            speak: { type: 'str', description: "The customer's spoken reply." },
            mood: { type: 'str', description: 'calm, frustrated or escalating, after this reply.' },
            frame: { type: 'str', description: 'One of "main" or "worried". Mostly "main".' },
            movement: { type: 'list', description: 'Always an empty array for now.' },
            end_diagnosis: { type: 'str', description: '"yes" only on the closing line of the call, otherwise "no".' },
          },
          prompt_template: 'base_llm',
        },
        next: ['response1', 'judge_if_diagnosis_is_ended'],
      },
      input1: { type: 'input', parameters: { input_variables: { user_input: 'str' } }, next: ['llm', 'transcription1'] },
      feedback: {
        type: 'llm',
        parameters: {
          model: 'openai/gpt-oss-120b', service: 'groq', summariser: false, history_key: 'feedback_conversation_history',
          system_prompt: scorer,
          input_variables: {
            diagnosis_conversation_history: { type: 'list', description: 'The call record.' },
            score_weights: { type: 'str', description: 'Skill weights out of 100.' },
            pass_mark: { type: 'int', description: 'Pass mark out of 100.' },
            stress_level: { type: 'str', description: 'Session setting used for the call.' },
            difficulty: { type: 'str', description: 'Session setting used for the call.' },
          },
          llm_return_type: {
            feedback: { type: 'str', description: 'English feedback in the specified format.' },
            score: { type: 'float', description: 'Total / 100, between 0 and 1.' },
            total: { type: 'int', description: 'Weighted total out of 100.' },
            passed: { type: 'str', description: '"yes" if both compliance checks pass and total >= pass mark, else "no".' },
            compliance_serial_and_case: { type: 'str', description: 'Compliance check 1: pass or fail.' },
            compliance_official_steps: { type: 'str', description: 'Compliance check 2: pass or fail.' },
            compliance_reason: { type: 'str', description: 'What failed and the line, or empty.' },
            ...Object.fromEntries(SKILLS.map((k) => [`skill_${k}`, { type: 'int', description: `${k.replace(/_/g, ' ')}, 1-5.` }])),
            outcome: { type: 'str', description: 'resolved, escalated, or unresolved.' },
          },
          prompt_template: 'base_llm',
        },
        next: ['feedbacko'],
      },
      feedbacko: { type: 'out', parameters: { variables: ['feedback', 'score', 'total', 'passed', 'compliance_serial_and_case', 'compliance_official_steps', 'compliance_reason', ...SKILLS.map((k) => `skill_${k}`), 'outcome'], interruption_type: 'no', interruption_metadata: {} } },
      response1: { type: 'out', parameters: { variables: ['speak', 'mood', 'frame', 'end_diagnosis', 'movement'], interruption_type: 'full', interruption_metadata: { 'ignore-words': IGNORE } }, next: 'reset_frame' },
      reset_frame: { type: 'out', parameters: { out_dict: { frame: 'main' }, interruption_type: 'no', interruption_metadata: {} } },
      transcription1: { type: 'out', parameters: { variables: ['user_input'], interruption_type: 'no', interruption_metadata: {} } },
      judge_if_diagnosis_is_ended: { type: 'conditional', parameters: { mappings: { no: 'input1', yes: 'feedback', default: 'input1' }, input_variables: { end_diagnosis: {} } } },
    },
    ui: UI,
    fallback_speech: FALLBACK[market],
  }
  const out = path.join(HERE, `roche_${dir}.json`)
  fs.writeFileSync(out, JSON.stringify(wf, null, 1))
  console.log(`${path.basename(out).padEnd(36)} caller ${String(caller.length).padStart(6)}  scorer ${String(scorer.length).padStart(6)}`)
}
