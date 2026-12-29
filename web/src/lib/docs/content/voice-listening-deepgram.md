Deepgram Nova is quick and steady, and it knows many accents of English. It is a good first choice for a phone line in English.

## Set it

In the dashboard, choose **Listening**, then **Deepgram**, and a Nova model. In code:

```js
stt: {
  service: "deepgram-streaming",
  model: "nova-3",
  language: "en-IN",
  endpointing: 300,
  keyterm: ["Sunrise Dental"],
}
```

## Settings

@set model | Which model | `nova-3`, `nova-3-medical`, `nova-2` or `nova-2-phonecall` | required | `nova-3` is the newest and suits most calls.
`nova-3-medical` knows medicines and body parts. `nova-2-phonecall` was made for phone sound.
@choices stt deepgram-streaming model
@set language | Language | a language code | `en-IN` | What your callers speak.
`multi` follows callers who switch between languages.
@choices stt deepgram-streaming language
@set keyterm | Boost words | a list of words | none | Names and words it should expect. See [Words it should never mishear](voice-listening#words-it-should-never-mishear).
@set endpointing | End-of-speech silence | milliseconds | `300` | How long a pause must be before a sentence counts as finished.
`300` is about a third of a second. Raise it to `500` if people are cut off while they think. Every step up also makes the agent a little slower to answer.
@set utterance-end-ms | Utterance end | milliseconds, at least `1000` | off | A second check, for noisy lines.
With a lot of noise there may never be real silence. This looks at the gap between words instead.
@set smart-format | Smart formatting | `true` or `false` | `false` | Writes dates, prices and phone numbers the way people read them.
@set punctuate | Punctuation | `true` or `false` | the model’s own way | Adds commas, full stops and question marks.
@set numerals | Numbers as digits | `true` or `false` | `false` | Writes “nine eight seven” as `987`. Turn it on when callers give phone or order numbers.
@set profanity-filter | Filter profanity | `true` or `false` | `false` | Replaces swear words in the text.
@set redact | Hide private details | a list, such as `["pci", "ssn"]` | none | Removes card numbers and similar details from the text.
The AI won’t see them either, so don’t use it if the agent needs the number.
@set diarize | Tell speakers apart | `true` or `false` | `false` | Marks who is speaking when several people share one line.
@set interim-results | Live partial results | `true` or `false` | `true` | Sends words while the person is still talking.
Leave it on. Interruptions depend on it.
@set vad-events | Speech-start events | `true` or `false` | `false` | Tells VoxioAgents the moment speech begins. Leave it as it is.

## Common mistakes

- **A caller reads a long number and is cut off after five digits.** Raise `endpointing` to `600`.
- **Setting from the Flux page.** `eot-threshold` and its friends only work with [Flux](voice-listening-deepgram-flux) models.
