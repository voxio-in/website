// Runtime settings callbot / voicebot read off the flow document
// (callbot/connection/services_.py, voicebot/connection/services_.py, dcs/voice_/config_.py).
// Behaviour, Voice and Avatar edit them; Customs overrides them per call.
// Settings that are objects on the document are described field by field, so
// the UI never shows JSON.

import type { Option } from './providers'

export type SubField = { key: string; label: string; kind: 'number' | 'text' | 'select'; unit?: string; min?: number; max?: number; step?: number; options?: Option[]; help?: string }

export type Knob = {
  key: string
  label: string
  kind: 'bool' | 'number' | 'slider' | 'select' | 'object'
  help?: string
  options?: Option[]
  /** (i) text per option, for selects. */
  optionInfo?: Record<string, string>
  fields?: SubField[]
  min?: number
  max?: number
  step?: number
  unit?: string
  default: unknown
  surface?: 'web' | 'phone'
  group: 'Pipeline' | 'Turn-taking' | 'Inactivity' | 'Listening' | 'Speaking' | 'Avatar'
  /** Only shown when this other knob is on. */
  requires?: string
  /** Only does something when another knob has this value; otherwise the row says why. */
  needs?: { key: string; value: string; why: string }
}

// Pre-fire and the grace tail are implemented only in the speech-native pipeline (tasks/speech_native).
const SPEECH_NATIVE = { key: 'process-type', value: 'speech-native', why: 'Works only when it listens to how you speak.' }

const INTERRUPT: Option[] = [
  { value: 'full', label: 'Stop and listen' },
  { value: 'no', label: 'Finish the sentence' },
  { value: 'duration', label: 'Finish the first moment, then listen' },
]

