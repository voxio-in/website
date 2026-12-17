Choose Resemble if your brand already has a voice there, or if you want to make one from recordings.

## Set it

```js
tts: { service: "resembleai", voice: "YOUR_VOICE_ID" }
```

## Settings

@set voice | Voice | a voice’s id | required | Copy the id from your Resemble voice.
@set model | Which model | a model’s name | Resemble’s own | The turbo model starts sooner, so use it for calls.
@choices tts resembleai model
@set use-hd | Higher quality | `true` or `false` | `false` | Richer sound, but slower to start. A phone line can’t carry the difference, so use it only on websites.

> Only clone a voice if the person agreed to it.
