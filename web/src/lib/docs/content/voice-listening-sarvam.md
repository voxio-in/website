Sarvam is trained on Indian languages and the way people speak them, including on noisy phone lines.

## Set it

```js
stt: { service: "sarvam", model: "saaras:v3", language: "ta-IN", mode: "transcribe" }
```

## Settings

@set model | Which model | `saaras:v3` or `saaras:v4` | required | The version. `saaras:v3` is the usual one.
@choices stt sarvam model
@set language | Language | a language code | `hi-IN` | What your callers speak. `unknown` lets it find out by itself.
Setting it is quicker and safer than `unknown`.
@choices stt sarvam language
@set mode | Output | one of five | `transcribe` | How the words are written down.

| Value | For the sentence “मुझे appointment चाहिए” it writes |
|---|---|
| `transcribe` | Normal text in the language spoken |
| `codemix` | Hindi in Hindi letters, English words in English letters |
| `translit` | Everything in English letters: “mujhe appointment chahiye” |
| `translate` | English: “I need an appointment” |
| `verbatim` | Every word exactly as said, with the “um”s |

If callers mix Hindi and English, try `codemix`. With `translate`, the AI no longer knows which language the caller used.
@set high-vad-sensitivity | Hear quiet speakers | `true` or `false` | `false` | Notices soft voices, and more background noise too.
@set positive-speech-threshold | Speech threshold | `0` to `1` | `0.7` | How sure it must be that a sound is speech. Higher ignores more noise.
@set negative-speech-threshold | Silence threshold | `0` to `1` | `0.45` | Below this, the sound counts as silence. Keep it lower than the speech threshold.
@set vad-signals | Start and end signals | `true` or `false` | `true` | Tells VoxioAgents when speech starts and stops. Leave it on, because turns depend on it.

## Common mistakes

- **Boost words do nothing.** Sarvam does not use `keyterm`. Put important names in the AI’s instructions, so it can guess what was meant.
