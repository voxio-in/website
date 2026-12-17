Soniox voices speak many languages and can be told how to sound, such as calm or cheerful. Choose it when callers change language in the middle of a call.

## Set it

```js
tts: { service: "soniox", model: "tts-rt-v2", voice: "YOUR_VOICE", language: "en" }
```

## Settings

@set model | Which model | `tts-rt-v2` | `tts-rt-v2` | This version understands emotion cues.
@choices tts soniox model
@set voice | Voice | a voice’s name | required | Who speaks.
@choices tts soniox voice
@set language | Language | a language code | `en` | The language it reads.
@choices tts soniox language
@set speed | Speed | `0.7` to `1.3` | `1` | `1` is normal.
@set reduce-silence | Shorter pauses | `true` or `false` | `false` | Takes out long gaps between sentences.
@set audio-tag | Delivery | a word in square brackets | none | How the voice should sound for the whole call, such as `[calm]` or `[excited]`.
It is put before every sentence. Write it in English, also when the voice speaks Hindi.
For a mood that changes with what is said, use [Emotion in the voice](voice-emotion) instead.
