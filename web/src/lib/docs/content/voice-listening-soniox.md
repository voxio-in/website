Soniox follows a caller from Hindi to English and back inside one sentence, without being told. Choose it when your callers mix languages.

@talk
Caller: Mujhe Saturday ko appointment chahiye, around eleven.
Agent: Saturday, gyarah baje. Aapka naam?

## Set it

```js
stt: {
  service: "soniox",
  model: "stt-rt-v5",
  "language-hints": ["hi", "en"],
  "context-text": "Calls to a dental clinic in Pune.",
}
```

## Settings

@set model | Which model | `stt-rt-v5` or `stt-rt-v4` | required | `stt-rt-v5` is newer, and has the two end-of-speech settings below.
@set language-hints | Languages | a list of language codes | `["hi", "en"]` | The languages to expect.
Two or three is best. A long list makes it less sure.
@set language | One language | a language code | not used | A short way to write a list with one language.
@set language-hints-strict | Only these languages | `true` or `false` | `false` | Never write any other language.
Turn it on if it sometimes writes Urdu or Marathi when your callers speak Hindi.
@set keyterm | Boost words | a list of words | none | Names and words it should expect.
@set context-text | Context | text | none | One or two sentences about what people call for.
“Calls to a dental clinic in Pune about bookings and prices” helps it choose “crown” instead of “crowd”.
@set context-general | Facts about the call | a list of names and values | none | The same idea as short facts, such as the business type or the doctor’s name.
@set enable-endpoint-detection | Detect end of speech | `true` or `false` | `true` | Lets Soniox decide when a sentence is finished. Leave it on.
@set max-endpoint-delay-ms | Max end-of-speech delay | `500` to `3000` milliseconds | Soniox’s own value | The longest it may wait before saying the sentence is finished.
Lower makes the agent answer sooner. Higher is kinder to people who speak slowly.
@set endpoint-sensitivity | End-of-speech sensitivity | `-1` to `1` | Soniox’s own value | Above zero ends a turn sooner, below zero waits longer. `stt-rt-v5` only.
@set endpoint-latency-adjustment-level | Latency adjustment | `0` to `3` | Soniox’s own value | Higher is quicker but slightly less careful. `stt-rt-v5` only.
@set enable-speaker-diarization | Tell speakers apart | `true` or `false` | `false` | Marks each person when several share one microphone.
The labels can be kept out of your text. See [Hide speaker labels](voice-cleanup#remove_stt_tags).
@set max-speakers | Max speakers | a number | Soniox’s own value | How many people to expect. Only matters with the setting above.
@set enable-language-identification | Identify language | `true` or `false` | `false` | Writes down which language each part was in.

## Common mistakes

- **It writes English words in Hindi letters.** That is how it spells them in a Hindi sentence. If the agent then reads them strangely, turn on [Say English words in English](voice-cleanup#roman-english).
- **It waits too long after short answers.** Lower `max-endpoint-delay-ms` to `800`.
