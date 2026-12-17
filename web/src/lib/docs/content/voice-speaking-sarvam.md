Sarvam’s voices speak Indian languages the way they are spoken at home, and read mixed Hindi and English without stumbling.

## Set it

```js
tts: { service: "sarvam", model: "bulbul:v3", voice: "priya", language: "hi-IN", pace: 1.05 }
```

## Settings

@set model | Which model | `bulbul:v3` or `bulbul:v2` | required | `bulbul:v3` is newer and sounds better.
Each model has its own voices. If you change the model, choose the voice again.
@set voice | Voice | a voice’s name | `priya` | Who speaks. Listen to them in the dashboard.
@choices tts sarvam voice
@set language | Language | a language code | `hi-IN` | The language it reads. English words inside a Hindi sentence are fine.
@choices tts sarvam language
@set pace | Speed | a number | `1` | `1` is normal. `1.1` is brisk, `0.9` is calm.
@set pitch | Pitch | a number | `0` | Higher or lower voice. Only `bulbul:v2` uses it.
@set loudness | Loudness | a number | `1` | Louder or softer. Only `bulbul:v2` uses it.
@set enable-preprocessing | Read numbers and dates properly | `true` or `false` | `false` | Turns things like “₹500” into words before speaking. Only `bulbul:v2` uses it.
@set dictionary-id | Your own pronunciations | an id from Sarvam | none | Use a pronunciation list you made in your Sarvam account. Only `bulbul:v3` uses it.
@set min-buffer-size | Letters to collect first | a number | Sarvam’s own value | How much text it waits for before it starts.
Lower starts sooner and can sound choppy. You rarely need this.
@set max-chunk-length | Longest piece | a number | Sarvam’s own value | The longest text it reads in one go. You rarely need this.

## Common mistakes

- **“This voice isn’t available.”** The voice belongs to the other model. Choose again after changing `model`.
