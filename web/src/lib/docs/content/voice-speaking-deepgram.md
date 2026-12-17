Deepgram Aura voices begin speaking very quickly, and suit short, clear answers in English.

## Set it

The voice is part of the model’s name:

```js
tts: { service: "deepgram", model: "aura-2-thalia-en", speed: 1.05 }
```

## Settings

@set model | Voice | a model’s name | required | Each name is one voice in one language.
@choices tts deepgram model
@set speed | Speed | `0.7` to `1.5` | `1` | `1` is normal. Works with voices whose name begins with `aura`.

There is no separate voice or language setting. To change either, choose another model.