export const KNOBS: Knob[] = [
  { key: 'process-type', label: 'How it knows you’ve finished', help: 'Hover each option to compare.', kind: 'select', default: 'stt-native', group: 'Pipeline',
    options: [{ value: 'stt-native', label: 'Waits for your words' }, { value: 'speech-native', label: 'Listens to how you speak', hint: 'Faster' }],
    optionInfo: {
      'speech-native': 'Hears when you’ve finished from how you speak, so it answers sooner and can start early. Needed for Reply early.',
      'stt-native': 'Waits until your words are written out before answering. Steady, a little slower. The voice server’s default.',
    } },
  { key: 'warmup-agent', label: 'Warm up before the call', kind: 'bool', default: false, group: 'Pipeline', help: 'Makes the first reply faster.' },
  { key: 'roman-english', label: 'Say English words in English', kind: 'bool', default: false, group: 'Pipeline', help: 'For Hinglish agents: English words the AI wrote in Hindi letters (फीस, हॉस्टल) are read out as English (fees, hostel), so the voice pronounces them naturally. Only common English loanwords change.' },
  { key: 'first-chunk-fast', label: 'Speak the first words immediately', help: 'Start talking as soon as the first words are ready.', kind: 'bool', default: false, group: 'Pipeline' },

  { key: 'pre-fire', label: 'Reply early', kind: 'bool', default: false, group: 'Turn-taking', needs: SPEECH_NATIVE, help: 'Starts answering before the silence ends; undone if the caller keeps talking.' },
  { key: 'pre-fire-config', label: 'Early-reply window', help: 'How early the agent may start replying; it adapts between the shortest and longest.', kind: 'object', default: { min: 50, max: 5000, current: 100 }, group: 'Turn-taking', requires: 'pre-fire', needs: SPEECH_NATIVE,
    fields: [
      { key: 'current', label: 'Start at', kind: 'number', unit: 'ms', min: 0, step: 10 },
      { key: 'min', label: 'Shortest', kind: 'number', unit: 'ms', min: 0, step: 10 },
      { key: 'max', label: 'Longest', kind: 'number', unit: 'ms', min: 0, step: 100 },
    ] },
  { key: 'streaming-grace-ms', label: 'Hold the floor after replying', kind: 'number', unit: 'ms', min: 0, max: 5000, step: 50, default: 250, group: 'Turn-taking', needs: SPEECH_NATIVE, help: 'A late “uh” just after it finishes isn’t treated as you cutting in.' },
  { key: 'vad-threshold', label: 'Ignore background noise', kind: 'slider', min: 0, max: 1, step: 0.05, default: 0.5, surface: 'web', group: 'Turn-taking', help: 'Higher ignores more noise, but quiet speech too. Web calls only; phone calls filter noise on their own.' },

  // Push-to-talk (voicebot PTT : dcs/voice_/config_.py ptt_*). The voice server turns Reply early off and waits for
  // your words while it is on; the SDK shows a Hold to talk button and binds Space.
  { key: 'push-to-talk', label: 'Hold to talk', kind: 'bool', default: false, surface: 'web', group: 'Turn-taking', help: 'The caller holds a button (or Space) while talking and lets go to send. Pauses and background noise never end their turn, and pressing cuts the agent off. Reply early is off while this is on.' },
  { key: 'ptt-pre-roll-ms', label: 'Keep words just before the press', kind: 'number', unit: 'ms', min: 0, max: 1000, step: 50, default: 300, surface: 'web', group: 'Turn-taking', requires: 'push-to-talk', help: 'People start talking as they press; this much of what came just before still counts.' },
  { key: 'ptt-post-roll-ms', label: 'Keep listening after letting go', kind: 'number', unit: 'ms', min: 0, max: 1000, step: 50, default: 250, surface: 'web', group: 'Turn-taking', requires: 'push-to-talk', help: 'People let go while finishing the last word; this keeps it.' },
  { key: 'ptt-release-grace-ms', label: 'Wait for the last words', kind: 'number', unit: 'ms', min: 0, max: 2000, step: 50, default: 400, surface: 'web', group: 'Turn-taking', requires: 'push-to-talk', help: 'Time for the last words to be written out before it answers. Lower answers sooner but may miss them.' },
  { key: 'ptt-max-hold-s', label: 'Longest hold', kind: 'number', unit: 'seconds', min: 0, max: 600, step: 10, default: 120, surface: 'web', group: 'Turn-taking', requires: 'push-to-talk', help: 'Lets go on its own after this long, in case the key-up never arrives. 0 for no limit.' },

  { key: 'inactivity', label: 'Nudge when the caller goes quiet', help: 'Say something if the caller goes quiet.', kind: 'bool', default: false, group: 'Inactivity' },
  { key: 'inactivity-metadata', label: 'Nudge', help: 'What the agent says, and how often.', kind: 'object', group: 'Inactivity', requires: 'inactivity',
    default: { 'time-period': 8, 'max-times': 3, 'inactivity-type': 'static', message: 'Are you still there?', 'interruption-type': 'full', 'interruption-metadata': {} },
    fields: [
      { key: 'message', label: 'What to say', kind: 'text' },
      // Seconds: the inactivity monitor compares it with time.time() (tasks/inactivity_monitor).
      { key: 'time-period', label: 'After this much quiet', kind: 'number', unit: 'seconds', min: 2, max: 120, step: 1, help: 'Seconds of quiet before it speaks. People pause to think, so keep it above a few seconds.' },
      { key: 'max-times', label: 'At most', kind: 'number', unit: 'times', min: 1, step: 1 },
      { key: 'interruption-type', label: 'If the caller talks over it', kind: 'select', options: INTERRUPT },
    ] },

  { key: 'voice-isolation', label: 'Background noise suppression', help: 'Removes background noise from the caller’s audio.', kind: 'slider', min: 0, max: 1, step: 0.05, default: 0, group: 'Listening' },

  { key: 'remove_tts_tags', label: 'Hide voice cues in text', kind: 'bool', default: false, group: 'Speaking', help: 'Cues like [sad] or <|...|> are still performed by the voice, but removed from the text sent to the page and your webhook.' },
  { key: 'remove_stt_tags', label: 'Hide speaker labels in text', kind: 'bool', default: false, group: 'Listening', help: 'Labels like <speaker_1> or [noise] are removed from the caller’s words sent to the page and your webhook.' },
  { key: 'grain-voice', label: 'Natural texture', kind: 'bool', default: true, group: 'Speaking', help: 'Adds a faint grain so the voice sounds less synthetic.' },
  { key: 'grain-level', label: 'Texture strength', help: 'How strong the texture is.', kind: 'slider', min: 0, max: 0.15, step: 0.005, default: 0.025, group: 'Speaking', requires: 'grain-voice' },

  // Web navigation: what she says around a page she opens (voicebot session_.py _talk_while_loading). Said exactly as written.
  { key: 'page-loading', label: 'While a page loads', help: 'What she says while a page she opened is still loading. Leave the text empty to say nothing.', kind: 'object', surface: 'web', group: 'Speaking',
    default: { text: 'The page is loading.', after: 3, repeat: 0, max: 8 },
    fields: [
      { key: 'text', label: 'What to say', kind: 'text' },
      { key: 'after', label: 'Say it after', kind: 'number', unit: 'seconds', min: 0, max: 60, step: 0.5, help: 'Seconds after she leaves the old page, if the new one hasn’t loaded by then.' },
      { key: 'repeat', label: 'Say it again every', kind: 'number', unit: 'seconds', min: 0, max: 60, step: 0.5, help: '0 says it once.' },
      { key: 'max', label: 'Stop waiting after', kind: 'number', unit: 'seconds', min: 1, max: 60, step: 0.5, help: 'Then she reads what the page has shown so far.' },
    ] },
  { key: 'page-reading', label: 'When the page has loaded', help: 'What she says as she starts reading the page she opened. Leave it empty to say nothing.', kind: 'object', surface: 'web', group: 'Speaking',
    default: { text: 'Let me read the page.' },
    fields: [{ key: 'text', label: 'What to say', kind: 'text' }] },

  { key: 'lipsync-model', label: 'Lip-sync', kind: 'select', default: 'wav2lip', surface: 'web', group: 'Avatar',
    options: [{ value: 'wav2lip', label: 'Standard' }, { value: 'musetalk', label: 'Detailed' }], help: 'Must match how the faces were prepared.' },
  { key: 'lipsync-quality', label: 'Lip-sync quality', help: 'Higher looks sharper.', kind: 'select', default: 'medium', surface: 'web', group: 'Avatar',
    options: [{ value: 'low', label: 'Low' }, { value: 'medium', label: 'Medium' }, { value: 'high', label: 'High' }] },
]

export const BEHAVIOUR_GROUPS = ['Pipeline', 'Turn-taking', 'Inactivity'] as const
export const knobsIn = (g: Knob['group']) => KNOBS.filter((k) => k.group === g)

