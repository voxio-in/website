Google’s voices cover many languages, so one agent can serve several countries with a similar voice.

## Set it

```js
tts: { service: "google", name: "Kore", language: "en-IN", gender: "female" }
```

## Settings

@set name | Voice | a voice’s name | required | The short name, such as `Kore`, or the full one, such as `en-IN-Chirp3-HD-Kore`.
@set language | Language | a language code | `en-IN` | The language and accent.
@choices tts google language
@set gender | Gender | `female` or `male` | `female` | It must match the voice you chose.
@set speaking-rate | Speed | a number near `1` | `1` | `1` is normal.

The setting is called `name` here, not `voice` as in the other providers. Pitch and volume can’t be changed with Google’s live voices.
